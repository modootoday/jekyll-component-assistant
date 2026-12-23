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

// 사라진 상태는 자리를 차지하지 않고, 접힌 상태는 속의 줄을 닫는다.
const away = (state) => state === "hidden" || state === "closed";
const show = (off, was, p) => round(off ? (was ? 0 : 1 - p) : was ? p : 1);
const part = (from, state, p) => {
  // 나타나거나 사라지는 동안에는 접힌 채로, 또는 펼친 채로 있는다
  const gone = away(state), come = away(from), shut = state === "folded", was = from === "folded";
  return { state, from, in: show(gone, come, p), fold: gone || come ? +!(gone ? was : shut) : show(shut, was, p) };
};

/**
 * 한 프레임의 화면 상태. 같은 장면과 프레임, 배치면 늘 같은 값이다. 60fps로 뽑을 수 있게 소수 프레임도 받는다.
 * parts는 부품마다 상태와 나타난 정도(in), 펼친 정도(fold), shown은 흘러나온 정도, number는 숫자다.
 */
export function stateAt(scene, frame, layout = "wide") {
  const f = Math.min(durationInFrames(scene) - 1, Math.max(0, frame));
  const [w, h] = scene.layouts[layout], whole = [0, 0, w, h];
  const state = { frame: f, step: 0, x: Math.round(scene.cursor[0] * w), y: Math.round(scene.cursor[1] * h), press: 0, agent: { x: w / 2, y: h / 2, press: 0 }, wave: 0, focus: whole, spot: [0, 0, 0, 0, 0], keys: { names: [], in: 0 }, parts: {}, typed: {}, shown: {}, number: {}, mark: {} };
  for (const [id, v] of Object.entries(scene.states ?? {})) state.parts[id] = part(v, v, 1);
  for (const a of scene.sequences.flatMap((s) => s.actions ?? [])) if (a.action === "stream") state.shown[a.target] = 0;
  let start = 0;
  for (const [i, seq] of scene.sequences.entries()) {
    if (f < start) break;
    const geo = scene.geometry?.[layout]?.[seq.name];
    state.step = i;
    [state.mark, state.spot, state.keys] = [{}, [0, 0, 0, 0, 0], { names: [], in: 0 }]; // 강조는 그 단계 안에서만 보인다
    state.wave = round((Math.max(0, start + seq.durationInFrames - 1 - f) / (1.2 * scene.fps)) % 1); // 도는 표시. 단계의 마지막 프레임에서 0이 된다
    const to = geo?.focus ?? whole, moved = ease(clamp((f - start) / cameraFrames(scene, seq)));
    state.focus = state.focus.map((v, k) => mix(v, to[k], moved));
    for (const a of seq.actions ?? []) {
      const id = a.target, p = clamp((f - start - a.fromFrame) / a.durationInFrames), who = a.by === "agent" ? state.agent : state;
      if (p <= 0) continue;
      if (a.action === "move") {
        const point = geo?.points?.[id];
        if (!point) throw new Error(`jca: ${seq.name}/${id}의 위치가 없습니다. node script/measure.mjs를 실행하세요.`);
        who.x = mix(who.x, point[0], ease(p));
        who.y = mix(who.y, point[1], ease(p));
      } else if (a.key) state.keys = p < 1 ? { names: [a.key].flat(), in: round(Math.min(1, p * 6, (1 - p) * 6)) } : state.keys;
      else if (a.action === "press") who.press = p < 1 ? round(p) : 0;
      else if (a.action === "set") state.parts[id] = part(state.parts[id]?.state, a.state, round(1 - (1 - p) ** 3));
      else if (a.spot) state.spot = [...(geo?.spot ?? whole), round(p)];
      else if (a.action === "mark") state.mark[id] = round(p);
      else if (a.action === "stream") state.shown[id] = p;
      else if (a.action === "progress") state.number[id] = Math.round(mix(state.number[id] ?? 0, a.to, p));
      else if (a.action === "type") {
        const keys = keystrokes(a.text);
        state.typed[id] = p < 1 ? (keys[Math.floor(p * keys.length) - 1] ?? "") : a.text;
      } else throw new Error(`jca: 모르는 동작 ${a.action}`);
    }
    start += seq.durationInFrames;
  }
  return state;
}
