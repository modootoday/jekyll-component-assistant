/*! jekyll-component-assistant 0.1.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// Jekyll이 그린 정지 화면 위에서 움직임만 맡는다. 화면은 프레임 번호만으로 정해지고 시계나 이전 상태를 읽지 않는다.

const clamp = (n) => Math.min(1, Math.max(0, n));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - 4 * (1 - t) ** 3);
const round = (n) => Math.round(n * 1000) / 1000;

const INITIALS = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"];
/** 글자를 치는 순서대로 화면에 보일 글을 돌려준다. 한글은 초성, 중성, 종성 순으로 쌓인다. */
export function keystrokes(text) {
  const out = [];
  let done = "";
  for (const ch of text) {
    const i = ch.codePointAt(0) - 0xac00;
    if (i >= 0 && i < 11172) {
      out.push(done + INITIALS[Math.floor(i / 588)]);
      if (i % 28) out.push(done + String.fromCodePoint(0xac00 + i - (i % 28)));
    }
    done += ch;
    out.push(done);
  }
  return out;
}

export const durationInFrames = (scene) => scene.sequences.reduce((n, s) => n + s.durationInFrames, 0);

/** 단계의 첫 프레임과 마지막 프레임 */
export function ranges(scene) {
  let from = 0;
  return scene.sequences.map((s) => {
    const r = { name: s.name, first: from, last: from + s.durationInFrames - 1 };
    from += s.durationInFrames;
    return r;
  });
}

/** 한 프레임의 화면 상태. 같은 장면과 프레임이면 늘 같은 값이다. */
export function stateAt(scene, frame) {
  const total = durationInFrames(scene);
  const f = Math.min(total - 1, Math.max(0, Math.floor(frame)));
  const state = { frame: f, step: 0, x: scene.cursor.x, y: scene.cursor.y, click: 0, view: { ...scene.views.full }, open: {}, typed: {}, highlight: {} };
  let start = 0;
  for (const [i, seq] of scene.sequences.entries()) {
    if (f < start) break;
    state.step = i;
    state.highlight = {}; // 강조는 그 단계 안에서만 보인다
    for (const a of seq.actions ?? []) {
      const p = clamp((f - start - a.fromFrame) / a.durationInFrames);
      if (p <= 0) continue;
      if (a.action === "move") {
        const to = scene.targets[a.target];
        state.x = round(state.x + (to.x - state.x) * ease(p));
        state.y = round(state.y + (to.y - state.y) * ease(p));
      } else if (a.action === "zoom") {
        const to = scene.views[a.target];
        for (const k of ["x", "y", "scale"]) state.view[k] = round(state.view[k] + (to[k] - state.view[k]) * ease(p));
      } else if (a.action === "click") state.click = p < 1 ? round(p) : 0;
      else if (a.action === "open") state.open[a.target] = round(1 - (1 - p) ** 3);
      else if (a.action === "highlight") state.highlight[a.target] = round(p);
      else if (a.action === "type") {
        const keys = keystrokes(a.text);
        state.typed[a.target] = p < 1 ? (keys[Math.floor(p * keys.length) - 1] ?? "") : a.text;
      } else throw new Error(`jca: 모르는 동작 ${a.action}`);
    }
    start += seq.durationInFrames;
  }
  return state;
}

const players = new WeakMap();
export const getPlayer = (figure) => players.get(figure);

export class Player {
  constructor(figure) {
    this.figure = figure;
    this.scene = JSON.parse(figure.querySelector("[data-jca-data]").textContent);
    this.total = durationInFrames(this.scene);
    this.ranges = ranges(this.scene);
    this.stillFrame = (this.ranges.find((r) => r.name === this.scene.still) ?? this.ranges.at(-1)).last;
    this.cursor = figure.querySelector(".jca-cursor");
    this.camera = figure.querySelector(".jca-camera");
    this.items = new Map([...figure.querySelectorAll("[data-jca-id]")].map((el) => [el.dataset.jcaId, el]));
    this.steps = [...figure.querySelectorAll(".jca-steps > li")];
    this.frame = this.stillFrame;
    this.untouched = true; // 처음 재생은 정지 화면이 아니라 첫 프레임부터
    this.playing = false;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.#controls();
    this.reduced.addEventListener("change", () => { this.pause(); this.#sync(); });
    // 재생하다가 인쇄해도 대표 프레임이 나온다
    addEventListener("beforeprint", () => { this.pause(); this.beforePrint = this.frame; this.render(this.stillFrame); });
    addEventListener("afterprint", () => { if (this.beforePrint != null) this.render(this.beforePrint); this.beforePrint = null; });
    players.set(figure, this);
  }

  render(frame) {
    const s = stateAt(this.scene, frame);
    this.frame = s.frame;
    this.cursor.style.setProperty("--x", s.x);
    this.cursor.style.setProperty("--y", s.y);
    this.cursor.style.setProperty("--click", s.click);
    this.camera.style.setProperty("--vx", s.view.x);
    this.camera.style.setProperty("--vy", s.view.y);
    this.camera.style.setProperty("--vs", s.view.scale);
    for (const [id, el] of this.items) {
      const hl = s.highlight[id] ?? 0;
      el.toggleAttribute("data-jca-highlight", hl > 0);
      if (hl > 0) el.style.setProperty("--hl", hl);
      if (el.classList.contains("jca-overlay")) {
        el.hidden = !s.open[id];
        el.style.setProperty("--open", s.open[id] ?? 0);
      }
      const value = el.querySelector(":scope > [data-jca-value]");
      if (value) {
        const text = s.typed[id] ?? "";
        value.textContent = text;
        el.classList.toggle("jca-filled", text !== "");
        el.closest(".jca-dialog")?.classList.toggle("jca-filled", text !== "");
      }
    }
    this.steps.forEach((li, i) => (i === s.step ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
    this.step = s.step;
    this.#sync();
  }

  play() {
    if (this.playing || this.reduced.matches) return;
    if (this.untouched || this.frame >= this.total - 1) this.render(0);
    this.untouched = false;
    this.playing = true;
    const from = this.frame;
    let began;
    const tick = (now) => {
      if (!this.playing) return;
      began ??= now;
      const next = Math.min(this.total - 1, from + Math.floor(((now - began) * this.scene.fps) / 1000));
      if (next !== this.frame) this.render(next);
      if (next >= this.total - 1) return this.pause();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
    this.#sync();
  }

  pause() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.#sync();
  }

  /** 단계의 마지막 프레임으로 간다 */
  goto(step) {
    this.pause();
    this.untouched = false;
    this.render(this.ranges[Math.min(this.ranges.length - 1, Math.max(0, step))].last);
    this.status.textContent = `${this.scene.labels.step} ${this.step + 1}/${this.ranges.length}: ${this.scene.sequences[this.step].label}`;
  }

  #controls() {
    const { labels } = this.scene;
    const bar = document.createElement("div");
    bar.className = "jca-controls";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", labels.controls);
    const button = (name, run) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `jca-${name}`;
      b.textContent = labels[name];
      b.addEventListener("click", run);
      bar.append(b);
      return b;
    };
    this.prevButton = button("prev", () => this.goto(this.step - 1));
    this.playButton = button("play", () => (this.playing ? this.pause() : this.play()));
    this.nextButton = button("next", () => this.goto(this.step + 1));
    this.count = document.createElement("span");
    this.count.className = "jca-count";
    this.status = document.createElement("span");
    this.status.className = "jca-status";
    this.status.setAttribute("role", "status");
    bar.append(this.count, this.status);
    bar.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      this.goto(this.step + by);
    });
    this.step = this.ranges.findIndex((r) => r.last === this.stillFrame);
    this.figure.querySelector(".jca-frame").after(bar);
    this.#sync();
  }

  #sync() {
    if (!this.count) return;
    const { labels } = this.scene;
    this.playButton.textContent = this.playing ? labels.pause : labels.play;
    this.playButton.hidden = this.reduced.matches; // 움직임 줄이기에서는 단계 이동만 남긴다
    // disabled는 키보드 초점을 잃게 하므로 aria-disabled를 쓴다
    this.prevButton.setAttribute("aria-disabled", this.step === 0);
    this.nextButton.setAttribute("aria-disabled", this.step === this.ranges.length - 1);
    this.count.textContent = `${this.step + 1}/${this.ranges.length}`;
  }
}

if (typeof document !== "undefined") {
  const init = () => document.querySelectorAll("figure[data-jca-scene]").forEach((f) => players.has(f) || new Player(f));
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
}
