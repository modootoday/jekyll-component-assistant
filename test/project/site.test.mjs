// The showcase site's source (adr:jca/20261223062019): one theme release, plain Markdown pages, menus and scenes that exist.
import assert from "node:assert/strict";
import { test } from "node:test";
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

test("the kit's folders are copied into the site, never committed there", () => {
  assert.deepEqual(files.filter((f) => /^docs\/(_data|_includes|assets)\/jca\//.test(f)), []);
  assert.match(read("_config.yml"), /^exclude: .*\bdocs\b/m);
});
