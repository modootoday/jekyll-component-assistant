// Lucide 아이콘을 정한 버전에서 가져와 _data/jca/icons.yml에 쓴다(adr:jca/20261223002119).
//   node script/icons.mjs            이미 있는 아이콘을 다시 가져온다
//   node script/icons.mjs check x    아이콘을 더한다
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./browser.mjs";

const VERSION = "1.95.0";
const file = join(root, "_data/jca/icons.yml");
const known = existsSync(file) ? [...readFileSync(file, "utf8").matchAll(/^([a-z0-9-]+):/gm)].map((m) => m[1]) : [];
const names = [...new Set([...known, ...process.argv.slice(2)])].sort();
const bad = names.filter((n) => !/^[a-z0-9-]+$/.test(n));
if (!names.length || bad.length) { console.error(`아이콘 이름을 확인하세요: ${bad}`); process.exit(1); }

const get = async (path) => {
  const r = await fetch(`https://raw.githubusercontent.com/lucide-icons/lucide/${VERSION}/${path}`);
  if (!r.ok) throw new Error(`${path}: ${r.status}. https://lucide.dev/icons 에서 이름을 확인하세요.`);
  return r.text();
};
// 정해진 도형과 속성만 받는다. 다른 것이 섞이면 멈춘다.
const shapes = (name, svg) => {
  const body = svg.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "").replace(/\s*\n\s*/g, "").replaceAll(" />", "/>");
  if (!/^(<(path|circle|rect|line|polyline|polygon|ellipse)( (d|points|cx|cy|r|x|y|x1|y1|x2|y2|rx|ry|width|height)="[-\w\s.,]*")+\/>)+$/.test(body)) throw new Error(`${name}: 예상하지 못한 SVG`);
  return body;
};
const [license, ...icons] = await Promise.all([get("LICENSE"), ...names.map(async (n) => `${n}: '${shapes(n, await get(`icons/${n}.svg`))}'`)]);
const notice = license.trim().split("\n").map((l) => `# ${l}`.trimEnd()).join("\n");
writeFileSync(file, `# Written by script/icons.mjs from Lucide ${VERSION} (https://lucide.dev). Do not edit.\n#\n${notice}\n\n${icons.join("\n")}\n`);
console.log(`${names.length}개: ${names.join(", ")}`);
