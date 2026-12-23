// What a frame looks like, computed without a browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cameraFrames, durationInFrames, keystrokes, stateAt } from "../../assets/jca/state.js";

const scene = {
  fps: 30, width: 480, height: 360, cursor: { x: 0, y: 0 },
  geometry: { wide: { one: { focus: [100, 50, 200, 100], points: { button: [120, 70] } } } },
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

test("at the last frame of a step every action has its end value", () => {
  assert.deepEqual(stateAt(scene, 59), { frame: 59, step: 0, x: 120, y: 70, press: 0, focus: [100, 50, 200, 100], set: { dialog: { state: "open", p: 1 } }, typed: {}, mark: { button: 1 } });
  assert.deepEqual(stateAt(scene, 89), { frame: 89, step: 1, x: 120, y: 70, press: 0, focus: [0, 0, 480, 360], set: { dialog: { state: "closed", p: 1 } }, typed: { field: "블로" }, mark: {} });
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
