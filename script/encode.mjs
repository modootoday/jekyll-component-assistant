// Joins frames (PNG) into a video and writes the caption file. Shared by render.mjs and film.mjs.
import { spawn } from "node:child_process";
import { once } from "node:events";

/** The names of the export sizes and the pixels in one canvas unit. 1080 makes the short side 1080px (630px for card). */
export const SIZES = { 720: 2, 1080: 3, "4k": 6, "8k": 12 };

export async function ffmpeg(args, feed) {
  const run = spawn(process.env.FFMPEG ?? "ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => { run.on("error", no); run.on("exit", (c) => (c ? no(new Error(`ffmpeg ended with code ${c}`)) : ok())); });
  done.catch(() => {});
  run.stdin.on("error", () => {});
  await feed?.(async (png) => { if (!run.stdin.write(png)) await Promise.race([once(run.stdin, "drain"), done]); });
  run.stdin.end();
  await done;
}

const BT709 = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
/** Joins total frames into base.mp4. With master it also writes base.mov, without reduced colour. */
export const encode = (base, { fps, total, frame, master }) => ffmpeg(["-f", "image2pipe", "-c:v", "png", "-framerate", String(fps), "-i", "-",
  "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "16", ...BT709, "-movflags", "+faststart", `${base}.mp4`,
  ...(master ? ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv444p10le", "-c:v", "prores_ks", "-profile:v", "4444", ...BT709, `${base}.mov`] : [])],
async (write) => { for (let f = 0; f < total; f++) await write(await frame(f)); });

const time = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
/** WebVTT captions. cues is a list of [start second, end second, text]. */
export const vtt = (cues) => `WEBVTT\n\n${cues.map(([from, to, text]) => `${time(from)} --> ${time(to)}\n${text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}\n`).join("\n")}`;
export const cuesOf = (ranges, fps, start = 0) => ranges.map((r) => [start + r.first / fps, start + (r.last + 1) / fps, r.label]);
