// What a frame looks like, computed without a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraFrames, durationInFrames, keystrokes, stateAt } from "../../assets/jca/state.js";

const scene = {
  fps: 30, layouts: { wide: [480, 360], compact: [320, 480] }, cursor: [0, 0], states: { dialog: "closed", think: "hidden" },
  geometry: { wide: { one: { focus: [100, 50, 200, 100], points: { button: [120, 70] } } }, compact: { one: { focus: [0, 0, 320, 90], points: { button: [40, 30] } } } },
  sequences: [
    { name: "one", durationInFrames: 60, focus: ["button"], actions: [
      { action: "move", target: "button", fromFrame: 0, durationInFrames: 20 },
      { action: "mark", target: "button", fromFrame: 20, durationInFrames: 10 },
      { action: "press", target: "button", fromFrame: 30, durationInFrames: 10 },
      { action: "set", target: "dialog", state: "open", fromFrame: 40, durationInFrames: 10 }] },
    { name: "two", durationInFrames: 30, actions: [
      { action: "type", target: "field", text: "블로", fromFrame: 0, durationInFrames: 20 },
      { action: "set", target: "dialog", state: "closed", fromFrame: 10, durationInFrames: 10 }] }],
};

test("Korean is typed letter by letter", () => {
  assert.deepEqual(keystrokes("블로 a"), ["ㅂ", "브", "블", "블ㄹ", "블로", "블로 ", "블로 a"]);
});

const closed = { state: "closed", from: "closed", in: 0, fold: 1 }, hidden = { state: "hidden", from: "hidden", in: 0, fold: 1 };
const rest = { press: 0, agent: { x: 240, y: 180, press: 0 }, wave: 0, spot: [0, 0, 0, 0, 0], keys: { names: [], in: 0 }, shown: {}, number: {} };
test("at the last frame of a step every action has its end value", () => {
  assert.deepEqual(stateAt(scene, 59), { ...rest, frame: 59, step: 0, x: 120, y: 70, focus: [100, 50, 200, 100], parts: { dialog: { state: "open", from: "closed", in: 1, fold: 1 }, think: hidden }, typed: {}, mark: { button: 1 } });
  assert.deepEqual(stateAt(scene, 89), { ...rest, frame: 89, step: 1, x: 120, y: 70, focus: [0, 0, 480, 360], parts: { dialog: { ...closed, from: "open" }, think: hidden }, typed: { field: "블로" }, mark: {} });
});

test("a spotlight and key caps show in their step only", () => {
  const s = { ...scene, geometry: { wide: { one: { spot: [10, 20, 30, 40], points: {} } } }, sequences: [
    { name: "one", durationInFrames: 60, actions: [{ action: "mark", target: "button", spot: true, fromFrame: 0, durationInFrames: 10 }, { action: "press", target: "field", key: ["Ctrl", "K"], fromFrame: 20, durationInFrames: 12 }] },
    { name: "two", durationInFrames: 30, actions: [] }] };
  assert.deepEqual([5, 59, 60].map((f) => stateAt(s, f).spot), [[10, 20, 30, 40, 0.5], [10, 20, 30, 40, 1], [0, 0, 0, 0, 0]]);
  assert.deepEqual([19, 21, 26, 32].map((f) => stateAt(s, f).keys), [{ names: [], in: 0 }, { names: ["Ctrl", "K"], in: 0.5 }, { names: ["Ctrl", "K"], in: 1 }, { names: [], in: 0 }]);
  assert.deepEqual([stateAt(s, 26).press, stateAt(s, 59).mark], [0, {}]);
});

test("the assistant moves its own pointer", () => {
  const s = { ...scene, sequences: [{ name: "one", durationInFrames: 60, actions: [{ action: "move", target: "button", by: "agent", fromFrame: 0, durationInFrames: 10 }, { action: "press", target: "button", by: "agent", fromFrame: 20, durationInFrames: 10 }] }] };
  assert.deepEqual([stateAt(s, 59).agent, stateAt(s, 59).x], [{ x: 120, y: 70, press: 0 }, 0]);
  assert.deepEqual([stateAt(s, 25).agent.press, stateAt(s, 25).press], [0.5, 0]);
});

test("a layout has its own size and positions", () => {
  const s = stateAt({ ...scene, cursor: [0.5, 0.5] }, 59, "compact");
  assert.deepEqual([s.x, s.y, s.focus], [40, 30, [0, 0, 320, 90]]);
  assert.deepEqual([0.5, 0.5].map((n, i) => n * scene.layouts.compact[i]), [stateAt({ ...scene, cursor: [0.5, 0.5] }, 0, "compact").x, stateAt({ ...scene, cursor: [0.5, 0.5] }, 0, "compact").y]);
});

test("parts fade in and out, fold and unfold; streams and numbers run", () => {
  const act = (action, more, fromFrame = 0) => ({ action, target: "think", fromFrame, durationInFrames: 10, ...more });
  const run = (...actions) => ({ ...scene, sequences: [{ name: "one", durationInFrames: 60, actions }] });
  const s = run(act("set", { state: "live" }), act("stream", {}, 10), act("progress", { to: 8 }, 10), act("set", { state: "folded" }, 30), act("progress", { to: 20 }, 40));
  const at = (f) => stateAt(s, f);
  assert.deepEqual([at(0).parts.think.in, at(0).shown.think, at(0).number.think], [0, 0, undefined]);
  assert.ok(at(5).parts.think.in > 0 && at(5).parts.think.in < 1);
  assert.deepEqual([at(15).shown.think, at(15).number.think, at(15).parts.think.fold], [0.5, 4, 1]);
  assert.ok(at(32).parts.think.fold > 0 && at(32).parts.think.fold < 1 && at(32).parts.think.in === 1);
  assert.deepEqual([at(59).parts.think.fold, at(59).number.think, at(59).wave], [0, 20, 0]);
  assert.ok(at(30).wave > 0);
  const chip = run(act("set", { state: "folded" }), act("set", { state: "hidden" }, 20)); // appears and disappears folded
  for (const f of [2, 15, 25, 59]) assert.equal(stateAt(chip, f).parts.think.fold, 0, `${f}`);
});

test("a frame does not depend on the frames before it, and fractions fall between", () => {
  const all = Array.from({ length: durationInFrames(scene) }, (_, f) => JSON.stringify(stateAt(scene, f)));
  for (let f = all.length - 1; f >= 0; f--) assert.equal(JSON.stringify(stateAt(scene, f)), all[f]);
  const [a, b, c] = [10, 10.5, 11].map((f) => stateAt(scene, f).x);
  assert.ok(a < b && b < c);
  assert.equal(stateAt(scene, -5).frame, 0);
  assert.equal(stateAt(scene, 1e6).frame, 89);
});

test("the camera is calm: 0.8 seconds, or 40 % of a short step", () => {
  assert.equal(cameraFrames(scene, { durationInFrames: 90 }), 24);
  assert.equal(cameraFrames(scene, { durationInFrames: 40 }), 16);
});

test("mistakes in the scene are errors", () => {
  const broken = (action) => ({ ...scene, sequences: [{ name: "one", durationInFrames: 9, actions: [{ fromFrame: 0, durationInFrames: 2, ...action }] }] });
  assert.throws(() => stateAt(broken({ action: "wiggle", target: "button" }), 5), /wiggle/);
  assert.throws(() => stateAt(broken({ action: "move", target: "nowhere" }), 5), /measure\.mjs/);
});
