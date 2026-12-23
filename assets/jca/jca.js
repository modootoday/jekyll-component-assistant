/*! jekyll-component-assistant 0.1.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// Jekyll이 그린 정지 화면 위에서 움직임만 맡는다. 화면은 프레임 번호만으로 정해지고 시계나 이전 상태를 읽지 않는다.

import { durationInFrames, ranges, stateAt } from "./state.js";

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
    const s = stateAt(this.scene, Math.floor(frame));
    this.frame = s.frame;
    this.cursor.style.setProperty("--x", s.x);
    this.cursor.style.setProperty("--y", s.y);
    this.cursor.style.setProperty("--press", s.press);
    ["--fx", "--fy", "--fw", "--fh"].forEach((name, i) => this.camera.style.setProperty(name, s.focus[i]));
    for (const [id, el] of this.items) {
      const mark = s.mark[id] ?? 0;
      el.toggleAttribute("data-jca-mark", mark > 0);
      if (mark > 0) el.style.setProperty("--mark", mark);
      if (el.classList.contains("jca-overlay")) {
        const { state, p } = s.set[id] ?? { state: "closed", p: 1 };
        const open = state === "open" ? p : 1 - p;
        el.hidden = open === 0;
        el.style.setProperty("--open", open);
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
