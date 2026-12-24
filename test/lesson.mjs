// What a lesson needs of a picture: paper around it stays white, it says what it shows, and small names are whole (adr:jca/20261224000652).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root, serve } from "../script/browser.mjs";
import { measure } from "../script/measure.mjs";
import { drawn } from "./embed.mjs";

const files = (name, labels) => readFileSync(join(root, "_data/jca/scenes/attach-files.yml"), "utf8").replace(/(id: attached[\s\S]*?items: )\[.*\]/, (all, a) => `${a}[${labels.map((l) => `{label: ${l}}`).join(", ")}]`).replace(/^title: .*/m, `title: ${name}`);
const SHORT = ["\uae001.pdf", "\uae002.pdf", "\uae003.pdf"]; // a Korean letter is wider than a Latin one
const LONG = "@Kim please read all of the notes from spring and write a plan for the garden, week by week, until the last frost is over";
// No move, so the scene needs no measured positions.
const typing = (text) => `title: Typing
description: A text in every field
width: 700
height: 400
fps: 30
still: typed
canvas: portrait
cursor: [0.5, 0.5]
name: Assistant
main:
  - {id: page, kind: page, title: Form, fields: [{id: empty, label: Name}, {id: full, label: Place, value: "${text}"}]}
  - {id: composer, kind: composer, state: ready, names: ["@Kim"], placeholder: Ask}
over:
  - {id: dialog, kind: dialog, title: New, label: Name, placeholder: Name, hint: Hint, submit: Create}
sequences:
  - name: typed
    label: All fields are filled.
    durationInFrames: 60
    actions:
${["composer", "page-empty", "dialog-field"].map((t) => `      - {action: type, target: ${t}, text: "${text}", fromFrame: 0, durationInFrames: 40}`).join("\n")}
  - name: dialog
    label: The dialog is open.
    durationInFrames: 10
    actions: [{action: set, target: dialog, state: open, fromFrame: 0, durationInFrames: 4}]
`;
/** Scenes for the small site */
export const LESSON = { "three-files": files("Three", SHORT), "long-files": files("Long", ["a-long-name-of-a-file.pdf", ...SHORT.slice(1)]), "long-text": typing(LONG), "short-text": typing("@Kim hi") };

const include = (scene, rest = "") => `{% include jca/scene.html scene="${scene}" canvas="square" ${rest} %}`;
const head = `---\n---\n<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="/assets/jca/jca.css"><script type="module" src="/assets/jca/jca.js"></script>\n`;
// Among these are screens with a menu, a dialog and a phone: those left strips on paper
const PRINTED = [["new-project", "press-add"], ["new-project", "type-name"], ["phone-approve", "ask-again", `shell="phone"`], ["take-over", "stop"], ["attach-files", "mention"]];
export const LESSON_PAGES = {
  "lesson-words": head + ["", `from="open-dialog" to="type-name"`, `to="press-add"`, `from="open-dialog" description="The name &amp; a <b> of it"`].map((r) => include("new-project", r)).join("\n") + include("on-chatgpt") + include("on-chatgpt", `description="Asked aloud"`),
  "lesson-files": head + ["three-files", "long-files"].map((s) => include(s, `still="mention"`)).join("\n"),
  "lesson-typed": head + ["long-text", "short-text"].flatMap((s) => ["wide", "square"].flatMap((c) => ["typed", "dialog"].map((q) => `{% include jca/scene.html scene="${s}" canvas="${c}" still="${q}" %}`))).join("\n"),
  "lesson-paper": head + PRINTED.map(([s, still, rest]) => `<div class="gap"></div>${include(s, `steps=false still="${still}" ${rest ?? ""}`)}`).join("\n"),
};

/** Chrome drew part of the screen again between a figure and the end of the page. What a page draws must not depend on where the figure stands. */
export async function strips({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const page = await chrome.open(`${site.url}/lesson-paper.html`);
    await page.evaluate(`(() => { window.s = new CSSStyleSheet(); document.adoptedStyleSheets.push(s); })()`);
    const print = async (gap, css = "") => {
      await page.evaluate(`s.replaceSync(${JSON.stringify(`@page { size: A4; margin: 15mm } body { margin: 0 } :root { --jca-print-width: 72mm; --jca-print-height: 54mm } .gap { height: ${gap}mm } .gap:not(:first-of-type) { break-before: page } ${css}`)})`);
      const pages = drawn(Buffer.from((await page.call("Page.printToPDF", { preferCSSPageSize: true, printBackground: true })).data, "base64"));
      assert.equal(pages.length, PRINTED.length, `${gap}mm: ${pages.length} pages`);
      return pages.map((p) => p.length);
    };
    const free = await print(100), more = (r) => r.map((n, i) => n / free[i]);
    // The text area is 267 mm high, and a figure takes 62 mm with its margins
    for (const gap of [182, 187, 192, 197, 202]) for (const [i, k] of more(await print(gap)).entries()) assert.ok(k < 1.02, `${PRINTED[i][0]}, ${205 - gap}mm from the end: ${k.toFixed(2)} times the drawing`);
    const broken = more(await print(192, ".jca-stage { contain: none !important }"));
    assert.ok(broken.some((k) => k > 1.1), `the check does not see a strip: ${broken}`); // broken on purpose
    await page.close();
  } finally { site.close(); }
}

export async function words({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const page = await chrome.open(`${site.url}/lesson-words.html`, { js: false });
    const [whole, part, first, own, notice, both] = await page.evaluate(`[...document.querySelectorAll(".jca-stage")].map((s) => s.ariaLabel)`);
    const scene = readFileSync(join(root, "_data/jca/scenes/new-project.yml"), "utf8"), label = (name) => scene.match(new RegExp(`name: ${name}\\r?\\n +label: (.*)`))[1].trim();
    assert.equal(whole, scene.match(/^description: (.*)$/m)[1].trim());
    assert.deepEqual([part, first, own], [`${label("open-dialog")} ${label("type-name")}`, label("press-add"), "The name & a <b> of it"]);
    assert.match(notice, /[^.]\. ChatGPT /); assert.match(both, /^Asked aloud\. ChatGPT /);
    await page.close();
  } finally { site.close(); }
}

/** Three short names are whole on every canvas, measure.mjs names the ones that are cut, and names can have a colour of their own. */
export async function names({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const page = await chrome.open(`${site.url}/lesson-files.html`);
    assert.deepEqual((await measure(page, "three-files")).lines, []);
    const { lines } = await measure(page, "long-files");
    assert.ok(lines.some((l) => l.includes("the file name “a-long-name-of-a-file.pdf” is cut")), String(lines));
    assert.ok(!lines.some((l) => l.includes(SHORT[1])), `a long name cuts a short one: ${lines}`);
    const colours = await page.evaluate(`(() => { const f = document.querySelector("figure.jca"), n = f.querySelector(".jca-name"), of = (e) => getComputedStyle(e).color, s = new CSSStyleSheet(), out = [of(n) === of(f.querySelector(".jca-file svg"))]; document.adoptedStyleSheets.push(s); s.replaceSync(".jca { --jca-name: rgb(1, 2, 3) }"); return [...out, of(n), of(f.querySelector(".jca-file svg")) === "rgb(1, 2, 3)"]; })()`);
    assert.deepEqual(colours, [true, "rgb(1, 2, 3)", false]);
    assert.deepEqual([page.blocked, page.errors], [[], []]); await page.close();
  } finally { site.close(); }
}

/** A long text shows its end at the right edge of its field, with the caret in view; a short one starts at the left. */
export async function typed({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const page = await chrome.open(`${site.url}/lesson-typed.html`, { width: 800 });
    const r = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); return [...document.querySelectorAll("figure.jca")].flatMap((f) => {
      const p = getPlayer(f); p.render(p.frame);
      return [...f.querySelectorAll("[data-jca-value]")].filter((e) => e.getBoundingClientRect().width).map((e) => {
        const r = document.createRange(), box = e.getBoundingClientRect(), k = f.querySelector(".jca-camera").getBoundingClientRect().width / f.querySelector(".jca-camera").offsetWidth; r.selectNodeContents(e); const t = r.getBoundingClientRect();
        const field = (e.closest(".jca-field, .jca-composer") ?? e.parentElement).getBoundingClientRect(), caret = e.nextElementSibling?.getBoundingClientRect() ?? box;
        return { name: [f.dataset.jcaScene, f.dataset.jcaLayout, e.dataset.jcaValue].join(" "), more: t.width - box.width > 1, end: Math.abs(t.right - box.right) < 1, start: Math.abs(t.left - box.left) < 1, inside: caret.right <= field.right - 4 * k && box.left >= field.left, icon: e.previousElementSibling?.matches(".jca-field-icon") ? Math.round(44 * e.previousElementSibling.getBoundingClientRect().width / field.height) : 42 };
      }); }); })()`);
    assert.equal(r.length, 2 * 2 * (3 + 4)); // the page and the composer are behind the dialog and still drawn
    for (const f of r) {
      const long = f.name.startsWith("long"), ends = long && !f.name.endsWith("page-full");
      assert.ok(f.inside && f.icon === 42 && f.more === long && (ends ? f.end && !f.start : f.start), JSON.stringify(f));
    }
    assert.deepEqual([page.blocked, page.errors], [[], []]); await page.close();
  } finally { site.close(); }
}
