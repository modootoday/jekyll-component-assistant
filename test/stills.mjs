// 정지 화면 검사. 장면이 늘어도 오래 걸리지 않게 나누어 동시에 돌린다.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, root } from "../script/browser.mjs";
import { canvases, scenes } from "../script/canvases.mjs";
import { VIEW, captioned, examine, titles } from "./quality.mjs";

export const hash = (b) => createHash("sha256").update(b).digest("hex");
const SHARDS = [0, 1, 2];

/** 정지 화면마다 품질을 재고, 사람이 볼 모음 이미지를 만든다. */
export async function stills({ site, heavy, SCHEMES }) {
  await Promise.all(SCHEMES.flatMap((scheme) => SHARDS.map((shard) => heavy(`쇼케이스 품질: ${scheme} ${shard + 1}/${SHARDS.length}`, async () => {
    const own = await launch(), mine = scenes.filter((_, i) => i % SHARDS.length === shard);
    try {
      const page = await own.open(`${site.url}/canvases.html`, { ...VIEW, scheme });
      const all = await page.evaluate(`[...document.querySelectorAll("figure.jca")].map((f) => [f.dataset.jcaScene, f.dataset.jcaCanvas])`);
      for (const s of mine) for (const c in canvases) assert.ok(all.some(([x, y]) => x === s && y === c), `canvases.html에 ${s} ${c}가 없음`);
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
      return `${small.length}개 글, 가장 작은 글자 ${Math.min(...small).toFixed(1)}, ${file}`;
    } finally { await own.close(); }
  }))));
  await heavy("일부러 망가뜨리면 품질 검사가 잡는다", async () => {
    const own = await launch();
    try {
      const page = await own.open(`${site.url}/canvases.html`, VIEW);
      const at = (scene) => page.evaluate(`[...document.querySelectorAll("figure.jca")].findIndex((f) => f.dataset.jcaScene === "${scene}")`);
      const first = await at("new-project"), last = first + 2, named = await at("talk"); // wide의 press-add와 type-name
      const cases = [
        ["크기", last, ".jca-frame.pin { width: 638px }"], ["초점", first, ".jca-camera { --tx: 200 !important }"], ["초점", first, ".jca-camera { --s: .2 !important }"],
        ["글자", last, ".jca-dialog-title { font-size: 6px !important }"], ["가림", last, ".jca-cursor { --x: 90 !important; --y: 60 !important }"], ["가림", last, ".jca-cursor { --x: 160 !important; --y: 140 !important }"],
        ["잘림", last, ".jca-dialog-title b { margin-left: -90px }"], ["대비", last, ".jca-dialog-title { color: #999 }"], ["대비", first, ".jca-section .jca-icon { color: #bbb }"], ["대비", first, ".jca { --jca-mark: #f0b0a0 !important }"],
        ["잘림", first, ".jca { --band: 40 !important } .jca-caption { display: grid !important; font-size: 40px } .jca-caption span { font-size: 60px !important; line-height: 1.3 !important }"],
        ["글자", named, ".jca-notice > span { font-size: 7px !important }"], ["잘림", named, ".jca-notice > span { line-height: 60px !important; font-size: 40px !important }"]];
      for (const [rule, i, css] of cases) { const { bad } = await examine(page, i, css); assert.ok(bad.some(([r]) => r === rule), `${rule} 검사가 ${css}를 놓침: ${bad}`); }
      return `${cases.length}가지`;
    } finally { await own.close(); }
  });
}

const pin = (width) => `(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; inset: 0 auto auto 0; width: ${width}px; border: 0; border-radius: 0 }"); document.adoptedStyleSheets.push(s); })()`;

/** 자바스크립트 없이 그린 정지 화면과 재생한 프레임을 비교한다. */
export const pixels = ({ site, heavy, total }) => Promise.all([["light", 480], ["light", 283], ["dark", 343]].map(async ([scheme, width]) => {
  const shots = new Set();
  await Promise.all([0, 1].map((shard) => heavy(`Liquid 정지 화면과 재생 프레임이 픽셀까지 같다: ${scheme} ${width}px ${shard + 1}/2`, async () => {
    // 창을 따로 연다. 여러 탭이 한 창을 나눠 쓰면 가려진 탭을 찍느라 몇 배 느려진다.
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
        assert.equal(p, q, `${i}번째 정지 화면이 다름`);
        shots.add(p);
      }
    } finally { await Promise.all(own.map((w) => w.close())); }
  })));
  await heavy(`정지 화면이 모두 서로 다르다: ${scheme} ${width}px`, () => assert.equal(shots.size, total));
}));
