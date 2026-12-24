/*! jekyll-component-assistant 0.3.0 | MIT | https://github.com/modootoday/jekyll-component-assistant */
// Puts a computed state on the screen Jekyll drew. Every value comes from state.js; nothing is computed here.

/** The units that stream: rows in a group of rows, words in a text. */
function units(box) {
  box.classList.remove("jca-empty");
  return box.classList.contains("jca-rows") ? [...box.children] : [...box.children].flatMap((p) => [...p.children]);
}

/** Writes a typed text, with the names in it that are to be coloured. They are found as in composer.html. */
function write(el, text) {
  let parts = [text];
  for (const name of el.dataset.jcaNames?.split("|") ?? []) parts = parts.flatMap((p) => (typeof p !== "string" ? [p] : p.split(name).flatMap((t, i) => (i ? [Object.assign(document.createElement("span"), { className: "jca-name", textContent: name }), t] : [t]))));
  el.replaceChildren(...parts.filter((p) => p !== ""));
}

export class Screen {
  constructor(figure) {
    const all = (q, key) => [...figure.querySelectorAll(q)].map((el) => [el.dataset[key], el]);
    this.camera = figure.querySelector(".jca-camera");
    this.keys = figure.querySelector(".jca-keys");
    this.items = new Map(all("[data-jca-id]", "jcaId"));
    this.values = all("[data-jca-value]", "jcaValue");
    this.choices = all("[data-jca-choice]", "jcaChoice");
    this.streams = all("[data-jca-stream]", "jcaStream").map(([id, el]) => [id, units(el)]);
  }

  paint(s) {
    for (const [id, at] of [["pointer", s], ["agent", s.agent]]) for (const name of ["x", "y", "press"]) this.items.get(id).style.setProperty(`--${name}`, at[name]);
    this.camera.style.setProperty("--wave", s.wave);
    ["--fx", "--fy", "--fw", "--fh"].forEach((name, i) => this.camera.style.setProperty(name, s.focus[i]));
    ["--spx", "--spy", "--spw", "--sph", "--spot"].forEach((name, i) => this.camera.style.setProperty(name, s.spot[i]));
    this.keys.replaceChildren(...s.keys.names.map((name) => Object.assign(document.createElement("span"), { textContent: name })));
    this.keys.style.setProperty("opacity", s.keys.in);
    for (const [id, el] of this.items) {
      const mark = s.mark[id] ?? 0, part = s.parts[id];
      el.toggleAttribute("data-jca-mark", mark > 0);
      if (mark > 0) el.style.setProperty("--mark", mark);
      if (!part) continue;
      el.dataset.jcaState = part.state;
      el.toggleAttribute("data-jca-away", part.in === 0);
      el.style.setProperty("--in", part.in);
      el.style.setProperty("--fold", part.fold);
      for (const n of el.querySelectorAll("[data-jca-number]")) n.textContent = s.number[id] ?? 0;
      for (const n of el.querySelectorAll("progress")) n.value = s.number[id] ?? 0;
      el.querySelectorAll(".jca-task").forEach((t, i) => { t.classList.toggle("jca-did", i < (s.number[id] ?? 0)); t.classList.toggle("jca-doing", i === (s.number[id] ?? 0)); });
    }
    for (const [id, el] of this.values) {
      write(el, s.typed[id] ?? "");
      el.closest(".jca-part").toggleAttribute("data-jca-filled", el.textContent !== "");
    }
    for (const [id, el] of this.choices) el.toggleAttribute("data-jca-chosen", s.parts[`${id}-choice`]?.state === el.dataset.jcaOption);
    for (const [id, list] of this.streams) {
      const n = Math.floor((s.shown[id] ?? 1) * list.length + 1e-9);
      list.forEach((el, i) => { el.classList.toggle("jca-off", i >= n); if (el.matches(".jca-item")) el.classList.toggle("jca-now", i === n - 1); });
    }
  }
}
