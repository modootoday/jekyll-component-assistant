// Exports one scene as a WebM film, a WebP image for each step and a caption file.
//   node script/render.mjs new-project --canvas vertical --shell phone --scheme dark --size 1080 --captions --master --out dist
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { buildSite, launch, root, serve, stage } from "./browser.mjs";
import { canvases, scenes } from "./canvases.mjs";
import { SIZES, cuesOf, encode, vtt, webp } from "./encode.mjs";

const { values: o, positionals } = parseArgs({ allowPositionals: true, options: {
  canvas: { type: "string", default: "wide" }, shell: { type: "string", default: "window" }, scheme: { type: "string", default: "light" },
  size: { type: "string" }, captions: { type: "boolean", default: false }, master: { type: "boolean", default: false }, "no-notice": { type: "boolean", default: false }, out: { type: "string", default: join(root, "dist") } } });
const scene = positionals[0], scale = SIZES[o.size ?? (o.canvas === "wide" ? "4k" : "1080")];
if (!scenes.includes(scene) || !canvases[o.canvas] || !["window", "phone"].includes(o.shell) || !["light", "dark"].includes(o.scheme) || !scale || (o.captions && !canvases[o.canvas].captions)) {
  console.error(`usage: node script/render.mjs <${scenes.join("|")}> [--canvas ${Object.keys(canvases).join("|")}] [--shell window|phone] [--scheme light|dark] [--size ${Object.keys(SIZES).join("|")}] [--captions (not card)] [--master] [--no-notice] [--out dist]`);
  process.exit(1);
}

buildSite();
const site = await serve(join(root, "_site"));
const chrome = await launch();
try {
  const page = await chrome.open(`${site.url}/`, { width: 700, height: 700, scale, scheme: o.scheme });
  const s = await stage(page, scene, o.canvas, o.shell === "phone" ? "phone" : canvases[o.canvas].layout, o.captions, !o["no-notice"]);
  const out = resolve(o.out);
  mkdirSync(out, { recursive: true });
  const first = await s.frame(0), size = [first.readUInt32BE(16), first.readUInt32BE(20)];
  if (size[0] !== s.w * scale || size[1] !== s.h * scale || size.some((n) => n % 2)) throw new Error(`the image is ${size.join("×")}; it must be ${s.w * scale}×${s.h * scale}, in even numbers.`);
  const base = join(out, `${scene}.${o.canvas}${o.shell === "phone" ? ".phone" : ""}.${o.scheme}`);
  await encode(base, { ...s, master: o.master });
  writeFileSync(`${base}.vtt`, vtt(cuesOf(s.ranges, s.fps)));
  for (const r of s.ranges) await webp(`${base}.${r.name}.webp`, await s.frame(r.last));
  console.log(`${base}.webm (${size.join("×")}, ${s.total} frames, ${s.fps} fps)`);
  if (o.master) console.log(`${base}.mov`);
  console.log(`${base}.vtt`);
  for (const r of s.ranges) console.log(`${base}.${r.name}.webp${r.last === s.still ? " (still)" : ""}`);
} finally {
  await chrome.close();
  site.close();
}
