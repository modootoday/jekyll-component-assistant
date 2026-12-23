// 장면을 MP4와 이미지로 뽑는다.
//   node script/render.mjs new-project --canvas vertical --shell phone --scheme dark --scale 3 --out dist
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { buildSite, launch, root, serve, stage } from "./browser.mjs";
import { canvases, scenes } from "./canvases.mjs";

const { values: o, positionals } = parseArgs({ allowPositionals: true, options: {
  canvas: { type: "string", default: "wide" }, shell: { type: "string", default: "window" }, scheme: { type: "string", default: "light" },
  scale: { type: "string", default: "3" }, out: { type: "string", default: join(root, "dist") } } });
const scene = positionals[0];
if (!scenes.includes(scene) || !canvases[o.canvas] || !["window", "phone"].includes(o.shell) || !["light", "dark"].includes(o.scheme) || !["1", "2", "3", "4"].includes(o.scale)) {
  console.error(`사용법: node script/render.mjs <${scenes.join("|")}> [--canvas ${Object.keys(canvases).join("|")}] [--shell window|phone] [--scheme light|dark] [--scale 1-4] [--out dist]`);
  process.exit(1);
}

buildSite();
const site = await serve(join(root, "_site"));
const chrome = await launch();
try {
  const page = await chrome.open(`${site.url}/`, { width: 700, height: 700, scale: +o.scale, scheme: o.scheme });
  const s = await stage(page, scene, o.canvas, o.shell === "phone" ? "phone" : canvases[o.canvas].layout);
  const out = resolve(o.out);
  mkdirSync(out, { recursive: true });
  const first = await s.frame(0), size = [first.readUInt32BE(16), first.readUInt32BE(20)];
  if (size[0] !== s.w * o.scale || size[1] !== s.h * o.scale || size.some((n) => n % 2)) throw new Error(`이미지가 ${size.join("×")}입니다. ${s.w * o.scale}×${s.h * o.scale}이고 짝수여야 합니다.`);
  const base = join(out, `${scene}.${o.canvas}${o.shell === "phone" ? ".phone" : ""}.${o.scheme}`);

  const ffmpeg = spawn(process.env.FFMPEG ?? "ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "png", "-framerate", String(s.fps), "-i", "-",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "16",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", `${base}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => { ffmpeg.on("error", no); ffmpeg.on("exit", (c) => (c ? no(new Error(`ffmpeg 종료 코드 ${c}`)) : ok())); });
  done.catch(() => {});
  ffmpeg.stdin.on("error", () => {});
  for (let f = 0; f < s.total; f++) {
    if (!ffmpeg.stdin.write(await s.frame(f))) await Promise.race([once(ffmpeg.stdin, "drain"), done]);
  }
  ffmpeg.stdin.end();
  await done;
  for (const r of s.ranges) writeFileSync(`${base}.${r.name}.png`, await s.frame(r.last));
  console.log(`${base}.mp4 (${size.join("×")}, ${s.total}프레임, ${s.fps}fps)`);
  for (const r of s.ranges) console.log(`${base}.${r.name}.png${r.last === s.still ? " (대표)" : ""}`);
} finally {
  await chrome.close();
  site.close();
}
