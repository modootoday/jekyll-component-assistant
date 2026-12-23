// Builds a small site apart from the demo, for scenes the kit must refuse and for a scene in Korean (adr:jca/20261223074716).
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { root, serve } from "../script/browser.mjs";
import { measure } from "../script/measure.mjs";

const scene = (name) => readFileSync(join(root, `_data/jca/scenes/${name}.yml`), "utf8");
const edit = (text, from, to) => { assert.ok(text.match(from), `the scene has no ${from}`); return text.replace(from, () => to); };
const talk = scene("talk");
const CASES = {
  unknown: [edit(talk, /^explains: \w+/m, "explains: nobody"), "is not in services.yml"],
  undated: [edit(talk, /^as_of:.*$/m, ""), "needs as_of"],
  promote: [edit(talk, /^explains:/m, "purpose: promote\nexplains:"), "A scene that promotes"],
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
    put("_data/jca/scenes/korean.yml", KOREAN);
    cpSync(join(root, "_data/jca/geometry/new-project.yml"), join(dir, "_data/jca/geometry/korean.yml"));
    for (const name of ["talk", ...Object.keys(CASES)]) put(`${name}.html`, `---\n---\n{% include jca/scene.html scene="${name}" %}`);
    put("korean.html", `---\nlang: ko\n---\n<!doctype html><html lang="ko"><meta charset="utf-8"><link rel="stylesheet" href="/assets/jca/jca.css"><script type="module" src="/assets/jca/jca.js"></script>
{% include jca/scene.html scene="korean" %}{% include jca/scene.html scene="talk" %}</html>`);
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
  assert.ok(html("talk").includes("jca-notice") && !html("talk").includes("jca-error"));
  for (const [name, [, why]] of Object.entries(CASES)) assert.ok(html(name).includes(why) && !html(name).includes("<figure"), `${name}: ${html(name).slice(0, 200)}`);
  return `${Object.keys(CASES).length} cases`;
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
