// Measures where the cursor and the camera go, into _data/jca/geometry/<scene>.yml. Run it again after changing a scene or a part.
//   node script/measure.mjs [scene ...]
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSite, launch, root, serve } from "./browser.mjs";

const PAD = 24, CURSOR = [-3, -3, 18, 18]; // the margin around the box; the cursor drawing measured from its tip (scene units)

const LAYOUTS = ["wide", "compact", "phone"];

/** For each layout and step: the parts to show at the last frame, and the cursor's target at the frame it arrives. Placeholder positions let it draw before any are known. */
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
        if (!r?.width) throw new Error(layout + " " + seq.name + ": part " + id + " is not visible");
        return [(r.left - c.left) * k, (r.top - c.top) * k, (r.right - c.left) * k, (r.bottom - c.top) * k];
      };
      // The cursor goes to where the target is on arrival. If a press adds parts and moves the screen, the press itself still hits
      const step = (out[layout][seq.name] = { parts: {}, hits: {}, points: {} });
      for (const a of seq.actions ?? []) if (a.action === "move") {
        p.render(p.ranges[i].first + a.fromFrame + a.durationInFrames);
        const b = (step.hits[a.target] = box(a.target)), [fx, fy] = a.at ?? [0.5, 0.5];
        at[a.by ?? "person"] = step.points[a.target] = [Math.round(b[0] + (b[2] - b[0]) * fx), Math.round(b[1] + (b[3] - b[1]) * fy)];
      }
      p.render(p.ranges[i].last);
      // Report text longer than the lines reserved for it
      for (const el of camera.querySelectorAll("[data-jca-lines]")) {
        const r = document.createRange(), css = getComputedStyle(el); r.selectNodeContents(el);
        const need = r.getBoundingClientRect().height, line = parseFloat(css.lineHeight) * (el.getBoundingClientRect().height / (el.offsetHeight || 1));
        const n = Math.max(1, Math.round(need / line)), have = +css.getPropertyValue(layout === "wide" ? "--wl" : "--cl");
        if (need && n > have) lines.add(layout + ": “" + el.textContent.trim().slice(0, 20) + "” needs " + n + " lines, but lines is " + have);
      }
      // Code and output do not wrap, so report what overflows
      for (const el of camera.querySelectorAll(".jca-src, .jca-command .jca-item > span")) if (el.scrollWidth > el.clientWidth + 1) lines.add(layout + ": “" + el.textContent.trim() + "” is too long for one line");
      const spot = seq.actions?.find((a) => a.spot);
      if (spot) { const b = box(spot.target); step.spot = [Math.floor(b[0]) - 2, Math.floor(b[1]) - 2, Math.ceil(b[2] - b[0]) + 4, Math.ceil(b[3] - b[1]) + 4]; }
      if (!seq.focus) continue;
      const boxes = seq.focus.map((id) => (step.parts[id] = box(id)));
      if (!items.get("pointer").hasAttribute("data-jca-away")) boxes.push(${JSON.stringify(CURSOR)}.map((d, j) => at.person[j % 2] + d));
      if (!items.get("agent").hasAttribute("data-jca-away")) {
        // Include the name tag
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
      if (!found) throw new Error(`The demo's first page has no scene ${scene}.`);
      writeFileSync(join(root, `_data/jca/geometry/${scene}.yml`), `# Written by script/measure.mjs. Do not edit.\n${yaml(found.layouts)}`);
      for (const l of found.lines) console.warn(`${scene} ${l}`);
      console.log(`_data/jca/geometry/${scene}.yml`);
    }
  } finally {
    await chrome.close();
    site.close();
  }
}
