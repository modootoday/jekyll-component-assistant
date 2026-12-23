// Checks on the stills, split and run at the same time so that more scenes do not take much longer.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, root } from "../script/browser.mjs";
import { canvases, scenes } from "../script/canvases.mjs";
import { VIEW, captioned, examine, titles } from "./quality.mjs";

export const hash = (b) => createHash("sha256").update(b).digest("hex");
const SHARDS = [0, 1, 2];

/** Measures the quality of every still and makes a contact sheet for a person to look at. */
export async function stills({ site, heavy, SCHEMES }) {
  await Promise.all(SCHEMES.flatMap((scheme) => SHARDS.map((shard) => heavy(`showcase quality: ${scheme} ${shard + 1}/${SHARDS.length}`, async () => {
    const own = await launch(), mine = scenes.filter((_, i) => i % SHARDS.length === shard);
    try {
      const page = await own.open(`${site.url}/canvases.html`, { ...VIEW, scheme });
      const all = await page.evaluate(`[...document.querySelectorAll("figure.jca")].map((f) => [f.dataset.jcaScene, f.dataset.jcaCanvas])`);
      for (const s of mine) for (const c in canvases) assert.ok(all.some(([x, y]) => x === s && y === c), `canvases.html has no ${s} ${c}`);
      const bad = [], small = [];
      for (let i = 0; i < all.length; i++) {
        if (!mine.includes(all[i][0])) continue;
        const q = await examine(page, i);
        bad.push(...q.bad, ...await captioned(page, i, q.canvas)); small.push(...q.texts.map((t) => t.size)); assert.ok(q.texts.length, q.name);
      }
      assert.deepEqual(bad.map((b) => b.join(" ")), []);
      await page.close();
      if (!shard) { const cards = await own.open(`${site.url}/films.html`, { js: false }); assert.deepEqual(await titles(cards), []); await cards.close(); }
      const sheet = await own.open(`${site.url}/canvases.html`, { width: 1600, scale: 2, js: false, scheme });
      await sheet.evaluate(`(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { max-width: none } section { display: inline-block; vertical-align: top; margin: 0 24px 16px 0 } .away { display: none } .demo-pair { display: flex; gap: 12px } .jca { width: calc(var(--cw) * .5px); max-width: none; margin: 0 }"); document.adoptedStyleSheets.push(s);
        document.querySelectorAll("section").forEach((e) => e.classList.toggle("away", !${JSON.stringify(mine)}.includes(e.querySelector("figure").dataset.jcaScene))); })()`);
      const height = await sheet.evaluate("document.documentElement.scrollHeight"), file = `dist/sheet.${scheme}.${shard + 1}.png`;
      mkdirSync(join(root, "dist"), { recursive: true });
      writeFileSync(join(root, file), await sheet.shot({ x: 0, y: 0, width: 1600, height }, true));
      return `${small.length} texts, the smallest ${Math.min(...small).toFixed(1)}, ${file}`;
    } finally { await own.close(); }
  }))));
  await heavy("the quality check catches stills broken on purpose", async () => {
    const own = await launch();
    try {
      const page = await own.open(`${site.url}/canvases.html`, VIEW);
      const at = (scene) => page.evaluate(`[...document.querySelectorAll("figure.jca")].findIndex((f) => f.dataset.jcaScene === "${scene}")`);
      const first = await at("new-project"), last = first + 2, named = await at("talk"); // press-add and type-name on wide
      const cases = [
        ["size", last, ".jca-frame.pin { width: 638px }"], ["focus", first, ".jca-camera { --tx: 200 !important }"], ["focus", first, ".jca-camera { --s: .2 !important }"],
        ["text", last, ".jca-dialog-title { font-size: 6px !important }"], ["cover", last, ".jca-cursor { --x: 90 !important; --y: 60 !important }"], ["cover", last, ".jca-cursor { --x: 160 !important; --y: 140 !important }"],
        ["cut", last, ".jca-dialog-title b { margin-left: -90px }"], ["contrast", last, ".jca-dialog-title { color: #999 }"], ["contrast", first, ".jca-section .jca-icon { color: #bbb }"], ["contrast", first, ".jca { --jca-mark: #f0b0a0 !important }"],
        ["cut", first, ".jca { --band: 40 !important } .jca-caption { display: grid !important; font-size: 40px } .jca-caption span { font-size: 60px !important; line-height: 1.3 !important }"],
        ["text", named, ".jca-notice > span { font-size: 7px !important }"], ["cut", named, ".jca-notice > span { line-height: 60px !important; font-size: 40px !important }"]];
      for (const [rule, i, css] of cases) { const { bad } = await examine(page, i, css); assert.ok(bad.some(([r]) => r === rule), `the ${rule} check missed ${css}: ${bad}`); }
      return `${cases.length} cases`;
    } finally { await own.close(); }
  });
}

const pin = (width) => `(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; inset: 0 auto auto 0; width: ${width}px; border: 0; border-radius: 0 }"); document.adoptedStyleSheets.push(s); })()`;

/** Compares the stills drawn without JavaScript with the frames of playback. */
export const pixels = ({ site, heavy, total }) => Promise.all([["light", 480], ["light", 283], ["dark", 343]].map(async ([scheme, width]) => {
  const shots = new Set();
  await Promise.all([0, 1].map((shard) => heavy(`Liquid stills and playback frames are the same to the pixel: ${scheme} ${width}px ${shard + 1}/2`, async () => {
    // Its own windows: tabs that share one take several times longer, because the ones behind have to be brought up to be captured.
    const own = await Promise.all([launch(), launch()]);
    try {
      const [off, on] = await Promise.all([own[0].open(`${site.url}/canvases.html`, { scheme, js: false }), own[1].open(`${site.url}/canvases.html`, { scheme })]);
      await Promise.all([off.evaluate(pin(width)), on.evaluate(pin(width))]);
      assert.equal(await off.evaluate(`document.querySelectorAll(".jca-frame").length`), total);
      for (let i = shard; i < total; i += 2) {
        const show = `document.querySelectorAll(".jca-frame").forEach((f, i) => f.classList.toggle("pin", i === ${i}))`;
        await off.evaluate(show);
        await on.evaluate(`(async () => { ${show}; const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelectorAll("figure.jca")[${i}]); p.render(0); p.render(p.stillFrame); })()`);
        const height = Math.floor(await off.evaluate(`document.querySelector(".pin").getBoundingClientRect().height`));
        const clip = { x: 0, y: 0, width, height };
        const [p, q] = (await Promise.all([off.shot(clip), on.shot(clip)])).map(hash);
        assert.equal(p, q, `still ${i} differs`);
        shots.add(p);
      }
    } finally { await Promise.all(own.map((w) => w.close())); }
  })));
  await heavy(`every still is different: ${scheme} ${width}px`, () => assert.equal(shots.size, total));
}));
