// The showcase site's source (adr:jca/20261223062019): one theme release, plain Markdown pages, menus and scenes that exist.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parts } from "../../script/site.mjs";
import { exists, files, read } from "./files.mjs";

const pages = files.filter((f) => /^docs\/.*\.md$/.test(f));

test("the site and CI name the same release of the theme", () => {
  const [, tag] = read("docs/_config.yml").match(/^remote_theme: modootoday\/jekyll-theme-modootoday@(v\d+\.\d+\.\d+)$/m) ?? [];
  assert.ok(tag, "remote_theme is a release, never a branch");
  assert.equal(read(".github/workflows/ci.yml").match(/^ +THEME: (.+)$/m)[1], tag);
});

test("pages are plain Markdown", () => {
  // Code is shown, not run: fences and code spans hold what a reader copies.
  const prose = (f) => read(f).replace(/^---\n[\s\S]*?\n---\n/, "").replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
  assert.ok(pages.length > 2);
  assert.deepEqual(pages.filter((f) => /<[a-z/!]|\{%|\{\{/i.test(prose(f))), []);
});

test("every menu entry has a page, and every scene a page names exists", () => {
  const nav = files.filter((f) => f.startsWith("docs/_data/nav/")).flatMap((f) => [...read(f).matchAll(/url: (\/[^\s},]*)/g)].map((m) => m[1]));
  assert.ok(nav.length > 1);
  assert.deepEqual(nav.filter((u) => !exists(`docs${u.replace(/\/$/, "")}.md`) && !exists(`docs${u}index.md`)), []);
  const scenes = pages.flatMap((f) => [...read(f).split("\n---\n")[0].matchAll(/\bscene: ([\w-]+)/g)].map((m) => m[1]));
  assert.ok(scenes.length > 2);
  assert.deepEqual(scenes.filter((s) => !exists(`_data/jca/scenes/${s}.yml`)), []);
});

test("every scene has one page, one card and one menu entry, all with the scene's own title", () => {
  const scenes = files.map((f) => f.match(/^_data\/jca\/scenes\/(.+)\.yml$/)?.[1]).filter(Boolean), value = (text, key) => text.match(new RegExp(`^${key}: "?(.*?)"?$`, "m"))[1];
  const groups = [...read("docs/_data/groups.yml").matchAll(/^\w+: \[(.*)\]$/gm)].flatMap((m) => m[1].split(", ")), menu = read("docs/_data/nav/main.yml");
  assert.deepEqual(groups.toSorted(), scenes.toSorted());
  assert.deepEqual(files.filter((f) => /^docs\/scenes\/(?!index)/.test(f)).toSorted(), scenes.map((s) => `docs/scenes/${s}.md`).toSorted());
  const order = [...menu.matchAll(/title: ([^,\n]+), url: \/scenes\/([\w-]+)\//g)];
  assert.deepEqual(order.map((m) => m[2]), groups);
  for (const [, title, s] of order) {
    const scene = read(`_data/jca/scenes/${s}.yml`), page = read(`docs/scenes/${s}.md`);
    assert.deepEqual([title, value(page, "title"), page.match(/^# (.*)$/m)[1]], Array(3).fill(value(scene, "title")), s);
    assert.equal(value(page, "description"), `${value(scene, "description")}.`, s);
    assert.ok(page.includes(`visual: studio, scene: ${s},`) && page.includes(`visual: source, scene: ${s}}`), s);
  }
});

test("the components page shows every kind of part a scene writes", () => {
  const built = ["side", "right", "pointer", "agent"], kinds = [...read("_data/jca/kinds.yml").matchAll(/^(\w+): \[/gm)].map((m) => m[1]).filter((k) => !built.includes(k));
  const shown = [...read("docs/components/index.md").matchAll(/visual: example, part: (\w+), scene: ([\w-]+), still: ([\w-]+)\}/g)];
  assert.deepEqual(shown.map((m) => m[1]).toSorted(), kinds.toSorted());
  for (const [, part, scene, still] of shown) {
    const text = read(`_data/jca/scenes/${scene}.yml`);
    assert.ok(parts(text)[part]?.match(new RegExp(`\\bkind: ${part}\\b`)) && text.includes(`name: ${still}\n`), `${part} in ${scene}`);
  }
});

test("the kit's folders are copied into the site, never committed there", () => {
  assert.deepEqual(files.filter((f) => /^docs\/(_data|_includes|assets)\/jca\//.test(f)), []);
  assert.match(read("_config.yml"), /^exclude: .*\bdocs\b/m);
});
