/*! jekyll-component-assistant 0.1.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// Adds only motion to the still Jekyll drew. The screen follows from the frame number alone; no clock or earlier state is read.

import { Screen } from "./screen.js";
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
    this.screen = new Screen(figure);
    this.caption = figure.querySelector(".jca-caption > span");
    this.steps = [...figure.querySelectorAll(".jca-steps > li")];
    this.frame = this.stillFrame;
    this.untouched = true; // the first play starts at frame 0, not at the still
    this.playing = false;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.#controls();
    this.reduced.addEventListener("change", () => { this.pause(); this.#sync(); });
    // Printing during playback still gives the still
    addEventListener("beforeprint", () => { this.pause(); this.beforePrint = this.frame; this.render(this.stillFrame); });
    addEventListener("afterprint", () => { if (this.beforePrint != null) this.render(this.beforePrint); this.beforePrint = null; });
    players.set(figure, this);
  }

  render(frame) {
    const s = stateAt(this.scene, Math.floor(frame), this.figure.dataset.jcaLayout);
    this.frame = s.frame;
    this.screen.paint(s);
    this.steps.forEach((li, i) => (i === s.step ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
    this.step = s.step;
    this.caption.textContent = this.scene.sequences[s.step].label;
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

  /** Goes to the last frame of a step */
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
    this.playButton.hidden = this.reduced.matches; // with reduced motion only the step buttons stay
    // disabled would lose the keyboard focus, so aria-disabled is used
    this.prevButton.setAttribute("aria-disabled", this.step === 0);
    this.nextButton.setAttribute("aria-disabled", this.step === this.ranges.length - 1);
    this.count.textContent = `${this.step + 1}/${this.ranges.length}`;
  }
}

if (typeof document !== "undefined") {
  const init = () => document.querySelectorAll("figure[data-jca-scene]").forEach((f) => players.has(f) || new Player(f));
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
}
