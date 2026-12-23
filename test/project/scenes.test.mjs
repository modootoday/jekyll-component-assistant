// Scene titles are names: they stand in menus, on cards and on the title cards of films (adr:jca/20261223062019).
import assert from "node:assert/strict";
import { test } from "node:test";
import { files, read } from "./files.mjs";

const MAX = 20;
const titles = files.filter((f) => f.startsWith("_data/jca/scenes/")).map((f) => [f, read(f).match(/^title: (.*)$/m)?.[1] ?? ""]);

test("scene titles are short and different", () => {
  assert.ok(titles.length);
  assert.deepEqual(titles.filter(([, t]) => !t || t.length > MAX), [], `1 to ${MAX} characters; the description says the rest`);
  assert.equal(new Set(titles.map(([, t]) => t)).size, titles.length);
});
