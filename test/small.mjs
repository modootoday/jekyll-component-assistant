// Builds a small site apart from the demo, for scenes the kit must refuse and for a scene in Korean (adr:jca/20261223074716).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { root, serve } from "../script/browser.mjs";
import { canvases } from "../script/canvases.mjs";
import { measure } from "../script/measure.mjs";
import { MISTAKES, PAGES } from "./embed.mjs";
import { LESSON, LESSON_PAGES } from "./lesson.mjs";
import { FILES } from "./numbers.mjs";
import { PLACES, SCENES } from "./places.mjs";
import { VIEW, captioned, examine } from "./quality.mjs";

const scene = (name) => readFileSync(join(root, `_data/jca/scenes/${name}.yml`), "utf8");
const edit = (text, from, to) => { assert.ok(text.match(from), `the scene has no ${from}`); return text.replace(from, () => to); };
// The kit names no service in its own scenes, so the scenes that do are made here.
const SERVICES = [...readFileSync(join(root, "_data/jca/services.yml"), "utf8").matchAll(/^([\w-]+):\r?$/gm)].map((m) => m[1]);
const named = (id) => edit(scene("talk"), /^shell:/m, `explains: ${id}\nas_of: 2026-12-23\nshell:`);
const talk = named("chatgpt");
const CASES = {
  unknown: [edit(talk, /^explains: \w+/m, "explains: nobody"), "is not in services.yml"],
  undated: [edit(talk, /^as_of:.*$/m, ""), "needs as_of"],
  promote: [edit(talk, /^explains:/m, "purpose: promote\nexplains:"), "A scene that promotes"],
  ...Object.fromEntries(Object.entries(SCENES).filter(([, [, why]]) => why)),
  purpose: [edit(talk, /^explains:/m, "purpose: sell\nexplains:"), "Unknown purpose"],
};
// The scene new-project in Korean. It keeps the measured positions, so the parts must keep their size.
const KOREAN = [
  ["text: How can I help?", "text: 무엇을 도와드릴까요?"],
  ["placeholder: Ask anything", "placeholder: 무엇이든 물어보세요"],
  ["title: Create project", "title: 프로젝트 만들기"],
  ["label: Project name", "label: 프로젝트 이름"],
  [/hint: .*/, "hint: 대화와 파일, 지침을 한곳에 모아 둡니다. 이어서 할 일을 정리할 때 쓰기 좋습니다."],
  ["text: Blog helper", "text: 블로그 도우미"],
].reduce((text, [from, to]) => edit(text, from, to), scene("new-project"));

/** Builds the site once; the checks below share it. */
export async function smallSite() {
  const dir = mkdtempSync(join(tmpdir(), "jca-small-")), put = (path, text) => writeFileSync(join(dir, path), text);
  const close = () => rmSync(dir, { recursive: true, force: true });
  try {
    for (const f of ["_data", "_includes", "assets", "_config.yml", "Gemfile", "Gemfile.lock"]) cpSync(join(root, f), join(dir, f), { recursive: true });
    for (const [name, [text]] of Object.entries(CASES)) put(`_data/jca/scenes/${name}.yml`, text);
    const add = (name, text, from) => { put(`_data/jca/scenes/${name}.yml`, text); cpSync(join(root, `_data/jca/geometry/${from}.yml`), join(dir, `_data/jca/geometry/${name}.yml`)); };
    put("_data/jca/scenes/places.yml", SCENES.places[0]); put("places.html", PLACES);
    add("korean", KOREAN, "new-project");
    for (const [name, text] of Object.entries(LESSON)) name.endsWith("files") ? add(name, text, "attach-files") : put(`_data/jca/scenes/${name}.yml`, text);
    for (const id of SERVICES) add(`on-${id}`, named(id), "talk");
    put("notices.html", `---\n---\n<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="/assets/jca/jca.css">${SERVICES.flatMap((id) => Object.keys(canvases).map((c) => `{% include jca/scene.html scene="on-${id}" canvas="${c}" %}`)).join("\n")}</html>`);
    for (const name of ["on-chatgpt", ...Object.keys(CASES)]) put(`${name}.html`, `---\n---\n{% include jca/scene.html scene="${name}" %}`);
    put("korean.html", `---\nlang: ko\n---\n<!doctype html><html lang="ko"><meta charset="utf-8"><link rel="stylesheet" href="/assets/jca/jca.css"><script type="module" src="/assets/jca/jca.js"></script>
{% include jca/scene.html scene="korean" %}{% include jca/scene.html scene="on-chatgpt" %}</html>`);
    for (const [name, text] of Object.entries({ ...PAGES, ...LESSON_PAGES, ...Object.fromEntries(Object.entries(MISTAKES).map(([n, [t]]) => [n, `---\n---\n${t}`])) })) put(`${name}.html`, text);
    for (const [name, text] of Object.entries(FILES)) put(name, text);
    // Other checks run meanwhile, so waiting must not block them. The command is a fixed string.
    // CI keeps its gems where the repository's .bundle/config says, so Bundler gets the repository's Gemfile.
    const [code, log] = await new Promise((ok) => {
      let out = "";
      const child = spawn("bundle exec jekyll build --safe --quiet", { cwd: dir, shell: true, env: { ...process.env, BUNDLE_GEMFILE: join(root, "Gemfile") } });
      child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d));
      child.on("close", (c) => ok([c, out]));
    });
    assert.equal(code, 0, log);
    return { dir: join(dir, "_site"), close };
  } catch (e) { close(); throw e; }
}

export function refusals({ dir }) {
  const html = (name) => readFileSync(join(dir, `${name}.html`), "utf8");
  assert.ok(html("on-chatgpt").includes("jca-notice") && !html("on-chatgpt").includes("jca-error"));
  for (const [name, [, why]] of Object.entries({ ...CASES, ...MISTAKES })) assert.ok(html(name).includes(why) && !html(name).includes("<figure"), `${name}: ${html(name).slice(0, 200)}`);
  return `${Object.keys({ ...CASES, ...MISTAKES }).length} cases`;
}

/** The notice of every service can be read on every canvas, light and dark, and the check sees one broken on purpose. */
export async function notices({ dir }, chrome) {
  const site = await serve(dir), bad = [], sizes = [];
  try {
    for (const scheme of ["light", "dark"]) {
      const page = await chrome.open(`${site.url}/notices.html`, { ...VIEW, scheme });
      const count = await page.evaluate(`document.querySelectorAll("figure.jca .jca-notice").length`);
      assert.equal(count, SERVICES.length * Object.keys(canvases).length);
      for (let i = 0; i < count; i++) {
        const q = await examine(page, i), note = q.texts.find((t) => t.id === "notice"); assert.ok(note, q.name); sizes.push(note.size);
        bad.push(...q.bad, ...await captioned(page, i, q.canvas));
      }
      for (const [rule, css] of [["text", "font-size: 7px !important"], ["cut", "line-height: 60px !important; font-size: 40px !important"]])
        assert.ok((await examine(page, 0, `.jca-notice > span { ${css} }`)).bad.some(([r]) => r === rule), `the ${rule} check missed ${css}`);
      await page.close();
    }
    assert.deepEqual(bad.map((b) => b.join(" ")), []);
    return `${sizes.length} notices, the smallest ${Math.min(...sizes).toFixed(1)}`;
  } finally { site.close(); }
}

/** Korean labels and notice, typing letter by letter, and text that keeps to its reserved lines. */
export async function korean({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const page = await chrome.open(`${site.url}/korean.html`);
    const r = await page.evaluate(`(async () => {
      const { getPlayer } = await import("/assets/jca/jca.js");
      const f = document.querySelector('figure[data-jca-scene="korean"]'), value = f.querySelector('[data-jca-value="dialog-field"]'), still = value.textContent;
      const p = getPlayer(f), { first, last } = p.ranges.at(-1), typed = [];
      for (let i = first; i <= last; i++) { p.render(i); if (typed.at(-1) !== value.textContent) typed.push(value.textContent); }
      return { still, typed, buttons: [...f.querySelectorAll("button")].map((b) => b.textContent + b.ariaLabel).join(), notice: document.querySelector(".jca-notice").textContent };
    })()`);
    assert.equal(r.still, "블로그 도우미");
    assert.equal(r.typed.at(-1), r.still);
    for (const part of ["ㅂ", "브", "블ㄹ", "블로그 ㄷ"]) assert.ok(r.typed.includes(part), `${part}: ${r.typed}`);
    assert.match(r.buttons, /재생/);
    assert.match(r.notice, /설명용 그림입니다/);
    assert.deepEqual((await measure(page, "korean")).lines, []);
    return `${r.typed.length} steps of typing`;
  } finally { site.close(); }
}
