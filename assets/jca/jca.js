/*! jekyll-component-assistant 0.2.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// Adds only motion to the still Jekyll drew. The screen follows from the frame number alone; no clock or earlier state is read.

import { Bar } from "./bar.js";
import { Screen } from "./screen.js";
import { ranges, stateAt } from "./state.js";

const players = new WeakMap();
export const getPlayer = (figure) => players.get(figure);

export class Player {
  constructor(figure) {
    this.figure = figure;
    this.scene = JSON.parse(figure.querySelector("[data-jca-data]").textContent);
    // The part of the scene that plays. Frames count from the start of the scene, steps from the start of the part.
    const all = ranges(this.scene), at = (name) => all.findIndex((r) => r.name === name);
    this.skipped = at(this.scene.from);
    this.ranges = all.slice(this.skipped, at(this.scene.to) + 1);
    this.first = this.ranges[0].first;
    this.last = this.ranges.at(-1).last;
    this.total = this.last - this.first + 1;
    this.stillFrame = (this.ranges.find((r) => r.name === this.scene.still) ?? this.ranges.at(-1)).last;
    this.screen = new Screen(figure);
    this.caption = figure.querySelector(".jca-caption > span");
    this.steps = [...figure.querySelectorAll(".jca-steps > li")];
    this.frame = this.stillFrame;
    this.untouched = true; // the first play starts at the first frame, not at the still
    this.playing = false;
    this.reduced = matchMedia("(prefers-reduced-motion: reduce)");
    this.step = this.ranges.findIndex((r) => r.last === this.stillFrame);
    this.bar = new Bar(this);
    this.bar.sync();
    this.reduced.addEventListener("change", () => this.pause());
    // Printing during playback still gives the still
    addEventListener("beforeprint", () => { this.pause(); this.beforePrint = this.frame; this.render(this.stillFrame); });
    addEventListener("afterprint", () => { if (this.beforePrint != null) this.render(this.beforePrint); this.beforePrint = null; });
    players.set(figure, this);
  }

  render(frame) {
    const s = stateAt(this.scene, Math.floor(frame), this.figure.dataset.jcaLayout);
    this.frame = s.frame;
    this.screen.paint(s);
    this.step = s.step - this.skipped;
    this.steps.forEach((li, i) => (i === this.step ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current")));
    this.caption.textContent = this.scene.sequences[s.step].label;
    this.bar.sync();
  }

  play() {
    if (this.playing || this.reduced.matches) return;
    if (this.untouched || this.frame >= this.last) this.render(this.first);
    this.untouched = false;
    this.playing = true;
    const from = this.frame;
    let began;
    const tick = (now) => {
      if (!this.playing) return;
      began ??= now;
      const next = Math.min(this.last, from + Math.floor(((now - began) * this.scene.fps) / 1000));
      if (next !== this.frame) this.render(next);
      if (next >= this.last) return this.pause();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
    this.bar.wake();
    this.bar.sync();
  }

  toggle() {
    this.playing ? this.pause() : this.play();
  }

  pause() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.bar.sync();
  }

  /** Goes to the last frame of a step, counted from the first one that plays */
  goto(step) {
    this.pause();
    this.untouched = false;
    this.render(this.ranges[Math.min(this.ranges.length - 1, Math.max(0, step))].last);
    this.bar.status.textContent = this.bar.text();
  }
}

if (typeof document !== "undefined") {
  const init = () => document.querySelectorAll("figure[data-jca-scene]").forEach((f) => players.has(f) || new Player(f));
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
}
