// Showcase quality (adr:jca/20261223001008): measures size, focus, text, cover, cut and contrast on every still.
import { cameraFrames, ranges, stateAt } from "../assets/jca/state.js";
import { canvases } from "../script/canvases.mjs";
import { contrast, contrastIn, readPng } from "./png.mjs";

const SCALE = 3; // the default scale of an export
const FILL = 0.25, TEXT = 4.5, SHAPE = 3, SLACK = 0.5;

/** Pins one still in its real size and measures the text, icons and borders of the parts its step uses, in canvas units. */
const inspect = (i, css, captions = false) => `(() => {
  const f = document.querySelectorAll("figure.jca")[${i}], had = f.hasAttribute("data-jca-caption");
  if (${captions}) f.setAttribute("data-jca-caption", "");
  const frame = f.querySelector(".jca-frame"), cam = f.querySelector(".jca-camera");
  window.__quality ??= document.adoptedStyleSheets[document.adoptedStyleSheets.push(new CSSStyleSheet()) - 1];
  const n = (k) => +getComputedStyle(cam).getPropertyValue("--" + k);
  // The cursor is hidden once measured. A black cursor would lend its contrast to faint text.
  const sheet = (more) => __quality.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; z-index: 9999; inset: 0 auto auto 0; width: " + n("cw") + "px; border: 0; border-radius: 0 } " + ${JSON.stringify(css)} + more);
  document.querySelectorAll(".pin").forEach((e) => e.classList.remove("pin"));
  frame.classList.add("pin");
  sheet("");
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const scene = JSON.parse(f.querySelector("[data-jca-data]").textContent), at = scene.sequences.findIndex((s) => s.name === f.dataset.jcaStill), seq = scene.sequences[at];
  const own = (by) => scene.sequences.slice(0, at + 1).flatMap((s) => s.actions ?? []).filter((a) => a.action === "move" && (a.by ?? "person") === by).at(-1)?.target;
  // Under a spotlight, only the text inside it counts as the step's
  const spot = seq.actions?.find((a) => a.spot);
  const ids = new Set(spot ? [spot.target] : [...(seq.focus ?? []), ...(seq.actions ?? []).filter((a) => a.action !== "set" && a.action !== "progress").map((a) => a.target)]);
  // Hidden buttons and rows folded to nothing keep their place but are not visible
  const seen = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 0;
  // Faint lines that only group (--jca-line) are not measured
  const probe = f.appendChild(document.createElement("i")); probe.className = "probe";
  __quality.insertRule(".jca > .probe { color: var(--jca-line) }"); const hairline = getComputedStyle(probe).color; probe.remove();
  const c = box(cam), k = (c[2] - c[0]) / n("w"), texts = [], shapes = [], lines = [];
  for (const id of ids) {
    const part = f.querySelector('[data-jca-id="' + id + '"]');
    for (let t, w = document.createTreeWalker(part, NodeFilter.SHOW_TEXT); (t = w.nextNode()); ) {
      const r = document.createRange(); r.selectNodeContents(t);
      if (t.data.trim() && seen(t.parentElement)) texts.push({ id, text: t.data.trim(), size: parseFloat(getComputedStyle(t.parentElement).fontSize) * k, boxes: [...r.getClientRects()].map((q) => [q.left, q.top, q.right, q.bottom]), own: t.parentElement.matches("[data-jca-value]") ? [] : ["person", "agent"].filter((by) => own(by) === id) });
    }
    part.querySelectorAll("svg").forEach((e) => { if (seen(e)) shapes.push({ id, box: box(e) }); });
    // Border: on the line at the middle of the left side, just outside it, just inside it
    const s = getComputedStyle(part), b = box(part), y = (b[1] + b[3]) / 2, edge = parseFloat(s.borderLeftWidth) * k, ring = part.hasAttribute("data-jca-mark") ? 2.5 * k : 0;
    if (ring || (edge && s.borderLeftColor !== hairline)) { const x = ring ? b[0] - ring / 2 : b[0] + edge / 2, d = Math.max(ring, edge) + 1; lines.push({ id, on: [x, y], near: [[x - d, y], [x + d, y]] }); }
  }
  const cap = f.querySelector(".jca-caption > span"), band = f.querySelector(".jca-caption");
  if (seen(cap)) { const r = document.createRange(); r.selectNodeContents(cap); texts.push({ id: "caption", text: cap.textContent, size: parseFloat(getComputedStyle(cap).fontSize), boxes: [...r.getClientRects()].map((q) => [q.left, q.top, q.right, q.bottom]), own: [], room: [n("sl"), n("ch") - n("sb") - n("band"), n("cw") - n("sr"), n("ch") - n("sb")] }); }
  const note = f.querySelector(".jca-notice > span");
  if (note && seen(note)) { texts.push({ id: "notice", text: note.textContent, size: parseFloat(getComputedStyle(note).fontSize), boxes: [...note.children].map(box), own: [], room: [n("sl"), n("st"), n("cw") - n("sr"), n("st") + n("note")] }); }
  // On a phone there is no arrow; a dot marks the fingertip
  const arrow = f.querySelector(".jca-cursor path"), dot = box(arrow.closest(".jca-cursor")), r = 11 * k;
  const agent = f.querySelector(".jca-agent"), pointers = [];
  if (!arrow.closest("[data-jca-away]")) pointers.push({ by: "person", box: arrow.getBoundingClientRect().width ? box(arrow) : [dot[0] - r, dot[1] - r, dot[0] + r, dot[1] + r] });
  if (!agent.hasAttribute("data-jca-away")) for (const e of agent.querySelectorAll("path, .jca-tag")) pointers.push({ by: "agent", box: box(e) });
  const [sx, sy, sr, sb] = [n("sl"), n("st") + n("note"), n("cw") - n("sr"), n("ch") - n("sb") - n("band")], fx = c[0] + n("fx") * k, fy = c[1] + n("fy") * k;
  const out = { name: [f.dataset.jcaScene, f.dataset.jcaCanvas, f.dataset.jcaLayout, seq.name].join(" "), canvas: f.dataset.jcaCanvas, shot: { x: 0, y: 0, width: frame.offsetWidth, height: frame.offsetHeight }, view: [0, 0, n("cw"), n("ch")], cam: c, safe: [sx, sy, sr, sb], focus: [fx, fy, fx + n("fw") * k, fy + n("fh") * k], texts, shapes, lines, pointers };
  sheet(" .jca-cursor { display: none }");
  f.toggleAttribute("data-jca-caption", had);
  return out;
})()`;

const inside = (b, o) => b[0] >= o[0] - SLACK && b[1] >= o[1] - SLACK && b[2] <= o[2] + SLACK && b[3] <= o[3] + SLACK;
const meet = (p, q) => p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3];

/** Finds the rules a measurement breaks, as a list of [rule, reason]. Without png only places and sizes are judged. */
function judge(q, png) {
  const bad = [], { size, text } = canvases[q.canvas], [w, h] = [2, 3].map((j) => (q.focus[j] - q.focus[j - 2]) / (q.safe[j] - q.safe[j - 2]));
  const add = (rule, why) => bad.push([rule, `${q.name}: ${why}`]);
  if (png && `${png.width}×${png.height}` !== size) add("size", `${png.width}×${png.height}, should be ${size}`);
  if (!inside(q.focus, q.safe)) add("focus", "the box shown is outside the safe area");
  if (Math.max(w, h) < FILL) add("focus", `fills only ${Math.round(Math.max(w, h) * 100)}% of the safe area`);
  for (const t of q.texts) {
    if (t.size < text - 0.05) add("text", `“${t.text}” ${t.size.toFixed(1)}, at least ${text}`);
    if (q.pointers.some((p) => !t.own.includes(p.by) && t.boxes.some((b) => meet(b, p.box)))) add("cover", `the cursor covers “${t.text}”`);
    if (!t.boxes.every((b) => inside(b, t.room ?? q.view) && (t.room || inside(b, q.cam)))) add("cut", `“${t.text}” is cut at the edge`);
    if (!png) continue;
    const c = Math.min(...t.boxes.map((b) => contrastIn(png, b, SCALE)));
    if (c < TEXT) add("contrast", `“${t.text}” ${c.toFixed(2)}, at least ${TEXT}`);
  }
  if (!png) return bad;
  for (const s of q.shapes) { const c = contrastIn(png, s.box, SCALE); if (c < SHAPE) add("contrast", `icon of ${s.id} ${c.toFixed(2)}, at least ${SHAPE}`); }
  for (const l of q.lines) {
    const px = ([x, y]) => png.at(Math.min(png.width - 1, Math.max(0, x * SCALE)), Math.min(png.height - 1, Math.max(0, y * SCALE)));
    const c = Math.min(...l.near.map((p) => contrast(px(l.on), px(p))));
    if (c < SHAPE) add("contrast", `border of ${l.id} ${c.toFixed(2)}, at least ${SHAPE}`);
  }
  return bad;
}

/** Checks still number i on canvases.html. css breaks it on purpose. The page is opened at 3x. */
export async function examine(page, i, css = "") {
  const q = await page.evaluate(inspect(i, css));
  return { ...q, bad: judge(q, readPng(await page.shot(q.shot))) };
}
/** Captions leave the same still less room. See that focus, text size and cut text still pass. */
export async function captioned(page, i, canvas) {
  if (!canvases[canvas].captions) return [];
  return judge(await page.evaluate(inspect(i, "", true)), null).map(([rule, why]) => [rule, `with captions, ${why}`]);
}

/** See that the text of a title card is inside the safe area and takes three lines at most. */
export const titles = (page) => page.evaluate(`[...document.querySelectorAll("figure.jca")].flatMap((f) => {
  const s = f.querySelector(".jca-stage").getBoundingClientRect(), css = getComputedStyle(f), n = (k) => +css.getPropertyValue("--" + k), u = s.width / n("cw");
  return [...f.querySelectorAll(".jca-title > *")].flatMap((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), size = parseFloat(getComputedStyle(e).fontSize) / u;
    const out = b.left < s.left + n("sl") * u || b.right > s.right - n("sr") * u || b.top < s.top + n("st") * u || b.bottom > s.bottom - n("sb") * u;
    return out || size < 12 || b.height > size * u * 1.3 * 3.2 ? [f.dataset.jcaCanvas + ": " + e.textContent] : [];
  });
})`);
export const VIEW = { width: 700, height: 700, scale: SCALE, js: false };

/** For each step where the camera moves, see that it takes at least 0.5 seconds and at most 40 % of the step. */
export function calm(scene, layout = "wide") {
  const from = ranges(scene).map((r) => r.last), seen = (i) => JSON.stringify(stateAt(scene, from[i], layout).focus);
  return scene.sequences.flatMap((s, i) => {
    if (!i || seen(i) === seen(i - 1)) return [];
    const n = cameraFrames(scene, s);
    return n < scene.fps / 2 || n > s.durationInFrames * 0.4 + 1e-9 ? [["camera", `${s.name}: moves for ${n} frames`]] : [];
  });
}
