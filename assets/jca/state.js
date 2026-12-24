/*! jekyll-component-assistant 0.3.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// Computes the screen from a frame number. Reads no clock, no earlier state, no randomness and no document.

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3);
const round = (n) => Math.round(n * 1000) / 1000;
const mix = (a, b, p) => round(a + (b - a) * p);

const INITIALS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
/** The texts shown while typing, in order. Hangul builds up as initial, vowel and final. */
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

/** The first and last frame of each step */
export function ranges(scene) {
  let from = 0;
  return scene.sequences.map((s) => {
    const r = { name: s.name, first: from, last: from + s.durationInFrames - 1 };
    from += s.durationInFrames;
    return r;
  });
}

/** How long the camera moves from a step's first frame: 0.8 seconds, or 40 % of a short step. */
export const cameraFrames = (scene, seq) => Math.min(0.8 * scene.fps, 0.4 * seq.durationInFrames);

// A hidden state takes no room, and a folded one closes the rows inside.
const away = (state) => state === "hidden" || state === "closed";
const show = (off, was, p) => round(off ? (was ? 0 : 1 - p) : was ? p : 1);
const part = (from, state, p) => {
  // While it appears or disappears it stays folded, or unfolded
  const gone = away(state), come = away(from), shut = state === "folded", was = from === "folded";
  return { state, from, in: show(gone, come, p), fold: gone || come ? +!(gone ? was : shut) : show(shut, was, p) };
};

/**
 * The screen at one frame, always the same for the same scene, frame and layout. Takes fractions, for export at 60 fps.
 * parts holds each part's state, how far it has appeared (in) and unfolded (fold); shown is how much has streamed; number is the number.
 */
export function stateAt(scene, frame, layout = "wide") {
  const f = Math.min(durationInFrames(scene) - 1, Math.max(0, frame));
  const [w, h] = scene.layouts[layout], whole = [0, 0, w, h];
  const state = { frame: f, step: 0, x: Math.round(scene.cursor[0] * w), y: Math.round(scene.cursor[1] * h), press: 0, agent: { x: w / 2, y: h / 2, press: 0 }, wave: 0, focus: whole, spot: [0, 0, 0, 0, 0], keys: { names: [], in: 0 }, parts: {}, typed: { ...scene.typed }, shown: {}, number: {}, mark: {} };
  for (const [id, v] of Object.entries(scene.states ?? {})) state.parts[id] = part(v, v, 1);
  for (const a of scene.sequences.flatMap((s) => s.actions ?? [])) if (a.action === "stream") state.shown[a.target] = 0;
  let start = 0;
  for (const [i, seq] of scene.sequences.entries()) {
    if (f < start) break;
    const geo = scene.geometry?.[layout]?.[seq.name];
    state.step = i;
    [state.mark, state.spot, state.keys] = [{}, [0, 0, 0, 0, 0], { names: [], in: 0 }]; // marks show only during their own step
    state.wave = round((Math.max(0, start + seq.durationInFrames - 1 - f) / (1.2 * scene.fps)) % 1); // the spinner; 0 at the last frame of the step
    const to = geo?.focus ?? whole, moved = ease(clamp((f - start) / cameraFrames(scene, seq)));
    state.focus = state.focus.map((v, k) => mix(v, to[k], moved));
    for (const a of seq.actions ?? []) {
      const id = a.target, p = clamp((f - start - a.fromFrame) / a.durationInFrames), who = a.by === "agent" ? state.agent : state;
      if (p <= 0) continue;
      if (a.action === "move") {
        const point = geo?.points?.[id];
        if (!point) throw new Error(`jca: no position for ${seq.name}/${id}. Run node script/measure.mjs.`);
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
      } else throw new Error(`jca: unknown action ${a.action}`);
    }
    start += seq.durationInFrames;
  }
  return state;
}
