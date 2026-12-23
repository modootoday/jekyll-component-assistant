// 커서와 카메라가 쓸 위치를 재서 _data/jca/geometry/<장면>.yml에 쓴다. 장면이나 부품을 바꾸면 다시 돌린다.
//   node script/measure.mjs [장면 ...]
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite, launch, root, serve } from "./browser.mjs";

const PAD = 16, CURSOR = [-3, -3, 18, 18]; // 상자 둘레의 여백, 끝점에서 잰 커서 그림의 크기(장면 단위)

/** 단계마다 마지막 프레임에서 부품의 상자를 잰다. 좌표를 모르는 상태에서도 그릴 수 있게 임시 값을 넣는다. */
export const measure = (page, scene) => page.evaluate(`(async () => {
  const { getPlayer } = await import("/assets/jca/jca.js");
  const p = getPlayer(document.querySelector('figure[data-jca-scene="${scene}"]'));
  if (!p) return null;
  const { width, height, sequences, cursor } = p.scene, kept = p.scene.geometry, frame = p.frame;
  await document.fonts.ready;
  const blank = new Proxy({}, { get: () => [0, 0] });
  p.scene.geometry = { wide: Object.fromEntries(sequences.map((s) => [s.name, { points: blank }])) };
  let at = [cursor.x, cursor.y];
  const out = {};
  for (const [i, seq] of sequences.entries()) {
    p.render(p.ranges[i].last);
    const c = p.camera.getBoundingClientRect(), k = width / c.width;
    const box = (id) => {
      const r = p.items.get(id)?.getBoundingClientRect();
      if (!r?.width) throw new Error(seq.name + ": 부품 " + id + "가 보이지 않습니다");
      return [(r.left - c.left) * k, (r.top - c.top) * k, (r.right - c.left) * k, (r.bottom - c.top) * k];
    };
    const step = (out[seq.name] = { parts: {}, points: {} });
    for (const a of seq.actions ?? []) if (a.action === "move") {
      const b = (step.parts[a.target] = box(a.target)), [fx, fy] = a.at ?? [0.5, 0.5];
      at = step.points[a.target] = [Math.round(b[0] + (b[2] - b[0]) * fx), Math.round(b[1] + (b[3] - b[1]) * fy)];
    }
    if (!seq.focus) continue;
    const boxes = [...seq.focus.map((id) => (step.parts[id] = box(id))), ${JSON.stringify(CURSOR)}.map((d, j) => at[j % 2] + d)];
    const min = (j) => Math.max(0, Math.floor(Math.min(...boxes.map((b) => b[j])) - ${PAD}));
    const max = (j, size) => Math.min(size, Math.ceil(Math.max(...boxes.map((b) => b[j])) + ${PAD}));
    const [x, y] = [min(0), min(1)];
    step.focus = [x, y, max(2, width) - x, max(3, height) - y];
  }
  p.scene.geometry = kept;
  if (kept) p.render(frame);
  return out;
})()`);

const flow = (o) => `{${Object.entries(o).map(([k, v]) => `${k}: [${v.join(", ")}]`).join(", ")}}`;
const yaml = (steps) => Object.entries(steps).map(([name, s]) => `  ${name}:\n${s.focus ? `    focus: [${s.focus.join(", ")}]\n` : ""}    points: ${flow(s.points)}\n`).join("");

if (process.argv[1] === import.meta.filename) {
  const scenes = process.argv.slice(2);
  if (!scenes.length) scenes.push(...readdirSync(join(root, "_data/jca/scenes")).map((f) => f.replace(/\.yml$/, "")));
  buildSite();
  const site = await serve(join(root, "_site")), chrome = await launch();
  try {
    const page = await chrome.open(`${site.url}/`);
    mkdirSync(join(root, "_data/jca/geometry"), { recursive: true });
    for (const scene of scenes) {
      const steps = await measure(page, scene);
      if (!steps) throw new Error(`데모 첫 화면에 장면 ${scene}이 없습니다.`);
      writeFileSync(join(root, `_data/jca/geometry/${scene}.yml`), `# Written by script/measure.mjs. Do not edit.\nwide:\n${yaml(steps)}`);
      console.log(`_data/jca/geometry/${scene}.yml`);
    }
  } finally {
    await chrome.close();
    site.close();
  }
}
