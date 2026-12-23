// Joins several scenes with title cards into one film. The list is _data/jca/films/<name>.yml.
//   node script/film.mjs showcase --canvas vertical --scheme dark --size 1080 --master --out dist
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { buildSite, launch, root, serve, stage } from "./browser.mjs";
import { canvases } from "./canvases.mjs";
import { INDEX, SIZES, cuesOf, encode, ffmpeg, vtt, webp } from "./encode.mjs";

const FPS = 30, OPENING = 75, CARD = 48, RISE = 12; // frames: the first card, a scene's card, the text's rise
const films = readdirSync(join(root, "_data/jca/films")).map((f) => f.replace(/\.yml$/, ""));
const { values: o, positionals } = parseArgs({ allowPositionals: true, options: {
  canvas: { type: "string", default: "wide" }, scheme: { type: "string", default: "light" }, size: { type: "string" }, master: { type: "boolean", default: false }, out: { type: "string", default: join(root, "dist") } } });
const film = positionals[0], scale = SIZES[o.size ?? (o.canvas === "wide" ? "4k" : "1080")];
if (!films.includes(film) || !canvases[o.canvas]?.captions || !["light", "dark"].includes(o.scheme) || !scale) {
  console.error(`usage: node script/film.mjs <${films.join("|")}> [--canvas ${Object.keys(canvases).filter((c) => canvases[c].captions).join("|")}] [--scheme light|dark] [--size ${Object.keys(SIZES).join("|")}] [--master] [--out dist]`);
  process.exit(1);
}

/** Pins one title card at the top left in its real size. */
async function card(page, i) {
  const [w, h, label] = await page.evaluate(`(() => {
    const f = document.querySelectorAll('[data-film="${film}"][data-canvas="${o.canvas}"] figure')[${i}], css = getComputedStyle(f), n = (k) => +css.getPropertyValue(k);
    const s = new CSSStyleSheet(); s.replaceSync("body > * { visibility: hidden } .jca-export { visibility: visible; position: fixed; z-index: 9999; inset: 0 auto auto 0; width: " + n("--cw") + "px; border: 0; border-radius: 0 }"); document.adoptedStyleSheets.push(s);
    f.querySelector(".jca-frame").classList.add("jca-export"); window.__title = f.querySelector(".jca-title");
    return [n("--cw"), n("--ch"), __title.querySelector("b").textContent];
  })()`);
  const total = i ? CARD : OPENING;
  const frame = async (f) => { await page.evaluate(`__title.style.setProperty("--in", ${1 - (1 - Math.min(1, f / RISE)) ** 3})`); return page.shot({ x: 0, y: 0, width: w, height: h }); };
  return { fps: FPS, total, frame, ranges: [{ first: 0, last: total - 1, label }] };
}

buildSite();
const site = await serve(join(root, "_site")), temp = mkdtempSync(join(tmpdir(), "jca-film-"));
try {
  const look = await launch();
  const list = await (await look.open(`${site.url}/films.html`)).evaluate(`[...document.querySelectorAll('[data-film="${film}"][data-canvas="${o.canvas}"] [data-scene]')].map((e) => ({ ...e.dataset, purpose: e.closest("section").dataset.purpose }))`).finally(() => look.close());
  const named = list.filter((s) => s.purpose === "promote" && s.explains).map((s) => s.scene);
  if (named.length) throw new Error(`a film that promotes cannot hold scenes that explain a service: ${named}`);
  // Each piece has its own window and is captured at the same time; the same settings let them be joined without encoding again
  let poster;
  const parts = [{ card: 0 }, ...list.flatMap((s, i) => [{ card: i + 1 }, s])], done = [], todo = parts.map((p, i) => [p, i]);
  await Promise.all(Array.from({ length: availableParallelism() >= 12 ? 4 : 2 }, async () => {
    for (let next; (next = todo.shift()); ) {
      const [p, i] = next, chrome = await launch();
      try {
        const page = await chrome.open(`${site.url}/${p.scene ? "" : "films.html"}`, { width: 700, height: 700, scale, scheme: o.scheme });
        const s = p.scene ? await stage(page, p.scene, o.canvas, p.shell === "phone" ? "phone" : canvases[o.canvas].layout, true) : await card(page, p.card);
        if (s.fps !== FPS) throw new Error(`${p.scene}: a scene in a film must be ${FPS} fps.`);
        await encode(join(temp, String(i)), { ...s, master: o.master });
        done[i] = s;
        if (!i) poster = await s.frame(s.total - 1); // the opening card, complete
      } finally { await chrome.close(); }
    }
  }));
  const out = resolve(o.out), base = join(out, `${film}.${o.canvas}.${o.scheme}`);
  mkdirSync(out, { recursive: true });
  for (const ext of o.master ? ["webm", "mov"] : ["webm"]) {
    writeFileSync(join(temp, `${ext}.txt`), done.map((_, i) => `file '${i}.${ext}'\n`).join(""));
    await ffmpeg(["-f", "concat", "-i", join(temp, `${ext}.txt`), "-c", "copy", ...(ext === "webm" ? INDEX : []), `${base}.${ext}`]);
    console.log(`${base}.${ext}`);
  }
  await webp(`${base}.webp`, poster, false);
  console.log(`${base}.webp (poster)`);
  let at = 0;
  const cues = done.flatMap((s) => { const c = cuesOf(s.ranges, FPS, at / FPS); at += s.total; return c; });
  writeFileSync(`${base}.vtt`, vtt(cues));
  console.log(`${base}.vtt (${at} frames, ${(at / FPS).toFixed(1)} s)`);
} finally {
  rmSync(temp, { recursive: true, force: true });
  site.close();
}
