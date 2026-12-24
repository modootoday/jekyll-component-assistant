// A scene inside a text: where the bar goes, which steps play, how it prints, and measuring in another folder (adr:jca/20261223105303, adr:jca/20261223105304).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateSync } from "node:zlib";
import { root, serve } from "../script/browser.mjs";

const STEPS = [...readFileSync(join(root, "_data/jca/scenes/new-project.yml"), "utf8").matchAll(/^ {2}- name: ([\w-]+)/gm)].map((m) => m[1]);
const PARTS = [[0, 0], [1, 1], [1, 2]];
const include = (rest) => `{% include jca/scene.html scene="new-project" canvas="square" ${rest} %}`;
const head = `---\n---\n<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/assets/jca/jca.css"><script type="module" src="/assets/jca/jca.js"></script>\n`;
/** Pages for the small site */
export const PAGES = {
  bars: head + ["", `controls="over"`, `controls="below"`, `controls="button"`].map(include).join("\n"),
  parts: head + PARTS.map(([a, b]) => include(`from="${STEPS[a]}" to="${STEPS[b]}"`)).join("\n") + include("") + include(`to="${STEPS[2]}" still="${STEPS[1]}"`),
  paper: `${head}<div class="gap">Text</div>${include("steps=false")}`,
};
/** Mistakes in the parameters, and what the page says about each */
export const MISTAKES = {
  "from-nowhere": [include(`from="nowhere"`), "has no step “nowhere”"],
  "to-nowhere": [include(`to="nowhere"`), "has no step “nowhere”"],
  backwards: [include(`from="${STEPS[2]}" to="${STEPS[0]}"`), "comes after"],
  "still-outside": [include(`to="${STEPS[1]}" still="${STEPS[2]}"`), "is not between"],
  "odd-controls": [include(`controls="left"`), "Unknown controls “left”"],
};
const players = `const { getPlayer } = await import("/assets/jca/jca.js"), figs = [...document.querySelectorAll("figure.jca")], ps = figs.map(getPlayer);`;

/** At rest the bar covers nothing under `below` and `button`; both work, and full screen has the bar over the picture. */
export async function bars({ dir }, chrome) {
  const site = await serve(dir);
  try {
    for (const width of [375, 1280]) for (const reduced of [false, true]) {
      const page = await chrome.open(`${site.url}/bars.html`, { width, reduced });
      const r = await page.evaluate(`(async () => { ${players} return figs.map((f) => {
        const box = (q) => f.querySelector(q).getBoundingClientRect(), frame = box(".jca-frame"), bar = box(".jca-controls");
        const seen = [".jca-play", ".jca-time", ".jca-seek", ".jca-full"].filter((q) => box(q).width);
        const over = Math.max(0, frame.bottom - bar.top);
        f.dataset.jcaFull = ""; const full = getComputedStyle(f.querySelector(".jca-controls")).position + [".jca-time", ".jca-seek", ".jca-full"].filter((q) => box(q).width).length; delete f.dataset.jcaFull;
        return { over, seen, full, wide: bar.right <= innerWidth };
      }); })()`);
      const all = [".jca-play", ".jca-time", ".jca-seek", ".jca-full"].slice(reduced ? 1 : 0);
      assert.ok(r[0].over > 40 && r[0].over === r[1].over, JSON.stringify(r)); // as before
      assert.deepEqual([r[2].over, r[3].over], [0, 0]);
      assert.deepEqual(r.map((b) => b.seen), [all, all, all, reduced ? all : [".jca-play"]]);
      assert.ok(r.every((b) => b.full === "absolute3" && b.wide), JSON.stringify(r));
      if (!reduced) {
        const idle = await page.evaluate(`(async () => { ${players} const f = figs[2]; ps[2].play(); f.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); const faded = "jcaIdle" in f.dataset; ps[2].pause(); f.querySelector(".jca-frame").click(); const clicked = ps[2].playing; ps[2].pause(); return { faded, clicked }; })()`);
        assert.deepEqual(idle, { faded: false, clicked: true });
      }
      assert.deepEqual([page.blocked, page.errors], [[], []]); await page.close();
    }
  } finally { site.close(); }
}

/** One scene, several times on a page, each with its own steps. */
export async function parts({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const bare = await chrome.open(`${site.url}/parts.html`, { js: false });
    const still = `[...document.querySelectorAll("figure.jca")].map((f) => ({ still: f.dataset.jcaStill, steps: f.querySelectorAll(".jca-steps li").length, now: [...f.querySelectorAll(".jca-steps li")].findIndex((l) => l.ariaCurrent === "step") }))`;
    const want = [...PARTS, [0, STEPS.length - 1], [0, 2]].map(([a, b]) => ({ steps: b - a + 1 }));
    const seen = await bare.evaluate(still);
    assert.deepEqual(seen.map(({ steps }) => ({ steps })), want);
    PARTS.forEach(([a, b], i) => assert.deepEqual([seen[i].still, seen[i].now], [STEPS[b], b - a]));
    assert.deepEqual([seen[4].still, seen[4].now], [STEPS[1], 1]);
    const page = await chrome.open(`${site.url}/parts.html`);
    const r = await page.evaluate(`(async () => { ${players}
      const { ranges } = await import("/assets/jca/state.js"), all = ranges(ps[0].scene), whole = ps[3];
      // Values only: the order of attributes, and a --mark left on a part that is no longer marked, draw nothing
      const look = (p) => p.screen.camera.textContent + [p.screen.camera, ...p.screen.camera.querySelectorAll("*")].map((e) => [...e.attributes].filter((a) => (a.value || !/^(style|class)$/.test(a.name)) && !(a.name === "style" && a.value.startsWith("--mark: ") && !e.hasAttribute("data-jca-mark"))).map((a) => a.name + a.value).sort().join()).join("|");
      return [[${PARTS.join("], [")}]].map(([a, b], i) => {
        const p = ps[i], seek = figs[i].querySelector(".jca-seek"), out = { rest: p.frame === all[b].last, first: p.first === all[a].first, last: p.last === all[b].last, max: +seek.max === all[b].last - all[a].first };
        const same = (n) => { p.render(n); whole.render(n); return look(p) === look(whole); };
        out.same = [all[a].first, all[a].first + 20, all[b].last].every(same); // the steps before are in the first frame
        p.render(all[b].last); p.play(); out.starts = p.frame === all[a].first && +seek.value === 0; p.pause();
        seek.value = 5; seek.dispatchEvent(new Event("input")); out.seek = p.frame === all[a].first + 5;
        p.goto(99); out.end = p.frame === all[b].last && p.step === b - a; out.text = p.bar.status.textContent.startsWith("Step " + (b - a + 1) + "/" + (b - a + 1) + ": " + p.scene.sequences[b].label);
        p.goto(-1); out.begin = p.frame === all[a].last;
        p.render(all[a].first + 3); dispatchEvent(new Event("beforeprint")); out.print = p.frame === all[b].last; dispatchEvent(new Event("afterprint"));
        return out;
      }); })()`);
    for (const one of r) assert.deepEqual(Object.entries(one).filter(([, ok]) => !ok), [], JSON.stringify(r));
    // Played to the end, a part stops at its own last frame
    const end = await page.evaluate(`(async () => { ${players} const p = ps[0]; p.goto(0); p.render(p.last - 8); p.play(); for (let i = 0; i < 200 && p.playing; i++) await new Promise((ok) => setTimeout(ok, 50)); return [p.playing, p.frame === p.last]; })()`);
    assert.deepEqual(end, [false, true]);
    assert.deepEqual([page.blocked, page.errors], [[], []]);
    await Promise.all([bare.close(), page.close()]);
  } finally { site.close(); }
}

/** The drawing on each page of a PDF Chrome made */
export function drawn(pdf) {
  const text = pdf.toString("latin1"), stream = (n) => { const at = text.search(new RegExp(`(^|\\n)${n} 0 obj`)), from = text.indexOf("stream", at), start = from + (text[from + 6] === "\r" ? 8 : 7); return inflateSync(pdf.subarray(start, text.indexOf("endstream", start))).toString("latin1"); };
  return [...text.matchAll(/\/Type \/Page\b(?!s)[\s\S]*?endobj/g)].map(([page]) => stream(page.match(/\/Contents (\d+)/)[1]));
}

/** A figure that does not fit at the bottom of a page moves to the next one whole, and a site can set its size. */
export async function paper({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const page = await chrome.open(`${site.url}/paper.html`);
    await page.evaluate(`(() => { window.s = new CSSStyleSheet(); document.adoptedStyleSheets.push(s); })()`);
    const print = async (css) => { await page.evaluate(`s.replaceSync(${JSON.stringify(`@page { size: A4; margin: 15mm } .gap { height: 200mm } ${css}`)})`); return drawn(Buffer.from((await page.call("Page.printToPDF", { preferCSSPageSize: true, printBackground: false })).data, "base64")); };
    const [alone] = await print(".jca { display: none }"), whole = await print(""), split = await print(".jca, .jca-frame { break-inside: auto !important } .jca-stage { contain: none !important }");
    assert.equal(whole.length, 2); assert.ok(whole[0].length < alone.length * 1.5 + 200, `page 1 has ${whole[0].length}, the text alone ${alone.length}`);
    assert.ok(split[0].length > whole[0].length * 2, "the check does not see a split figure"); // broken on purpose
    const print2 = await chrome.open(`${site.url}/paper.html`, { media: "print" });
    const size = await print2.evaluate(`(() => { const f = document.querySelector(".jca"), mm = () => Math.round(f.getBoundingClientRect().width / 96 * 25.4), s = new CSSStyleSheet(), out = [mm()]; document.adoptedStyleSheets.push(s); s.replaceSync(":root { --jca-print-width: 60mm }"); out.push(mm()); s.replaceSync(":root { --jca-print-height: 50mm }"); out.push(mm()); return out; })()`);
    assert.deepEqual(size, [100, 60, 50]);
    await Promise.all([page.close(), print2.close()]);
  } finally { site.close(); }
}

/** measure.mjs from an unpacked release, in a site that keeps its scenes elsewhere, writes the positions the kit has. */
export async function elsewhere() {
  const dir = mkdtempSync(join(tmpdir(), "jca-else-")), kit = join(dir, "kit"), run = (...args) => new Promise((ok) => {
    let out = "";
    const child = spawn(process.execPath, [join(kit, "script/measure.mjs"), ...args], { cwd: dir, env: { ...process.env, BUNDLE_GEMFILE: join(root, "Gemfile") } });
    child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d)); child.on("close", (code) => ok([code, out]));
  });
  try {
    for (const f of ["_data/jca", "_includes/jca", "assets/jca", "script/measure.mjs", "script/browser.mjs"]) cpSync(join(root, f), join(kit, f), { recursive: true });
    mkdirSync(join(dir, "lessons"));
    cpSync(join(root, "_data/jca/scenes/talk.yml"), join(dir, "lessons/lesson-one.yml"));
    const [[code, log], [none, why]] = await Promise.all([run("--scenes", "lessons", "--out", "found"), run("--scenes", "lessons", "nobody")]);
    assert.equal(code, 0, log); assert.match(log, /^found\/lesson-one\.yml/m);
    assert.deepEqual([readdirSync(join(dir, "found")), readdirSync(join(kit, "_data/jca/geometry")).includes("lesson-one.yml")], [["lesson-one.yml"], false]);
    const shape = (f) => readFileSync(f, "utf8").replace(/\r/g, "").replace(/-?\d+/g, "0"); // another computer's fonts move the numbers a little
    assert.equal(shape(join(dir, "found/lesson-one.yml")), shape(join(root, "_data/jca/geometry/talk.yml")));
    assert.ok(none && /There is no scene nobody/.test(why), why);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
