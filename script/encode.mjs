// 프레임(PNG)을 동영상으로 묶고 자막 파일을 쓴다. render.mjs와 film.mjs가 함께 쓴다.
import { spawn } from "node:child_process";
import { once } from "node:events";

/** 내보낼 크기의 이름과 캔버스 단위 하나에 들어갈 픽셀 수. 1080은 짧은 변이 1080px이다(card는 630px). */
export const SIZES = { 720: 2, 1080: 3, "4k": 6, "8k": 12 };

export async function ffmpeg(args, feed) {
  const run = spawn(process.env.FFMPEG ?? "ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => { run.on("error", no); run.on("exit", (c) => (c ? no(new Error(`ffmpeg 종료 코드 ${c}`)) : ok())); });
  done.catch(() => {});
  run.stdin.on("error", () => {});
  await feed?.(async (png) => { if (!run.stdin.write(png)) await Promise.race([once(run.stdin, "drain"), done]); });
  run.stdin.end();
  await done;
}

const BT709 = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
/** total개의 프레임을 base.mp4로 묶는다. master면 색을 줄이지 않은 base.mov도 쓴다. */
export const encode = (base, { fps, total, frame, master }) => ffmpeg(["-f", "image2pipe", "-c:v", "png", "-framerate", String(fps), "-i", "-",
  "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "16", ...BT709, "-movflags", "+faststart", `${base}.mp4`,
  ...(master ? ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv444p10le", "-c:v", "prores_ks", "-profile:v", "4444", ...BT709, `${base}.mov`] : [])],
async (write) => { for (let f = 0; f < total; f++) await write(await frame(f)); });

const time = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
/** WebVTT 자막. cues는 [시작 초, 끝 초, 글]의 목록이다. */
export const vtt = (cues) => `WEBVTT\n\n${cues.map(([from, to, text]) => `${time(from)} --> ${time(to)}\n${text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}\n`).join("\n")}`;
export const cuesOf = (ranges, fps, start = 0) => ranges.map((r) => [start + r.first / fps, start + (r.last + 1) / fps, r.label]);
