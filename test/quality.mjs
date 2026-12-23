// 쇼케이스 품질(adr:jca/20261223001008). 정지 화면마다 크기, 초점, 글자, 가림, 잘림, 대비를 잰다.
import { cameraFrames, ranges, stateAt } from "../assets/jca/state.js";
import { canvases } from "../script/canvases.mjs";
import { contrast, contrastIn, readPng } from "./png.mjs";

const SCALE = 3; // 뽑을 때의 기본 배율
const FILL = 0.25, TEXT = 4.5, SHAPE = 3, SLACK = 0.5;

/** 정지 화면 하나를 원래 크기로 고정하고, 단계가 쓰는 부품의 글자와 아이콘, 테두리를 캔버스 단위로 잰다. */
const inspect = (i, css, captions = false) => `(() => {
  const f = document.querySelectorAll("figure.jca")[${i}], had = f.hasAttribute("data-jca-caption");
  if (${captions}) f.setAttribute("data-jca-caption", "");
  const frame = f.querySelector(".jca-frame"), cam = f.querySelector(".jca-camera");
  window.__quality ??= document.adoptedStyleSheets[document.adoptedStyleSheets.push(new CSSStyleSheet()) - 1];
  const n = (k) => +getComputedStyle(cam).getPropertyValue("--" + k);
  // 커서는 자리를 잰 뒤 숨긴다. 검은 커서가 흐린 글자의 대비를 채워 주는 일을 막는다.
  const sheet = (more) => __quality.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; z-index: 9999; inset: 0 auto auto 0; width: " + n("cw") + "px; border: 0; border-radius: 0 } " + ${JSON.stringify(css)} + more);
  document.querySelectorAll(".pin").forEach((e) => e.classList.remove("pin"));
  frame.classList.add("pin");
  sheet("");
  const box = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
  const scene = JSON.parse(f.querySelector("[data-jca-data]").textContent), at = scene.sequences.findIndex((s) => s.name === f.dataset.jcaStill), seq = scene.sequences[at];
  const own = (by) => scene.sequences.slice(0, at + 1).flatMap((s) => s.actions ?? []).filter((a) => a.action === "move" && (a.by ?? "person") === by).at(-1)?.target;
  // 스포트라이트를 비추는 동안에는 그 안의 글자만 단계의 글자다
  const spot = seq.actions?.find((a) => a.spot);
  const ids = new Set(spot ? [spot.target] : [...(seq.focus ?? []), ...(seq.actions ?? []).filter((a) => a.action !== "set" && a.action !== "progress").map((a) => a.target)]);
  // 숨긴 단추, 투명하게 접힌 줄은 자리가 남아 있어도 보이지 않는다
  const seen = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && e.getBoundingClientRect().width > 0;
  // 묶기만 하는 옅은 선(--jca-line)은 재지 않는다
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
    // 테두리: 왼쪽 변 가운데의 선 위, 바로 바깥, 바로 안쪽
    const s = getComputedStyle(part), b = box(part), y = (b[1] + b[3]) / 2, edge = parseFloat(s.borderLeftWidth) * k, ring = part.hasAttribute("data-jca-mark") ? 2.5 * k : 0;
    if (ring || (edge && s.borderLeftColor !== hairline)) { const x = ring ? b[0] - ring / 2 : b[0] + edge / 2, d = Math.max(ring, edge) + 1; lines.push({ id, on: [x, y], near: [[x - d, y], [x + d, y]] }); }
  }
  const cap = f.querySelector(".jca-caption > span"), band = f.querySelector(".jca-caption");
  if (seen(cap)) { const r = document.createRange(); r.selectNodeContents(cap); texts.push({ id: "caption", text: cap.textContent, size: parseFloat(getComputedStyle(cap).fontSize), boxes: [...r.getClientRects()].map((q) => [q.left, q.top, q.right, q.bottom]), own: [], room: [n("sl"), n("ch") - n("sb") - n("band"), n("cw") - n("sr"), n("ch") - n("sb")] }); }
  const note = f.querySelector(".jca-notice > span");
  if (note && seen(note)) { texts.push({ id: "notice", text: note.textContent, size: parseFloat(getComputedStyle(note).fontSize), boxes: [...note.children].map(box), own: [], room: [n("sl"), n("st"), n("cw") - n("sr"), n("st") + n("note")] }); }
  // 휴대폰에서는 화살표가 없고 손끝 자리의 점이 보인다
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

/** 잰 값에서 어긴 규칙을 찾는다. [규칙, 설명]의 목록이다. png가 없으면 자리와 크기만 본다. */
function judge(q, png) {
  const bad = [], { size, text } = canvases[q.canvas], [w, h] = [2, 3].map((j) => (q.focus[j] - q.focus[j - 2]) / (q.safe[j] - q.safe[j - 2]));
  const add = (rule, why) => bad.push([rule, `${q.name}: ${why}`]);
  if (png && `${png.width}×${png.height}` !== size) add("크기", `${png.width}×${png.height}, 정한 크기는 ${size}`);
  if (!inside(q.focus, q.safe)) add("초점", "비출 상자가 안전 영역 밖");
  if (Math.max(w, h) < FILL) add("초점", `안전 영역의 ${Math.round(Math.max(w, h) * 100)}%만 채움`);
  for (const t of q.texts) {
    if (t.size < text - 0.05) add("글자", `“${t.text}” ${t.size.toFixed(1)}, 최소 ${text}`);
    if (q.pointers.some((p) => !t.own.includes(p.by) && t.boxes.some((b) => meet(b, p.box)))) add("가림", `커서가 “${t.text}”를 가림`);
    if (!t.boxes.every((b) => inside(b, t.room ?? q.view) && (t.room || inside(b, q.cam)))) add("잘림", `“${t.text}”가 화면 끝에서 잘림`);
    if (!png) continue;
    const c = Math.min(...t.boxes.map((b) => contrastIn(png, b, SCALE)));
    if (c < TEXT) add("대비", `“${t.text}” ${c.toFixed(2)}, 최소 ${TEXT}`);
  }
  if (!png) return bad;
  for (const s of q.shapes) { const c = contrastIn(png, s.box, SCALE); if (c < SHAPE) add("대비", `${s.id}의 아이콘 ${c.toFixed(2)}, 최소 ${SHAPE}`); }
  for (const l of q.lines) {
    const px = ([x, y]) => png.at(Math.min(png.width - 1, Math.max(0, x * SCALE)), Math.min(png.height - 1, Math.max(0, y * SCALE)));
    const c = Math.min(...l.near.map((p) => contrast(px(l.on), px(p))));
    if (c < SHAPE) add("대비", `${l.id}의 테두리 ${c.toFixed(2)}, 최소 ${SHAPE}`);
  }
  return bad;
}

/** canvases.html의 i번째 정지 화면을 검사한다. css는 일부러 망가뜨릴 때 쓴다. 페이지는 3배로 연다. */
export async function examine(page, i, css = "") {
  const q = await page.evaluate(inspect(i, css));
  return { ...q, bad: judge(q, readPng(await page.shot(q.shot))) };
}
/** 같은 정지 화면에 자막을 켜면 비출 자리가 줄어든다. 그래도 초점, 글자 크기, 잘림 규칙을 지키는지 본다. */
export async function captioned(page, i, canvas) {
  if (!canvases[canvas].captions) return [];
  return judge(await page.evaluate(inspect(i, "", true)), null).map(([rule, why]) => [rule, `자막을 켠 ${why}`]);
}

/** 제목 카드의 글이 안전 영역에 들어오고 세 줄을 넘지 않는지 본다. */
export const titles = (page) => page.evaluate(`[...document.querySelectorAll("figure.jca")].flatMap((f) => {
  const s = f.querySelector(".jca-stage").getBoundingClientRect(), css = getComputedStyle(f), n = (k) => +css.getPropertyValue("--" + k), u = s.width / n("cw");
  return [...f.querySelectorAll(".jca-title > *")].flatMap((e) => {
    const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), size = parseFloat(getComputedStyle(e).fontSize) / u;
    const out = b.left < s.left + n("sl") * u || b.right > s.right - n("sr") * u || b.top < s.top + n("st") * u || b.bottom > s.bottom - n("sb") * u;
    return out || size < 12 || b.height > size * u * 1.3 * 3.2 ? [f.dataset.jcaCanvas + ": " + e.textContent] : [];
  });
})`);
export const VIEW = { width: 700, height: 700, scale: SCALE, js: false };

/** 카메라가 움직이는 단계마다 0.5초 이상, 단계의 40% 이하인지 본다. */
export function calm(scene, layout = "wide") {
  const from = ranges(scene).map((r) => r.last), seen = (i) => JSON.stringify(stateAt(scene, from[i], layout).focus);
  return scene.sequences.flatMap((s, i) => {
    if (!i || seen(i) === seen(i - 1)) return [];
    const n = cameraFrames(scene, s);
    return n < scene.fps / 2 || n > s.durationInFrames * 0.4 + 1e-9 ? [["카메라", `${s.name}: ${n}프레임 동안 움직임`]] : [];
  });
}
