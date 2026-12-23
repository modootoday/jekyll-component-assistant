// The caption file and the export sizes, which need no browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { canvases } from "../../script/canvases.mjs";
import { SIZES, cuesOf, vtt } from "../../script/encode.mjs";

test("captions follow the frames of the steps, without gaps", () => {
  const ranges = [{ first: 0, last: 29, label: "one" }, { first: 30, last: 74, label: "a < b & c" }];
  assert.deepEqual(cuesOf(ranges, 30, 60), [[60, 61, "one"], [61, 62.5, "a < b & c"]]);
  assert.equal(vtt(cuesOf(ranges, 30, 3599)), "WEBVTT\n\n00:59:59.000 --> 01:00:00.000\none\n\n01:00:00.000 --> 01:00:01.500\na &lt; b &amp; c\n");
});

test("every export size is even on every canvas, and 1080 is the size in the data", () => {
  for (const [name, c] of Object.entries(canvases)) {
    const [w, h] = c.size.split("×").map(Number);
    for (const [size, scale] of Object.entries(SIZES)) assert.ok((w / 3) * scale % 2 === 0 && (h / 3) * scale % 2 === 0, `${name} ${size}`);
  }
  assert.equal(SIZES[1080], 3);
});
