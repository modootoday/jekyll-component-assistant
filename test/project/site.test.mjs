// The showcase site's source (adr:jca/20261223062019): one theme release, plain Markdown pages, menus and scenes that exist.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parts } from "../../script/site.mjs";
import { exists, files, read } from "./files.mjs";

// Scenes only the site has: a small one that a guide builds, and one of the kit's that script/site.mjs gives a service.
const own = files.map((f) => f.match(/^docs\/_scenes\/([\w-]+)\.yml$/)?.[1]).filter(Boolean).concat("real-service");
const pages = files.filter((f) => /^docs\/.*\.md$/.test(f));

test("the site and CI name the same release of the theme", () => {
  const [, tag] = read("docs/_config.yml").match(/^remote_theme: modootoday\/jekyll-theme-modootoday@(v\d+\.\d+\.\d+)$/m) ?? [];
  assert.ok(tag, "remote_theme is a release, never a branch");
  assert.equal(read(".github/workflows/site.yml").match(/^ +THEME: (.+)$/m)[1], tag);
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
  assert.deepEqual(scenes.filter((s) => !own.includes(s) && !exists(`_data/jca/scenes/${s}.yml`)), []);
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

test("the guide builds the scene it shows at the end, and only its own page names a service", () => {
  const scene = read("docs/_scenes/first-scene.yml"), guide = read("docs/guides/scenes.md");
  const lines = [...guide.matchAll(/```yaml\n([\s\S]*?)\n```/g)].flatMap((m) => m[1].split("\n")).map((l) => l.replace(/ +# in the step .*$/, ""));
  assert.deepEqual(scene.split("\n").filter((l) => l && !lines.includes(l)), [], "lines the guide leaves out");
  assert.deepEqual(lines.filter((l) => l && !scene.split("\n").includes(l)), [], "lines the scene does not have");
  assert.ok(exists("docs/_scenes/first-scene.geometry.yml"));
  assert.deepEqual(pages.filter((f) => read(f).includes("scene: real-service")), ["docs/guides/services.md"]);
});

test("the guide on lessons shows the layout and the styles the site uses, and the text and pictures of its own result", () => {
  const guide = read("docs/guides/lessons.md"), code = (lang) => guide.match(new RegExp(`^\`\`\`${lang}\n([\\s\\S]*?)\n\`\`\`$`, "m"))[1];
  assert.equal(code("liquid"), read("docs/_layouts/lesson.html").trimEnd());
  assert.ok(read("docs/assets/site/site.css").includes(`\n${code("css")}\n`));
  assert.ok(guide.split("## See the result")[1].startsWith(`\n\n${code("markdown")}\n\n## `));
  assert.ok(guide.split("\n---\n")[0].includes(`\n${code("yaml")}\n`));
});

test("the reference covers every action and key of the parts, and films are not committed", () => {
  const data = read("docs/reference/data.md"), kinds = [...read("_data/jca/kinds.yml").matchAll(/^(\w+): \[/gm)].map((m) => m[1]).filter((k) => !["side", "right", "pointer", "agent"].includes(k));
  const actions = new Set(files.filter((f) => f.startsWith("_data/jca/scenes/")).flatMap((f) => [...read(f).matchAll(/action: (\w+)/g)].map((m) => m[1])));
  assert.deepEqual([...kinds, ...actions].filter((k) => !data.includes(`| \`${k}\``) && !data.includes(`, \`${k}\` |`)), []);
  assert.deepEqual(files.filter((f) => /\.(mp4|mov|webm|vtt|png|webp)$/.test(f)), []);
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
