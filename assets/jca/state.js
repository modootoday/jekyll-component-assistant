/*! jekyll-component-assistant 0.1.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// 프레임 번호로 화면 상태를 계산한다. 시계, 이전 상태, 난수, 문서를 읽지 않는다.

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3);
const round = (n) => Math.round(n * 1000) / 1000;
const mix = (a, b, p) => round(a + (b - a) * p);

const INITIALS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
/** 글자를 치는 순서대로 화면에 보일 글을 돌려준다. 한글은 초성, 중성, 종성 순으로 쌓인다. */
export function keystrokes(text) {
  const out = [];
  let done = "";
  for (const ch of text) {
    const i = ch.codePointAt(0) - 0xac00;
    if (i >= 0 && i < 11172) {
      out.push(done + INITIALS[Math.floor(i / 588)]);
      if (i % 28) out.push(done + String.fromCodePoint(0xac00 + i - (i % 28)));
    }
    done += ch;
    out.push(done);
  }
  return out;
}

export const durationInFrames = (scene) => scene.sequences.reduce((n, s) => n + s.durationInFrames, 0);

/** 단계의 첫 프레임과 마지막 프레임 */
export function ranges(scene) {
  let from = 0;
  return scene.sequences.map((s) => {
    const r = { name: s.name, first: from, last: from + s.durationInFrames - 1 };
    from += s.durationInFrames;
    return r;
  });
}

/** 카메라가 단계의 첫 프레임부터 움직이는 길이. 0.8초이고, 단계가 짧으면 단계의 40%다. */
export const cameraFrames = (scene, seq) => Math.min(0.8 * scene.fps, 0.4 * seq.durationInFrames);

/** 한 프레임의 화면 상태. 같은 장면과 프레임이면 늘 같은 값이다. 60fps로 뽑을 수 있게 소수 프레임도 받는다. */
export function stateAt(scene, frame) {
  const f = Math.min(durationInFrames(scene) - 1, Math.max(0, frame));
  const whole = [0, 0, scene.width, scene.height];
  const state = { frame: f, step: 0, x: scene.cursor.x, y: scene.cursor.y, press: 0, focus: whole, set: {}, typed: {}, mark: {} };
  let start = 0;
  for (const [i, seq] of scene.sequences.entries()) {
    if (f < start) break;
    const geo = scene.geometry?.wide?.[seq.name];
    state.step = i;
    state.mark = {}; // 강조는 그 단계 안에서만 보인다
    const to = geo?.focus ?? whole, moved = ease(clamp((f - start) / cameraFrames(scene, seq)));
    state.focus = state.focus.map((v, k) => mix(v, to[k], moved));
    for (const a of seq.actions ?? []) {
      const p = clamp((f - start - a.fromFrame) / a.durationInFrames);
      if (p <= 0) continue;
      if (a.action === "move") {
        const point = geo?.points?.[a.target];
        if (!point) throw new Error(`jca: ${seq.name}/${a.target}의 위치가 없습니다. node script/measure.mjs를 실행하세요.`);
        state.x = mix(state.x, point[0], ease(p));
        state.y = mix(state.y, point[1], ease(p));
      } else if (a.action === "press") state.press = p < 1 ? round(p) : 0;
      else if (a.action === "set") state.set[a.target] = { state: a.state, p: round(1 - (1 - p) ** 3) };
      else if (a.action === "mark") state.mark[a.target] = round(p);
      else if (a.action === "type") {
        const keys = keystrokes(a.text);
        state.typed[a.target] = p < 1 ? (keys[Math.floor(p * keys.length) - 1] ?? "") : a.text;
      } else throw new Error(`jca: 모르는 동작 ${a.action}`);
    }
    start += seq.durationInFrames;
  }
  return state;
}
