/*! jekyll-component-assistant 0.2.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// The bar over the bottom of the picture, or under it (adr:jca/20261223105303), arranged and behaving like the browser's own video player (adr:jca/20261223092233).

const IDLE = 1500; // ms without a pointer until the bar fades during playback; sooner than a video, since scenes often start with typing at the bottom

const ANSWER = 500; // ms the browser has to answer a request for full screen

export class Bar {
  constructor(player) {
    const { figure, scene, total } = player, { labels, fps } = scene;
    Object.assign(this, { player, figure, labels });
    this.time = (frame) => { const s = Math.floor(frame / fps); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
    this.icons = figure.querySelector("[data-jca-icons]").content;
    const el = (tag, name, parent) => { const e = document.createElement(tag); e.className = `jca-${name}`; parent?.append(e); return e; };
    const button = (name, run) => { const b = el("button", name, this.el); b.type = "button"; b.addEventListener("click", run); return b; };
    this.el = el("div", "controls");
    this.el.setAttribute("role", "group");
    this.el.setAttribute("aria-label", labels.controls);
    this.play = button("play", () => player.toggle());
    this.clock = el("span", "time", this.el);
    this.full = button("full", () => this.#full());
    this.seek = Object.assign(el("input", "seek", this.el), { type: "range", min: 0, max: total - 1, step: 1 });
    this.seek.setAttribute("aria-label", labels.seek);
    this.status = el("span", "status", this.el);
    this.status.setAttribute("role", "status");
    this.#drag();
    this.#wake();
    this.el.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!by || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      player.goto(player.untouched ? 0 : player.step + by);
    });
    document.addEventListener("fullscreenchange", () => { if (document.fullscreenElement) this.#fill(false); this.sync(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") this.#fill(false); });
    const frame = figure.querySelector(".jca-frame");
    frame.after(this.el);
    // A click on the picture plays and pauses. While the bar is away, a tap only brings it back.
    frame.addEventListener("click", (e) => {
      if (!this.el.offsetHeight || player.reduced.matches) return;
      const away = "jcaIdle" in figure.dataset;
      this.wake();
      if (!away || e.pointerType === "mouse") player.toggle();
    });
  }

  #full() {
    const { figure } = this;
    if (document.fullscreenElement === figure) return document.exitFullscreen();
    if (figure.popover) return this.#fill(false);
    const fill = () => { clearTimeout(late); if (document.fullscreenElement !== figure) this.#fill(true); };
    const late = setTimeout(fill, document.fullscreenEnabled ? ANSWER : 0);
    if (document.fullscreenEnabled) figure.requestFullscreen().then(() => clearTimeout(late), fill);
  }

  // Fills the page where the browser gives no full screen. A popover lies above everything else on the page.
  #fill(on) {
    const { figure } = this;
    if (on === !!figure.popover) return;
    if (on) { figure.popover = "manual"; figure.showPopover(); } else figure.removeAttribute("popover");
    this.sync();
  }

  #drag() {
    const { player, seek } = this;
    let resume = false;
    seek.addEventListener("input", () => {
      resume ||= player.playing;
      const at = +seek.value + player.first;
      if (player.reduced.matches) return player.goto(player.ranges.findIndex((r) => at <= r.last));
      player.pause();
      player.untouched = false;
      player.render(at);
    });
    seek.addEventListener("change", () => { if (resume) player.play(); resume = false; });
  }

  #wake() {
    const { figure } = this;
    let timer;
    const sleep = () => { if (this.player.playing && (!figure.dataset.jcaControls || "jcaFull" in figure.dataset)) figure.dataset.jcaIdle = ""; };
    this.wake = () => { clearTimeout(timer); delete figure.dataset.jcaIdle; timer = setTimeout(sleep, IDLE); };
    figure.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") this.wake(); });
    figure.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") sleep(); });
  }

  #icon(button, name, label) {
    if (button.ariaLabel === label) return;
    button.setAttribute("aria-label", label);
    button.replaceChildren(this.icons.querySelector(`.jca-icon-${name}`).cloneNode(true));
  }

  sync() {
    const { player, labels, seek } = this, { playing } = player;
    const at = player.untouched ? 0 : player.frame - player.first, last = player.total - 1; // before the first play the still is a poster
    this.#icon(this.play, playing ? "pause" : "play", playing ? labels.pause : labels.play);
    const full = document.fullscreenElement === this.figure || !!this.figure.popover;
    this.figure.toggleAttribute("data-jca-full", full);
    this.#icon(this.full, full ? "minimize" : "maximize", full ? labels.exit : labels.full);
    this.play.hidden = player.reduced.matches;
    this.clock.textContent = `${this.time(at)} / ${this.time(last)}`;
    seek.value = at;
    seek.style.setProperty("--at", `${(at / last) * 100}%`);
    seek.setAttribute("aria-valuetext", this.text());
    if (!playing) delete this.figure.dataset.jcaIdle;
  }

  text() {
    const { ranges, step, skipped, scene } = this.player;
    return `${this.labels.step} ${step + 1}/${ranges.length}: ${scene.sequences[skipped + step].label}`;
  }
}
