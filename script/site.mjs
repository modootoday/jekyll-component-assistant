// Builds the showcase site in dist/site: docs/ with the kit copied in, as any site installs it (adr:jca/20261223062019).
//   node script/site.mjs [--serve]
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root, serve } from "./browser.mjs";

const out = join(root, "dist/site"), source = join(out, "source"), web = join(out, "web");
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

export function buildSite() {
  rmSync(out, { recursive: true, force: true });
  cpSync(join(root, "docs"), source, { recursive: true });
  for (const dir of ["_data", "_includes", "assets"]) cpSync(join(root, dir, "jca"), join(source, dir, "jca"), { recursive: true });
  for (const f of readdirSync(join(root, "_data/jca/scenes"))) {
    const text = readFileSync(join(root, "_data/jca/scenes", f), "utf8"), to = join(source, "_includes/source"), dir = join(to, f.replace(".yml", ""));
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(to, f), text);
    for (const [kind, own] of Object.entries(parts(text))) writeFileSync(join(dir, `${kind}.yml`), own);
  }
  for (const f of readdirSync(source, { recursive: true }).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".md"))) {
    const text = readFileSync(join(source, f), "utf8");
    writeFileSync(join(source, f), text.replace(/^---\r?\n/, `---\nlast_modified_at: ${changed(`docs/${f}`)}\n`));
  }
  // The command GitHub Pages runs. jekyll build alone does not load a remote theme. The command is a fixed string.
  const env = { ...process.env, BUNDLE_GEMFILE: join(root, "Gemfile"), PAGES_REPO_NWO: "modootoday/jekyll-component-assistant", JEKYLL_ENV: "production" };
  const r = spawnSync(`bundle exec github-pages build --source . --destination "../web${BASE.slice(0, -1)}"`, { cwd: source, env, shell: true, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`The site build failed\n${r.stdout}${r.stderr}`);
  return `${r.stdout}${r.stderr}`;
}

/** Serves the built site without a policy header, as GitHub Pages does: the pages carry their own. */
export const serveSite = async (port = 0) => { const s = await serve(web, { csp: null, port }); return { ...s, url: s.url + BASE, dir: join(web, BASE) }; };

if (process.argv[1] === import.meta.filename) {
  buildSite();
  console.log(`dist/site/web${BASE}`);
  if (process.argv.includes("--serve")) console.log(`${(await serveSite(4000)).url} (Ctrl+C stops it)`);
}
