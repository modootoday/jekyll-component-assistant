// A page that loads the numbers of its own scenes only (adr:jca/20261223110919).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { serve } from "../script/browser.mjs";

const OWN = ["talk", "plan-approve"], LOST = "new-project";
const page = (css) => `---\n---\n<!doctype html><html lang="en"><meta charset="utf-8">${css.map((f) => `<link rel="stylesheet" href="/${f}">`).join("")}<script type="module" src="/assets/jca/jca.js"></script>\n${[...OWN, LOST].map((s) => `{% include jca/scene.html scene="${s}" %}`).join("\n")}</html>`;
/** Files for the small site */
export const FILES = {
  "own.css": `---\nscenes: [${OWN.join(", ")}]\n---\n{% include jca/css/data.css scenes=page.scenes %}\n`,
  "commas.css": `---\n---\n{% include jca/css/data.css scenes="${OWN.join(", ")}" %}\n`,
  "own.html": page(["assets/jca/common.css", "own.css"]),
  "whole.html": page(["assets/jca/jca.css"]),
};

export async function numbers({ dir }, chrome) {
  const read = (f) => readFileSync(join(dir, f), "utf8"), named = (css) => [...new Set([...css.matchAll(/data-jca-scene="([^"]+)"/g)].map((m) => m[1]))].sort(), size = (css) => gzipSync(css, { level: 9 }).length;
  const own = read("own.css"), common = read("assets/jca/common.css"), all = read("assets/jca/jca.css");
  assert.deepEqual([named(own), named(common), named(all).includes(LOST)], [[...OWN].sort(), [], true]);
  assert.equal(read("commas.css"), own);
  const site = await serve(dir);
  try {
    // The same places, sizes and colours as with everything in one file. Only the scene that was left out has the message.
    const look = `[...document.querySelectorAll("figure.jca")].map((f) => ({ said: getComputedStyle(f, "::before").content, seen: JSON.stringify([f, ...f.querySelectorAll(".jca-stage, .jca-stage *")].map((e) => { const r = e.getBoundingClientRect(), t = f.getBoundingClientRect(), c = getComputedStyle(e); return [r.x - t.x, r.y - t.y, r.width, r.height, c.color, c.backgroundColor, c.fontSize]; })) }))`;
    for (const js of [true, false]) {
      const tabs = await Promise.all(["own", "whole"].map((f) => chrome.open(`${site.url}/${f}.html`, { js })));
      const [a, b] = await Promise.all(tabs.map((t) => t.evaluate(look)));
      for (const i of [0, 1]) { assert.equal(a[i].seen, b[i].seen, OWN[i]); assert.equal(a[i].said, "none"); }
      assert.ok(b.every((f) => f.said === "none"));
      assert.match(a[2].said, /^"jca: .*new-project.*data\.css/);
      for (const t of tabs) { assert.deepEqual([t.blocked, t.errors], [[], []]); await t.close(); }
    }
  } finally { site.close(); }
  return `${size(common)} bytes for all pages, ${size(own)} for ${OWN.length} scenes, ${size(all)} in one file with ${named(all).length} scenes`;
}
