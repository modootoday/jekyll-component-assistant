// The browser checks of the showcase site (adr:jca/20261223062019). node test/site.mjs builds it first, with a network for the theme; node test/site.mjs <address> checks the site published from that build.
import assert from "node:assert/strict";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { launch, root } from "../script/browser.mjs";
import { films } from "./site/films.mjs";
import { samePublic } from "./site/public.mjs";
import { studio } from "./site/studio.mjs";
import { BASE, buildSite, built, serveSite, shareImages } from "../script/site.mjs";

const HOME_CAP = 11136; // gzip size of the home page's HTML: measured plus 10 %, rounded up to 128 bytes
const SIZES = [390, 1280], SCHEMES = ["light", "dark"], SHOTS = join(root, "dist/site/shots"), PUBLIC = process.argv[2];
let failed = 0;
const check = async (name, run) => {
  const t = Date.now();
  try { const note = await run(); console.log(`ok    ${name}${note ? `: ${note}` : ""} (${Date.now() - t}ms)`); }
  catch (e) { failed++; console.error(`FAIL  ${name}\n      ${e.message.replaceAll("\n", "\n      ")}`); }
};
// Pages that only show stills load no script, so there is nothing to wait for.
const PLAYS = `!!document.querySelector('script[src*="/assets/site/site.js"]')`;
const settle = (page) => page.evaluate(`(async () => { for (let i = 0; i < 100 && ${PLAYS} && [...document.querySelectorAll("figure.jca")].some((f) => !f.querySelector("button")); i++) await new Promise((ok) => setTimeout(ok, 50)); await document.fonts.ready; })()`);

if (PUBLIC) await check("the public address serves the files that were built", () => samePublic(PUBLIC));
else await check("builds with the command GitHub Pages runs", () => { const log = buildSite(); assert.doesNotMatch(log, /does not exist|Liquid Warning|Liquid Exception/); });
if (failed) process.exit(1);
if (!PUBLIC) await check("draws a share image of every scene", () => shareImages());
const site = PUBLIC ? { url: PUBLIC, dir: built, close() {} } : await serveSite(), read = (path) => readFileSync(join(site.dir, path), "utf8"), html = (path) => read(path.endsWith("html") ? path : `${path}index.html`);
const pages = [...read("sitemap.xml").matchAll(/<loc>[^<]*?\/jekyll-component-assistant\/([^<]*)/g)].map((m) => m[1]).concat("404.html");
const chrome = await launch();
mkdirSync(SHOTS, { recursive: true });
try {
  await Promise.all([
    check("every page is sound at 390 and 1280 pixels, light and dark", async () => {
      assert.ok(pages.includes("") && pages.length > 2, String(pages));
      const bad = [];
      for (const path of pages) await Promise.all(SIZES.flatMap((width) => SCHEMES.map(async (scheme) => {
        const page = await chrome.open(site.url + path, { width, scheme }); await settle(page);
        const r = await page.evaluate(`({
          wide: document.documentElement.scrollWidth - innerWidth, height: document.documentElement.scrollHeight, wrong: document.querySelectorAll(".jca-error").length,
          buttons: [...document.querySelectorAll("figure.jca")].map((f) => f.querySelectorAll(".jca-controls").length).filter((n) => n !== (${PLAYS} ? 1 : 0)),
          policy: document.querySelectorAll('meta[http-equiv="Content-Security-Policy"]').length, h1: document.querySelectorAll("h1").length })`);
        const at = `/${path} ${width} ${scheme}: `;
        if (r.wide > 0) bad.push(`${at}scrolls sideways by ${r.wide}`);
        if (r.wrong || r.buttons.length || r.policy !== 1 || r.h1 !== 1) bad.push(at + JSON.stringify(r));
        bad.push(...page.blocked.map((b) => `${at}blocked ${b}`), ...page.errors.map((e) => at + e));
        writeFileSync(join(SHOTS, `${path.replace(/\/$|\.html$/g, "").replaceAll("/", "-") || "home"}.${width}.${scheme}.png`), await page.shot({ x: 0, y: 0, width, height: r.height }, true));
        await page.close();
      })));
      assert.deepEqual(bad, []);
      return `${pages.length} pages, pictures in dist/site/shots`;
    }),
    check("links and files within the site exist", () => {
      const dead = new Set();
      for (const path of pages) for (const [, url] of html(path).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
        const file = join(site.dir, decodeURIComponent(url.slice(BASE.length)));
        if (!url.startsWith(BASE) || !existsSync(url.endsWith("/") ? join(file, "index.html") : file)) dead.add(`/${path} → ${url}`);
      }
      assert.deepEqual([...dead], []);
    }),
    check("every page has a Markdown twin, a share image of the right size and a line in llms.txt", () => {
      const list = read("llms.txt"), bad = [];
      for (const path of pages.filter((p) => p !== "404.html")) {
        const image = html(path).match(/property="og:image" content="[^"]*?\/jekyll-component-assistant\/([^"]+)"/)?.[1], file = image && join(site.dir, image);
        const webp = file && existsSync(file) ? readFileSync(file) : null; // Chrome writes the extended form: width and height less one, in three bytes each
        if (webp?.toString("latin1", 8, 16) !== "WEBPVP8X" || webp.readUIntLE(24, 3) !== 1199 || webp.readUIntLE(27, 3) !== 629) bad.push(`/${path}: share image ${image}`);
        if (!existsSync(join(site.dir, path, "index.md")) || /\{% (end)?raw/.test(read(`${path}index.md`))) bad.push(`/${path}: twin`);
        if (path && !list.includes(`/${path}index.md`)) bad.push(`/${path}: not in llms.txt`);
      }
      assert.deepEqual(bad, []);
    }),
    check("a lesson's links become pictures with a caption, and its Markdown twin keeps the links", () => {
      const page = html("guides/lessons/"), links = [...read("guides/lessons/index.md").split("## See the result")[1].matchAll(/^\[(.+)\]\(#scene-[\w-]+\)$/gm)].map((m) => m[1]);
      assert.ok(links.length > 1); assert.ok(!page.includes('<a href="#scene-'));
      assert.deepEqual([...page.matchAll(/<\/figure>\s*<p>(.*?)<\/p>\s*<\/div>/g)].map((m) => m[1]), links);
    }),
    check("the home page is light and promotes only the kit", () => {
      const home = html(""), size = gzipSync(home, { level: 9 }).length, figures = home.split('<figure class="jca"').length - 1;
      assert.ok(figures >= 1 && figures <= 4, `${figures} figures`);
      assert.ok(!home.includes("jca-notice\""), "a scene on the home page names a service");
      assert.ok(size <= HOME_CAP, `${size} > ${HOME_CAP}`);
      return `${size} bytes (gzip), ${figures} figures`;
    }),
    check("the policy blocks what it should and lets the search index load", async () => {
      const page = await chrome.open(site.url);
      assert.equal(await page.evaluate(`fetch("${BASE}search.json").then((r) => r.json()).then((d) => JSON.stringify(d).includes("guides/install"))`), true);
      await page.evaluate(`document.body.setAttribute("style", "color: red")`);
      for (let i = 0; i < 40 && !page.blocked.length; i++) await new Promise((ok) => setTimeout(ok, 50));
      assert.ok(page.blocked.length, "a violation went unnoticed"); await page.close();
    }),
    check("the site changes nothing inside a scene but inherited text settings", async () => {
      const page = await chrome.open(site.url); await settle(page);
      const r = await page.evaluate(`(() => {
        const SAME = /^(color-scheme|overflow-wrap|text-rendering|text-size-adjust|-webkit-text-size-adjust|-webkit-font-smoothing)$/, seen = new Set(); let count = 0, known = 0;
        const sheets = [...document.styleSheets], own = sheets.filter((s) => /\\/assets\\/jca\\//.test(s.href)), others = sheets.filter((s) => !own.includes(s));
        // On its own at a fixed width, so that only the styles differ and not the room the page gives it
        const f = document.querySelector("figure.jca"); document.body.replaceChildren(f);
        const pin = new CSSStyleSheet(); pin.replaceSync("body > figure.jca { position: absolute !important; width: 480px !important; max-width: none !important; margin: 0 !important }"); document.adoptedStyleSheets.push(pin);
        const all = [...f.querySelectorAll(".jca-stage, .jca-stage *")], take = () => all.map((e) => { const s = getComputedStyle(e); return Object.fromEntries([...s].map((k) => [k, s.getPropertyValue(k)])); });
        const on = take(); others.forEach((s) => (s.disabled = true)); const off = take();
        on.forEach((a, i) => { for (const k in a) { count++; if (a[k] !== off[i][k] && SAME.test(k)) known++; if (a[k] !== off[i][k] && !SAME.test(k) && !k.startsWith("--") && !(k === "max-width" && all[i].closest("svg"))) seen.add(all[i].className?.baseVal ?? all[i].className + " " + k + ": " + off[i][k] + " → " + a[k]); } });
        return { own: own.length, others: others.length, count, known, seen: [...seen].slice(0, 12) };
      })()`);
      assert.ok(r.own === 1 && r.others > 3 && r.count > 10000 && r.known > 0, JSON.stringify(r));
      assert.deepEqual(r.seen, []); await page.close();
      return `${r.count} values`;
    }),
  ]);
  // On their own: a page in front stops playback in the ones behind.
  await check("three shapes play together, and without JavaScript they are stills", async () => {
    const page = await chrome.open(site.url); await settle(page);
    const frames = () => page.evaluate(`import("${BASE}assets/jca/jca.js").then(({ getPlayer }) => [...document.querySelectorAll(".site-shapes figure.jca")].map((f) => getPlayer(f).frame))`);
    await page.evaluate(`document.querySelector(".site-play").click()`);
    const first = await frames(); await new Promise((ok) => setTimeout(ok, 700)); const then = await frames();
    assert.equal(first.length, 3); assert.ok(then.every((n, i) => n > first[i] && Math.abs(n - then[0]) <= 2), `${first} to ${then}`);
    const plain = await chrome.open(site.url, { js: false });
    assert.deepEqual(await plain.evaluate(`[document.querySelectorAll("figure.jca button").length, document.querySelector(".site-play").offsetHeight, [...document.querySelectorAll(".jca-stage")].every((s) => s.offsetHeight > 100)]`), [0, 0, true]);
    await page.close(); await plain.close();
  });
  await check("films play with their captions under the policy, and every scene has files to download", () => films(chrome, site.url, pages, html));
  await check("every scene page offers every shape, frame and colour", () => studio(chrome, site.url, settle));
  await check("full screen covers the page whatever width the site gives a scene", async () => {
    const bad = [];
    for (const path of pages) {
      const page = await chrome.open(site.url + path); await settle(page);
      bad.push(...await page.evaluate(`(async () => {
        const out = []; Object.defineProperty(document, "fullscreenEnabled", { value: false }); // so that the figure fills the page
        for (const f of document.querySelectorAll("figure.jca")) {
          const b = f.querySelector(".jca-full"); if (!b?.offsetHeight) continue; // stills, and shapes that play together, have no bar
          b.click(); await new Promise((ok) => setTimeout(ok, 50));
          const g = f.getBoundingClientRect(), r = f.querySelector(".jca-frame").getBoundingClientRect();
          if (!f.popover || g.x || g.y || g.width < innerWidth - 1 || g.height < innerHeight - 1 || r.x < -1 || r.right > innerWidth + 1 || r.y < -1 || r.bottom > innerHeight + 1) out.push([location.pathname, f.dataset.jcaScene, g.width, g.height, r.x, r.y].join(" "));
          b.click();
        }
        return out; })()`));
      await page.close();
    }
    assert.deepEqual(bad, []);
  });
} finally { await chrome.close(); site.close(); }
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exitCode = failed ? 1 : 0;
