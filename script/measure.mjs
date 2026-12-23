// 커서와 카메라가 쓸 위치를 재서 _data/jca/geometry/<장면>.yml에 쓴다. 장면이나 부품을 바꾸면 다시 돌린다.
//   node script/measure.mjs [장면 ...]
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite, launch, root, serve } from "./browser.mjs";

const PAD = 24, CURSOR = [-3, -3, 18, 18]; // 상자 둘레의 여백, 끝점에서 잰 커서 그림의 크기(장면 단위)

const LAYOUTS = ["wide", "compact", "phone"];

/** 배치와 단계마다 비출 부품은 마지막 프레임에서, 커서가 갈 자리는 도착하는 프레임에서 잰다. 좌표를 모르는 상태에서도 그릴 수 있게 임시 값을 넣는다. */
export const measure = (page, scene) => page.evaluate(`(async () => {
  const { getPlayer } = await import("/assets/jca/jca.js");
  const p = getPlayer(document.querySelector('figure[data-jca-scene="${scene}"]'));
  if (!p) return null;
  const { sequences } = p.scene, kept = p.scene.geometry, frame = p.frame, { items, camera } = p.screen, was = p.figure.dataset.jcaLayout;
  await document.fonts.ready;
  const blank = new Proxy({}, { get: () => [0, 0] });
  const steps = Object.fromEntries(sequences.map((s) => [s.name, { points: blank }]));
  p.scene.geometry = Object.fromEntries(${JSON.stringify(LAYOUTS)}.map((l) => [l, steps]));
  const out = {}, lines = new Set();
  for (const layout of ${JSON.stringify(LAYOUTS)}) {
    p.figure.dataset.jcaLayout = layout;
    const [width, height] = p.scene.layouts[layout];
    const at = { person: [Math.round(p.scene.cursor[0] * width), Math.round(p.scene.cursor[1] * height)], agent: [width / 2, height / 2] };
    out[layout] = {};
    for (const [i, seq] of sequences.entries()) {
      const box = (id) => {
        const c = camera.getBoundingClientRect(), k = width / c.width;
        const r = items.get(id)?.getBoundingClientRect();
        if (!r?.width) throw new Error(layout + " " + seq.name + ": 부품 " + id + "가 보이지 않습니다");
        return [(r.left - c.left) * k, (r.top - c.top) * k, (r.right - c.left) * k, (r.bottom - c.top) * k];
      };
      // 커서는 도착하는 순간의 자리로 간다. 누른 뒤에 부품이 생겨 화면이 밀려도 누를 때는 맞는다
      const step = (out[layout][seq.name] = { parts: {}, hits: {}, points: {} });
      for (const a of seq.actions ?? []) if (a.action === "move") {
        p.render(p.ranges[i].first + a.fromFrame + a.durationInFrames);
        const b = (step.hits[a.target] = box(a.target)), [fx, fy] = a.at ?? [0.5, 0.5];
        at[a.by ?? "person"] = step.points[a.target] = [Math.round(b[0] + (b[2] - b[0]) * fx), Math.round(b[1] + (b[3] - b[1]) * fy)];
      }
      p.render(p.ranges[i].last);
      // 잡아 둔 줄 수보다 글이 길면 알린다
      for (const el of camera.querySelectorAll("[data-jca-lines]")) {
        const r = document.createRange(), css = getComputedStyle(el); r.selectNodeContents(el);
        const need = r.getBoundingClientRect().height, line = parseFloat(css.lineHeight) * (el.getBoundingClientRect().height / (el.offsetHeight || 1));
        const n = Math.max(1, Math.round(need / line)), have = +css.getPropertyValue(layout === "wide" ? "--wl" : "--cl");
        if (need && n > have) lines.add(layout + ": “" + el.textContent.trim().slice(0, 20) + "” " + n + "줄이 필요한데 lines는 " + have);
      }
      // 코드와 출력은 줄을 바꾸지 않으므로 넘치면 알린다
      for (const el of camera.querySelectorAll(".jca-src, .jca-command .jca-item > span")) if (el.scrollWidth > el.clientWidth + 1) lines.add(layout + ": “" + el.textContent.trim() + "” 줄이 너무 김");
      const spot = seq.actions?.find((a) => a.spot);
      if (spot) { const b = box(spot.target); step.spot = [Math.floor(b[0]) - 2, Math.floor(b[1]) - 2, Math.ceil(b[2] - b[0]) + 4, Math.ceil(b[3] - b[1]) + 4]; }
      if (!seq.focus) continue;
      const boxes = seq.focus.map((id) => (step.parts[id] = box(id)));
      if (!items.get("pointer").hasAttribute("data-jca-away")) boxes.push(${JSON.stringify(CURSOR)}.map((d, j) => at.person[j % 2] + d));
      if (!items.get("agent").hasAttribute("data-jca-away")) {
        // 이름표까지 들어오게 한다
        const k = width / camera.getBoundingClientRect().width, o = items.get("agent").getBoundingClientRect(), t = items.get("agent").querySelector(".jca-tag").getBoundingClientRect();
        boxes.push([at.agent[0] - 3, at.agent[1] - 3, at.agent[0] + (t.right - o.left) * k, at.agent[1] + (t.bottom - o.top) * k]);
      }
      const min = (j) => Math.max(0, Math.floor(Math.min(...boxes.map((b) => b[j])) - ${PAD}));
      const max = (j, size) => Math.min(size, Math.ceil(Math.max(...boxes.map((b) => b[j])) + ${PAD}));
      const [x, y] = [min(0), min(1)];
      step.focus = [x, y, max(2, width) - x, max(3, height) - y];
    }
  }
  p.scene.geometry = kept;
  p.figure.dataset.jcaLayout = was;
  if (kept) p.render(frame);
  return { layouts: out, lines: [...lines] };
})()`);

const flow = (o) => `{${Object.entries(o).map(([k, v]) => `${k}: [${v.join(", ")}]`).join(", ")}}`;
const yaml = (layouts) => Object.entries(layouts).map(([layout, steps]) => `${layout}:\n${Object.entries(steps).map(([name, s]) => `  ${name}:\n${s.focus ? `    focus: [${s.focus.join(", ")}]\n` : ""}${s.spot ? `    spot: [${s.spot.join(", ")}]\n` : ""}    points: ${flow(s.points)}\n`).join("")}`).join("");

if (process.argv[1] === import.meta.filename) {
  const scenes = process.argv.slice(2);
  if (!scenes.length) scenes.push(...readdirSync(join(root, "_data/jca/scenes")).map((f) => f.replace(/\.yml$/, "")));
  buildSite();
  const site = await serve(join(root, "_site")), chrome = await launch();
  try {
    const page = await chrome.open(`${site.url}/`);
    mkdirSync(join(root, "_data/jca/geometry"), { recursive: true });
    for (const scene of scenes) {
      const found = await measure(page, scene);
      if (!found) throw new Error(`데모 첫 화면에 장면 ${scene}이 없습니다.`);
      writeFileSync(join(root, `_data/jca/geometry/${scene}.yml`), `# Written by script/measure.mjs. Do not edit.\n${yaml(found.layouts)}`);
      for (const l of found.lines) console.warn(`${scene} ${l}`);
      console.log(`_data/jca/geometry/${scene}.yml`);
    }
  } finally {
    await chrome.close();
    site.close();
  }
}
