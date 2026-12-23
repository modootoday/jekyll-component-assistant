// Builds the showcase site in dist/site: docs/ with the kit copied in, as any site installs it (adr:jca/20261223062019).
//   node script/site.mjs [--serve]
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { launch, root, serve } from "./browser.mjs";
import { scenes } from "./canvases.mjs";

const out = join(root, "dist/site"), source = join(out, "source"), web = join(out, "web"), MEDIA = join(root, "dist/media");
export const BASE = "/jekyll-component-assistant/";

/** The day a page last changed, for "Last updated". A page not committed yet has today's. */
const changed = (file) => spawnSync("git", ["log", "-1", "--format=%cI", "--", file], { cwd: root, encoding: "utf8" }).stdout.trim() || new Date().toISOString();

/** The lines of a scene file that make each kind of part, for the pages that show source beside result. The first part of a kind counts. */
export function parts(text) {
  const lines = text.split(/\r?\n/), end = lines.findIndex((l) => l.startsWith("sequences:")), found = {};
  lines.slice(0, end).forEach((line, i) => {
    const indent = line.match(/^ *(?=- )/)?.[0].length;
    if (indent === undefined) return;
    const next = lines.findIndex((l, j) => j > i && l.trim() && l.search(/\S/) <= indent), own = lines.slice(i, next), kind = own.join("\n").match(/\bkind: ([a-z]+)/)?.[1];
    if (kind) found[kind] ??= own.map((l) => l.slice(indent)).join("\n").trimEnd() + "\n";
  });
  return found;
}

const OWN = { talk: "real-service" }; // the guide on services shows this scene of the kit with a service named
const put = (path, text) => { mkdirSync(dirname(join(source, path)), { recursive: true }); writeFileSync(join(source, path), text); };
const kit = (path) => readFileSync(join(root, "_data/jca", path), "utf8");

/** The scenes only the site has: those in docs/_scenes, and one that names a service. */
function ownScenes() {
  for (const f of readdirSync(join(source, "_scenes"))) cpSync(join(source, "_scenes", f), join(source, "_data/jca", f.endsWith(".geometry.yml") ? `geometry/${f.replace(".geometry", "")}` : `scenes/${f}`));
  for (const [from, to] of Object.entries(OWN)) {
    put(`_data/jca/scenes/${to}.yml`, kit(`scenes/${from}.yml`).replace(/^shell:/m, "explains: chatgpt\nas_of: 2026-12-23\nshell:"));
    put(`_data/jca/geometry/${to}.yml`, kit(`geometry/${from}.yml`));
  }
}

/** The films and images found in dist/media, for the pages to link. Their names are those render.mjs and film.mjs give. */
function media() {
  const out = { films: {}, scenes: {} }, found = existsSync(MEDIA) ? readdirSync(MEDIA).sort() : [], capital = (s) => s[0].toUpperCase() + s.slice(1).replaceAll("-", " ");
  for (const file of found) {
    const [, name, canvas, step, ext] = file.match(/^([\w-]+)\.(\w+)(?:\.phone)?\.light(?:\.([\w-]+))?\.(webm|vtt|webp)$/) ?? [];
    if (!ext || (step && canvas !== "wide")) continue; // one set of images is enough
    const path = `/assets/media/${file}`, bytes = statSync(join(MEDIA, file)).size, size = bytes < 1e6 ? `${Math.ceil(bytes / 1e3)} KB` : `${(bytes / 1e6).toFixed(1)} MB`;
    cpSync(join(MEDIA, file), join(source, path));
    if (name === "showcase") (out.films[canvas] ??= {})[{ webm: "film", vtt: "captions", webp: "poster" }[ext]] = path;
    else (out.scenes[name] ??= []).push({ path, size, name: `${capital(canvas)} ${step ? `image: ${capital(step)}` : ext === "webm" ? `film${canvas === "vertical" ? ", captions drawn in" : ""}` : "captions"}`, type: { webm: "WebM", vtt: "WebVTT", webp: "WebP" }[ext] });
  }
  // Films first, then captions, then the images as the steps come; wide before vertical
  const order = ["WebM", "WebVTT", "WebP"];
  for (const [scene, list] of Object.entries(out.scenes)) {
    const text = kit(`scenes/${scene}.yml`), at = ({ path }) => text.indexOf(`name: ${path.split(".").at(-2)}\n`);
    list.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || at(a) - at(b) || b.name.localeCompare(a.name));
  }
  put("_data/media.json", JSON.stringify(out));
}

// Jekyll would run the Liquid that a page shows as code. The pages stay as they read on GitHub; only the build sees this.
const shown = (text) => text.replace(/^```(\w+)\n([\s\S]*?)\n```$/gm, (all, lang, code) => (/\{[{%]/.test(code) ? `\`\`\`${lang}\n{% raw %}${code}{% endraw %}\n\`\`\`` : all));

/** Adds what a page takes from elsewhere: its date, a share image, the releases, and its Markdown twin. Returns the pages as they read, to compare the twins with. */
function pages() {
  const plain = [];
  for (const f of readdirSync(source, { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".md"))) {
    let text = readFileSync(join(source, f), "utf8"), head = `last_modified_at: ${changed(`docs/${f}`)}\n`;
    const scene = f.match(/^scenes\/(?!index)([\w-]+)\.md$/)?.[1];
    if (scene) head += `image: {path: /assets/share/${scene}.webp, width: 1200, height: 630, alt: ${text.match(/^description: (.*)$/m)[1]}}\n`;
    if (f === "reference/changelog.md") text += readFileSync(join(root, "CHANGELOG.md"), "utf8").replace(/^[\s\S]*?(?=\n## \[)/, "").replace(/^## \[(.+?)\] - (.+)$/gm, "## $1 – $2").replace(/ \(adr:jca\/\d+\)/g, "").replace(/^\[.+\]: .*$/gm, "");
    text = text.replaceAll("\r\n", "\n").replace(/^---\n/, `---\n${head}`);
    plain.push([f, text]);
    put(f, shown(text));
    if (f !== "404.md") put(`${f}.txt`, `---\nlayout: twin\ntwin_of: ${f.split("/").at(-1)}\npermalink: /${f.endsWith("index.md") ? f : f.replace(/\.md$/, "/index.md")}\n---\n`);
  }
  for (const l of ["llms", "llms-full"]) put(`${l}.txt`, `---\nlayout: ${l}\npermalink: /${l}.txt\n---\n`);
  return plain;
}

export function buildSite() {
  rmSync(out, { recursive: true, force: true });
  cpSync(join(root, "docs"), source, { recursive: true });
  for (const dir of ["_data", "_includes", "assets"]) cpSync(join(root, dir, "jca"), join(source, dir, "jca"), { recursive: true });
  ownScenes();
  for (const f of readdirSync(join(source, "_data/jca/scenes"))) {
    const text = readFileSync(join(source, "_data/jca/scenes", f), "utf8");
    put(`_includes/source/${f}`, text);
    for (const [kind, own] of Object.entries(parts(text))) put(`_includes/source/${f.replace(".yml", "")}/${kind}.yml`, own);
  }
  media();
  const plain = pages();
  // The command GitHub Pages runs. jekyll build alone does not load a remote theme. The command is a fixed string.
  const env = { ...process.env, BUNDLE_GEMFILE: join(root, "Gemfile"), PAGES_REPO_NWO: "modootoday/jekyll-component-assistant", JEKYLL_ENV: "production" };
  const r = spawnSync(`bundle exec github-pages build --source . --destination "../web${BASE.slice(0, -1)}"`, { cwd: source, env, shell: true, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`The site build failed\n${r.stdout}${r.stderr}`);
  for (const [f, text] of plain) put(f, text);
  // Which commit is public, for pages.yml
  writeFileSync(join(web, BASE, "commit.txt"), `${spawnSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).stdout.trim()}\n`);
  return `${r.stdout}${r.stderr}`;
}

export const built = join(web, BASE);

/** Serves the built site without a policy header, as GitHub Pages does: the pages carry their own. */
export const serveSite = async (port = 0) => { const s = await serve(web, { csp: null, port }); return { ...s, url: s.url + BASE, dir: built }; };

/** The picture of each scene that a shared link shows: its still on the card canvas, 1200 × 630. */
export async function shareImages() {
  const site = await serveSite(), chrome = await launch(), dir = join(web, BASE, "assets/share");
  mkdirSync(dir, { recursive: true });
  try {
    await Promise.all(scenes.map(async (scene) => {
      const page = await chrome.open(`${site.url}scenes/${scene}/`, { width: 700, height: 700, scale: 3, scheme: "light" });
      await page.evaluate(`(async () => {
        const f = document.querySelector("figure.jca"), s = new CSSStyleSheet(), { getPlayer } = await import("${BASE}assets/jca/jca.js"), p = getPlayer(f);
        document.querySelector("[name=canvas][value=card]").click(); await document.fonts.ready;
        s.replaceSync("body * { visibility: hidden } .jca-frame, .jca-frame * { visibility: visible } .jca-frame { position: fixed !important; z-index: 9999; inset: 0 auto auto 0; width: 400px; border: 0; border-radius: 0 }");
        document.adoptedStyleSheets.push(s); p.render(p.stillFrame);
      })()`);
      writeFileSync(join(dir, `${scene}.webp`), await page.shot({ x: 0, y: 0, width: 400, height: 210 }, false, { format: "webp", quality: 90 }));
      await page.close();
    }));
  } finally { await chrome.close(); site.close(); }
}

if (process.argv[1] === import.meta.filename) {
  buildSite();
  await shareImages();
  console.log(`dist/site/web${BASE}`);
  if (process.argv.includes("--serve")) console.log(`${(await serveSite(4000)).url} (Ctrl+C stops it)`);
}
