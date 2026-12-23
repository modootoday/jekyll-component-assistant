// Writes Lucide icons of a pinned version to _data/jca/icons.yml (adr:jca/20261223002119).
//   node script/icons.mjs            fetches the icons in use again
//   node script/icons.mjs check x    adds icons
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./browser.mjs";

const VERSION = "1.95.0";
const file = join(root, "_data/jca/icons.yml");
const known = existsSync(file) ? [...readFileSync(file, "utf8").matchAll(/^([a-z0-9-]+):/gm)].map((m) => m[1]) : [];
const names = [...new Set([...known, ...process.argv.slice(2)])].sort();
const bad = names.filter((n) => !/^[a-z0-9-]+$/.test(n));
if (!names.length || bad.length) { console.error(`check the icon names: ${bad}`); process.exit(1); }

const get = async (path) => {
  const r = await fetch(`https://raw.githubusercontent.com/lucide-icons/lucide/${VERSION}/${path}`);
  if (!r.ok) throw new Error(`${path}: ${r.status}. Look the name up at https://lucide.dev/icons.`);
  return r.text();
};
// Only known shapes and attributes pass. Anything else stops it.
const shapes = (name, svg) => {
  const body = svg.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "").replace(/\s*\n\s*/g, "").replaceAll(" />", "/>");
  if (!/^(<(path|circle|rect|line|polyline|polygon|ellipse)( (d|points|cx|cy|r|x|y|x1|y1|x2|y2|rx|ry|width|height)="[-\w\s.,]*")+\/>)+$/.test(body)) throw new Error(`${name}: unexpected SVG`);
  return body;
};
const [license, ...icons] = await Promise.all([get("LICENSE"), ...names.map(async (n) => `${n}: '${shapes(n, await get(`icons/${n}.svg`))}'`)]);
const notice = license.trim().split("\n").map((l) => `# ${l}`.trimEnd()).join("\n");
writeFileSync(file, `# Written by script/icons.mjs from Lucide ${VERSION} (https://lucide.dev). Do not edit.\n#\n${notice}\n\n${icons.join("\n")}\n`);
console.log(`${names.length} icons: ${names.join(", ")}`);
