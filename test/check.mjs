// The checks that decide when work is done. node test/check.mjs [pages|frames|stills|pixels] runs one part; CI runs the four at once.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { playerBar } from "./bar.mjs";
import { buildSite, launch, root, serve, stage } from "../script/browser.mjs";
import { measure } from "../script/measure.mjs";
import { canvases, scenes } from "../script/canvases.mjs";
import { calm } from "./quality.mjs";
import { bars, elsewhere, paper, parts } from "./embed.mjs";
import { names, strips, typed, words } from "./lesson.mjs";
import { numbers } from "./numbers.mjs";
import { places } from "./places.mjs";
import { korean, notices, refusals, smallSite } from "./small.mjs";
import { hash, pixels, stills } from "./stills.mjs";

const SCHEMES = ["light", "dark"], LAYOUTS = ["wide", "compact", "phone"], SHAPES = Object.keys(canvases).length + 2; // the phone shell is seen on two canvases
const CSS_CAP = 14208; // gzip size of the jca.css a site loads, with the numbers of the scenes
const COMMON_CAP = 10368; // the same without them
let failed = 0;
const check = async (name, run) => {
  const t = Date.now();
  try { const note = await run(); console.log(`ok    ${name}${note ? `: ${note}` : ""} (${Date.now() - t}ms)`); }
  catch (e) { failed++; console.error(`FAIL  ${name}\n      ${e.message.replaceAll("\n", "\n      ")}`); }
};
// Heavy checks open their own window. All at once they slow each other down, so three run at a time, or five with many cores.
let free = availableParallelism() >= 12 ? 5 : 3;
const queue = [];
const heavy = async (name, run) => {
  if (free) free--; else await new Promise((ok) => queue.push(ok));
  await check(name, run);
  const next = queue.shift();
  next ? next() : free++;
};
const pin = (width) => `(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; inset: 0 auto auto 0; width: ${width}px; border: 0; border-radius: 0 }"); document.adoptedStyleSheets.push(s); })()`;

let total = 0; // stills on canvases.html
await check("builds without plugins (github-pages 232, --safe)", () => {
  buildSite();
  assert.match(readFileSync(join(root, "Gemfile.lock"), "utf8"), /github-pages \(232\)/);
  const count = (page) => { const html = readFileSync(join(root, `_site/${page}.html`), "utf8"); assert.ok(!html.includes("jca-error"), html.match(/jca-error.*/)?.[0]); return html.split('<figure class="jca"').length - 1; };
  assert.equal(count("index"), scenes.length);
  const steps = readFileSync(join(root, "_site/index.html"), "utf8").match(/<ol class="jca-steps">.*?<\/ol>/gs).join("").split("<li").length - 1;
  total = count("canvases");
  assert.equal(total, steps * SHAPES);
  const [css, common] = ["jca", "common"].map((f) => gzipSync(readFileSync(join(root, `_site/assets/jca/${f}.css`)), { level: 9 }).length);
  assert.ok(css <= CSS_CAP && common <= COMMON_CAP, `jca.css ${css} of ${CSS_CAP}, common.css ${common} of ${COMMON_CAP}`);
  return `jca.css ${css} bytes, common.css ${common} (gzip)`;
});

const only = process.argv[2], PARTS = ["pages", "frames", "stills", "pixels"];
if (only && !PARTS.includes(only)) throw new Error(`The part is one of ${PARTS.join(", ")}.`);
const part = (name, start) => (!only || only === name ? start() : []);
const site = await serve(join(root, "_site"));
// Playback has a window of its own (c), with one tab: requestAnimationFrame stops in a tab behind another.
const [a, b, c] = await Promise.all([launch(), launch(), launch()]);
try {
  await Promise.all([
    ...part("pages", () => [
    check("scene data: actions end inside their step and positions match the parts", async () => {
      const page = await a.open(`${site.url}/`), bad = [], track = (x) => (x.key ? "keys" : x.action === "move" || x.action === "press" ? `the cursor of ${x.by ?? "person"}` : x.action + x.target);
      for (const name of scenes) {
        const { scene, ids } = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelector('figure[data-jca-scene="${name}"]')); return { scene: p.scene, ids: [...p.screen.items.keys()] }; })()`);
        for (const s of scene.sequences) {
          for (const id of [...(s.focus ?? []), ...s.actions.map((x) => x.target.replace(/-choice$/, ""))]) if (!ids.includes(id)) bad.push(`${s.name}: no part ${id}`);
          s.actions.forEach((x, i) => {
            const end = x.fromFrame + x.durationInFrames;
            if (end > s.durationInFrames - 1) bad.push(`${s.name}/${x.action} does not end inside the step`);
            for (const y of s.actions.slice(i + 1)) if (track(x) === track(y) && x.fromFrame < y.fromFrame + y.durationInFrames && y.fromFrame < end) bad.push(`${s.name}: ${x.action} and ${y.action} overlap`);
          });
        }
        assert.ok(scene.sequences.some((s) => s.name === scene.still));
        // With another computer's fonts the saved positions must still be inside the parts. Equal numbers are not asked for.
        const now = await measure(page, name);
        bad.push(...now.lines);
        for (const layout of LAYOUTS) for (const [step, { parts, hits }] of Object.entries(now.layouts[layout])) {
          const { focus, points } = scene.geometry[layout][step], at = `${name} ${layout} ${step}`;
          for (const [id, [x, y]] of Object.entries(points)) { const b = hits[id]; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) bad.push(`${at}: the cursor is outside ${id}`); }
          for (const id of scene.sequences.find((s) => s.name === step).focus ?? []) { const b = parts[id]; if (b[0] < focus[0] - 1 || b[1] < focus[1] - 1 || b[2] > focus[0] + focus[2] + 1 || b[3] > focus[1] + focus[3] + 1) bad.push(`${at}: ${id} is outside the box shown`); }
        }
        // At the moment of a press the cursor is on its target, and the target is visible in the canvas. The screen may move afterwards.
        bad.push(...await page.evaluate(`(async () => {
          const { getPlayer } = await import("/assets/jca/jca.js"), p = getPlayer(document.querySelector('figure[data-jca-scene="${name}"]')), was = p.figure.dataset.jcaLayout, bad = [];
          for (const layout of ${JSON.stringify(LAYOUTS)}) p.scene.sequences.forEach((s, i) => s.actions.filter((x) => x.action === "press" && !x.key).forEach((x) => {
            p.figure.dataset.jcaLayout = layout; p.figure.dataset.jcaCanvas = layout === "compact" ? "square" : "wide"; p.render(p.ranges[i].first + x.fromFrame);
            const b = p.screen.items.get(x.target).getBoundingClientRect(), c = p.screen.items.get(x.by === "agent" ? "agent" : "pointer").getBoundingClientRect();
            if (c.left < b.left || c.left > b.right || c.top < b.top || c.top > b.bottom) bad.push("${name} " + layout + " " + s.name + ": at the press the cursor is outside " + x.target);
            const v = p.figure.querySelector(".jca-stage").getBoundingClientRect(); if (b.left < v.left - 1 || b.right > v.right + 1 || b.top < v.top - 1 || b.bottom > v.bottom + 1) bad.push("${name} " + layout + " " + s.name + ": at the press " + x.target + " is out of view");
          }));
          p.figure.dataset.jcaLayout = was; p.render(p.stillFrame); return bad;
        })()`));
        // The camera's rules. Also see that they catch a step that is too short.
        for (const layout of LAYOUTS) bad.push(...calm(scene, layout).map(([, why]) => `${name} ${layout} ${why}`));
        const short = structuredClone(scene); short.sequences[1].durationInFrames = 30;
        assert.equal(calm(short).length, 1);
      }
      assert.deepEqual(bad, [], "after changing a scene or a part, run node script/measure.mjs");
    }),

    ...[375, 1280].map((width) => check(`on all seven canvases the box fills the safe area: ${width}px`, async () => {
      const page = await a.open(`${site.url}/canvases.html`, { width, js: false });
      const r = await page.evaluate(`[...document.querySelectorAll("figure.jca")].map((f) => {
        const css = getComputedStyle(f.querySelector(".jca-camera")), n = (k) => +css.getPropertyValue("--" + k);
        const s = f.querySelector(".jca-stage").getBoundingClientRect(), c = f.querySelector(".jca-camera").getBoundingClientRect(), u = s.width / n("cw"), k = c.width / n("w") / u;
        const x = (c.left - s.left) / u + n("fx") * k, y = (c.top - s.top) / u + n("fy") * k, w = n("fw") * k, h = n("fh") * k;
        return { name: f.dataset.jcaCanvas + " " + f.dataset.jcaStill, k, shape: Math.abs(s.height / u - n("ch")) < 1, even: c.width > s.width || Math.abs(c.left - s.left - s.right + c.right) < 1, inside: x >= n("sl") - .5 && y >= n("st") + n("note") - .5 && x + w <= n("cw") - n("sr") + .5 && y + h <= n("ch") - n("sb") - n("band") + .5, full: Math.abs(k - Math.min(n("zoom"), (n("cw") - n("sl") - n("sr")) / n("fw"), (n("ch") - n("st") - n("note") - n("sb") - n("band")) / n("fh"))) < .01 };
      })`);
      assert.equal(r.length, total);
      assert.deepEqual(r.filter((f) => !f.shape || !f.even || !f.inside || !f.full), []);
      return `scale ${Math.min(...r.map((f) => f.k)).toFixed(2)} to ${Math.max(...r.map((f) => f.k)).toFixed(2)}`;
    })),

    (async () => {
      let small; await check("a small site builds beside the demo", async () => { small = await smallSite(); });
      if (!small) return;
      await check("scenes and parameters that break the rules are not drawn", () => refusals(small));
      await check("a Korean scene types letter by letter and keeps its lines", () => korean(small, b));
      await check("under the picture the bar covers nothing", () => bars(small, b));
      await check("one scene plays other steps in each place", () => parts(small, b));
      await check("a printed figure is not split, and its size can be set", () => paper(small, b));
      await check("no strip of the screen is printed beside a figure", () => strips(small, b));
      await check("a picture says what it shows", () => words(small, b));
      await check("three short file names are whole, and longer ones are reported", () => names(small, b));
      await check("a long text shows its end in the field where it is typed", () => typed(small, b));
      await check("a page can load the numbers of its own scenes only", () => numbers(small, b));
      await check("parts hold other parts, and menus open in every place", () => places(small, b));
      await check("the notice of every service can be read on every canvas", () => notices(small, b));
      small.close();
    })(),

    check("scenes in another folder can be measured", elsewhere),

    check("a strict CSP blocks nothing", async () => {
      const seen = [];
      for (const [path, js] of [["/", true], ["/", false], ["/canvases.html", true], ["/canvases.html", false]]) {
        const page = await b.open(`${site.url}${path}`, { js });
        if (js) await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); for (const f of document.querySelectorAll("figure.jca")) { const p = getPlayer(f); for (let i = 0; i < p.total; i++) p.render(i); p.goto(0); } })()`);
        const size = await page.evaluate(`[...document.querySelectorAll(".jca-stage")].map((s) => s.offsetHeight > 150 && getComputedStyle(s).getPropertyValue("--x") !== "")`);
        assert.ok(size.length >= 1 && size.every(Boolean), `${path}: no screen size or cursor value`);
        seen.push(...page.blocked);
        // Break the policy on purpose to see that the check notices
        const before = page.blocked.length;
        await page.evaluate(`document.body.setAttribute("style", "color: red")`);
        for (let i = 0; i < 20 && page.blocked.length === before; i++) await new Promise((ok) => setTimeout(ok, 50));
        assert.ok(page.blocked.length > before, "a CSP violation went unnoticed");
        await page.close();
      }
      assert.deepEqual(seen, []);
    }),

    check("the still shows without JavaScript", async () => {
      const page = await a.open(`${site.url}/`, { js: false });
      const r = await page.evaluate(`[...document.querySelectorAll('figure[data-jca-scene="new-project"]')].map((f) => ({ text: f.querySelector('[data-jca-value="dialog-field"]').textContent, h: f.querySelector(".jca-dialog").getBoundingClientRect().height, controls: !!f.querySelector("button"), steps: f.querySelectorAll("li").length, icons: [...f.querySelectorAll("svg")].every((i) => i.childElementCount) }))`);
      assert.equal(r.length, 1);
      for (const f of r) { assert.equal(f.text, "Blog helper"); assert.ok(f.h > 200); assert.equal(f.controls, false); assert.equal(f.steps, 3); assert.ok(f.icons, "an empty icon"); }
    }),

    ...[315, 320, 375].map((width) => check(`nothing overflows at ${width}px`, async () => {
      const page = await b.open(`${site.url}/`, { width, height: 800 });
      const r = await page.evaluate(`(() => {
        const over = [];
        document.querySelectorAll("figure.jca").forEach((f) => {
          const box = f.querySelector(".jca-stage").getBoundingClientRect();
          const inside = (el, r) => { const e = el.getBoundingClientRect(); if (e.width && (e.left < r.left - .5 || e.right > r.right + .5 || e.bottom > r.bottom + .5)) over.push(el.className || el.textContent); };
          f.querySelectorAll(".jca-side, .jca-main, .jca-dialog").forEach((p) => p.querySelectorAll("span, b, svg").forEach((el) => inside(el, p.getBoundingClientRect())));
          f.querySelectorAll(".jca-composer > span").forEach((el) => { const send = el.parentNode.querySelector("b").getBoundingClientRect(); if (send.width && el.getBoundingClientRect().right > send.left) over.push("composer"); });
          f.querySelectorAll("button").forEach((el) => inside(el, f.getBoundingClientRect()));
          // In a zoomed view too, the cursor and the typed text must be visible
          f.querySelectorAll(".jca-value, .jca-cursor svg").forEach((el) => inside(el, box));
          const bar = f.querySelector(".jca-controls"), at = (n) => bar.querySelector(n).getBoundingClientRect(); inside(bar, f.querySelector(".jca-frame").getBoundingClientRect());
          if (at(".jca-play").top !== at(".jca-full").top || at(".jca-seek").top < at(".jca-play").bottom - 1 || at(".jca-seek").bottom > bar.getBoundingClientRect().bottom || bar.scrollWidth > f.clientWidth) over.push("the controls wrap");
        });
        const small = [...document.querySelectorAll(".jca-row, .jca-answer, .jca-field, .jca-card > p, .jca-task, .jca-line, .jca-command .jca-item")].filter((e) => e.getBoundingClientRect().width).map((e) => parseFloat(getComputedStyle(e).fontSize) * new DOMMatrix(getComputedStyle(e.closest(".jca-camera")).transform).a);
        return { scroll: document.documentElement.scrollWidth, over, px: Math.min(...small) };
      })()`);
      const { px } = r;
      assert.ok(r.scroll <= width, `document width ${r.scroll}`);
      assert.deepEqual(r.over, []);
      assert.ok(px >= 12, `text in the screen ${px}px`);
      return `text in the screen ${px.toFixed(1)}px`;
    })),

    check("a long text in the composer leaves its buttons and the caret alone", async () => {
      const page = await a.open(`${site.url}/`);
      const r = await page.evaluate(`(async () => {
        const { getPlayer } = await import("/assets/jca/jca.js"), bad = []; let seen = 0;
        for (const f of document.querySelectorAll("figure.jca")) {
          const p = getPlayer(f), box = f.querySelector(".jca-composer"), value = box?.querySelector(".jca-value"); if (!box) continue;
          const at = p.scene.sequences.flatMap((s, i) => s.actions.filter((x) => x.action === "type" && x.target === value.dataset.jcaValue).map((x) => p.ranges[i].first + x.fromFrame + x.durationInFrames))[0]; if (!at) continue;
          for (const layout of ${JSON.stringify(LAYOUTS)}) {
            f.dataset.jcaLayout = layout; p.render(at);
            const sizes = () => [...box.querySelectorAll(":scope > :is(.jca-mode, .jca-voice, b)")].map((e) => e.offsetWidth).join();
            value.textContent = "a"; const short = sizes(); value.textContent = "a long request ".repeat(12); const long = sizes(), b = box.getBoundingClientRect();
            const caret = box.querySelector(".jca-caret").getBoundingClientRect(), next = [...box.querySelectorAll(":scope > .jca-placeholder ~ :not(.jca-files)")].map((e) => e.getBoundingClientRect()).filter((e) => e.width).map((e) => e.left); seen++;
            if (short !== long || caret.width === 0 || caret.right > Math.min(b.right, ...next) + .5) bad.push([f.dataset.jcaScene, layout, short, long].join(" "));
          }
          p.render(p.stillFrame);
        }
        return { bad, seen };
      })()`);
      assert.deepEqual(r.bad, []);
      assert.ok(r.seen >= 6, `only ${r.seen} composers`);
      return `${r.seen} composers`;
    }),

    ...SCHEMES.map((scheme) => check(`text contrast of 4.5:1 or more: ${scheme}`, async () => {
      const page = await a.open(`${site.url}/`, { scheme });
      const r = await page.evaluate(`(() => {
        const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
        const pairs = [["fg", "bg"], ["fg", "side"], ["fg", "panel"], ["fg", "soft"], ["sub", "bg"], ["sub", "side"], ["sub", "panel"], ["sub", "soft"], ["on-solid", "solid"], ["ok", "panel"], ["ok", "ok-soft"], ["accent", "no-soft"], ...["fg", "sub"].flatMap((x) => [[x, "ok-soft"], [x, "no-soft"]])];
        return [...document.querySelectorAll("figure.jca")].flatMap((f) => { const s = getComputedStyle(f), v = (n) => s.getPropertyValue("--jca-" + n).trim(); return pairs.map(([x, y]) => { const [p, q] = [lum(v(x)), lum(v(y))].sort((m, n) => n - m); return [x + "/" + y, +((p + .05) / (q + .05)).toFixed(2)]; }); });
      })()`);
      const low = r.filter(([, c]) => !(c >= 4.5));
      assert.deepEqual(low, []);
      return `lowest ${Math.min(...r.map(([, c]) => c))}`;
    })),

    check("the keyboard plays, pauses and changes steps", async () => {
      const page = await c.open(`${site.url}/`);
      const key = async (k, code, text) => { for (const type of ["keyDown", "keyUp"]) await page.call("Input.dispatchKeyEvent", { type, key: k, code: k === " " ? "Space" : k, windowsVirtualKeyCode: code, ...(type === "keyDown" && text && { text }) }); };
      const get = () => page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelector("figure.jca")); return { frame: p.frame, playing: p.playing, step: p.step, focus: document.activeElement.className, status: p.bar.status.textContent, last: p.total - 1 }; })()`);
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
      // Wait for states, not for fixed times, so that a slow computer gives the same result
      const until = async (ok) => { for (const t = Date.now(); ; await wait(50)) { const s = await get(); if (ok(s) || Date.now() - t > 60000) return s; } };
      assert.equal((await get()).playing, false); // does not play by itself
      for (let i = 0; i < 9 && (await get()).focus !== "jca-play"; i++) await key("Tab", 9);
      assert.equal((await get()).focus, "jca-play");
      const began = Date.now(); await key("Enter", 13, "\r");
      const p1 = await until((s) => s.frame > 3);
      assert.ok(p1.playing && p1.frame > 3 && p1.frame <= ((Date.now() - began) * 30) / 1000 + 1, JSON.stringify(p1)); // no faster than 30 fps
      await key(" ", 32, " ");
      const p2 = await get(); await wait(200);
      assert.equal(p2.playing, false); assert.equal((await get()).frame, p2.frame);
      await key("ArrowRight", 39);
      const p3 = await get();
      assert.equal(p3.step, 1); assert.match(p3.status, /2\/4/);
      await key("ArrowLeft", 37); await key("ArrowLeft", 37);
      assert.equal((await get()).step, 0);
      await key("Enter", 13, "\r");
      const end = await until((s) => !s.playing);
      assert.ok(!end.playing && end.frame === end.last && end.focus === "jca-play", JSON.stringify(end));
      assert.deepEqual(page.errors, []);
    }),

    check("the bar works like a video player's", () => playerBar(c, site.url)),

    check("with reduced motion the still stays", async () => {
      const page = await a.open(`${site.url}/`, { reduced: true });
      const r = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); const f = document.querySelector("figure.jca"), p = getPlayer(f); p.play(); await new Promise((ok) => setTimeout(ok, 200)); const still = p.frame === p.stillFrame && !p.playing; const play = f.querySelector(".jca-play").hidden, seek = f.querySelector(".jca-seek"); f.querySelector(".jca-frame").click(); const clicked = p.playing; seek.value = p.ranges[1].first + 1; seek.dispatchEvent(new Event("input")); return { still, play, clicked, step: p.step, end: p.frame === p.ranges[1].last }; })()`);
      assert.deepEqual(r, { still: true, play: true, clicked: false, step: 1, end: true });
    }),

    check("printing during playback gives the still on one A4 page", async () => {
      const page = await b.open(`${site.url}/`, { scheme: "dark" });
      const seen = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); document.querySelectorAll("section:not(:first-of-type)").forEach((e) => e.remove()); window.p = getPlayer(document.querySelector("figure.jca")); p.play(); p.render(20); window.seen = []; addEventListener("beforeprint", () => seen.push(p.frame)); return p.stillFrame; })()`);
      const pdf = Buffer.from((await page.call("Page.printToPDF", { preferCSSPageSize: true, printBackground: false })).data, "base64");
      assert.deepEqual(await page.evaluate("seen"), [seen]);
      mkdirSync(join(root, "dist"), { recursive: true });
      writeFileSync(join(root, "dist/demo-print.pdf"), pdf);
      const text = pdf.toString("latin1");
      const box = text.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);
      assert.ok(Math.abs(box[1] - 595) < 2 && Math.abs(box[2] - 842) < 2, box[0]);
      assert.equal(text.match(/\/Type \/Page\b(?!s)/g).length, 1);
      return "dist/demo-print.pdf";
    }),
    ]),
    ...part("frames", () => [
    ...[["ask-sources", "classic"], ["new-project", "vertical"], ["plan-approve", "wide"], ["fix-test", "wide"], ["talk", "classic"], ["take-over", "wide"]].map(([scene, canvas], i) => heavy(`the same frame is the same image: ${scene}, ${canvas}`, async () => {
      // Two separate Chromes, one going forwards and one backwards. Code that leans on an earlier frame would differ.
      const run = async (chrome, reverse) => {
        const page = await chrome.open(`${site.url}/`, { width: 700, height: 700, scheme: SCHEMES[i % 2] });
        const s = await stage(page, scene, canvas, canvases[canvas].layout);
        const out = [];
        for (let k = 0; k < s.total; k++) { const f = reverse ? s.total - 1 - k : k; out[f] = hash(await s.frame(f)); }
        await page.close();
        return out;
      };
      // A new window: one shared with other tabs repaints every time and would hide a frame that is only partly painted.
      const own = await Promise.all([launch(), launch()]);
      const [x, y] = await Promise.all([run(own[0], false), run(own[1], true)]).finally(() => Promise.all(own.map((w) => w.close())));
      const diff = x.flatMap((h, f) => (h === y[f] ? [] : [f]));
      assert.deepEqual(diff, [], `frames that differ: ${diff}`);
      const kinds = new Set(x).size;
      assert.ok(kinds > 60, `only ${kinds} different screens`); // so that still screens are not compared with each other
      return `${x.length} frames, ${kinds} different screens`;
    })),
    ]),
    ...part("stills", () => [stills({ site, heavy, SCHEMES })]),
    ...part("pixels", () => [pixels({ site, heavy, total })]),
  ]);
} finally {
  await Promise.all([a.close(), b.close(), c.close()]);
  site.close();
}
console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exitCode = failed ? 1 : 0;
