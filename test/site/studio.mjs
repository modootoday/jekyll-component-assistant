// The choices on a scene page (adr:jca/20261223062019): every scene in every shape and frame, against what Liquid draws from the line it offers.
import assert from "node:assert/strict";
import { canvases, scenes } from "../../script/canvases.mjs";

const PIN = `const pin = new CSSStyleSheet(); pin.replaceSync(".jca.pin { position: absolute !important; inset: 0 auto auto 0; width: 480px !important; max-width: none !important; margin: 0 !important }"); document.adoptedStyleSheets.push(pin);
  const boxes = (f) => { f.classList.add("pin"); const o = f.querySelector(".jca-stage").getBoundingClientRect(), all = [...f.querySelectorAll(".jca-stage *")].map((e) => { const r = e.getBoundingClientRect(); return !e.getClientRects().length ? "not drawn" : [r.x - o.x, r.y - o.y, r.width, r.height].map((n) => Math.round(n * 10) / 10).join(" "); }); f.classList.remove("pin"); return all; };`;

export async function studio(chrome, url, settle) {
  let count = 0;
  const bad = [];
  for (const scene of scenes) {
    const page = await chrome.open(`${url}scenes/${scene}/`); await settle(page);
    const r = await page.evaluate(`(async () => {
      const f = document.querySelector(".site-studio figure.jca"), form = document.querySelector(".site-panel"), out = [];
      const pick = (name, value) => { const i = form.querySelector('[name=' + name + '][value="' + value + '"]'); i.click(); };
      const values = (name) => [...form.querySelectorAll("[name=" + name + "]")].map((i) => i.value);
      for (const shell of values("shell")) for (const canvas of values("canvas")) for (const scheme of values("scheme")) {
        pick("shell", shell); pick("canvas", canvas); pick("scheme", scheme);
        const css = getComputedStyle(f), s = f.querySelector(".jca-stage").getBoundingClientRect(), box = f.getBoundingClientRect(), room = f.parentElement.getBoundingClientRect();
        out.push({ shell, canvas, scheme, ratio: s.width / s.height, want: css.getPropertyValue("--cw") / css.getPropertyValue("--ch"), dark: getComputedStyle(f).getPropertyValue("--jca-bg").trim() === "#0a0a0a", inside: box.left >= room.left - 1 && box.right <= room.right + 1 && document.documentElement.scrollWidth <= innerWidth, line: form.querySelector("code").textContent });
      }
      return { shown: !form.hidden, own: form.dataset.shell, out };
    })()`);
    assert.ok(r.shown && r.out.length === Object.keys(canvases).length * 2 * 3, `${scene}: ${r.out.length} choices`);
    for (const o of r.out) {
      count++;
      const line = `{% include jca/scene.html scene="${scene}" canvas="${o.canvas}"${o.shell === r.own ? "" : ` shell="${o.shell}"`}${o.scheme ? ` scheme="${o.scheme}"` : ""} %}`;
      if (Math.abs(o.ratio - o.want) > 0.02 || !o.inside || o.dark !== (o.scheme === "dark") || o.line !== line) bad.push(`${scene} ${JSON.stringify(o)}`);
    }
    assert.deepEqual([page.blocked, page.errors], [[], []]); await page.close();
  }
  assert.deepEqual(bad.slice(0, 5), []);

  // The page on shapes holds one scene drawn by Liquid in all seven; the choice has to give the same boxes.
  const drawn = await chrome.open(`${url}recipes/shapes/`), chosen = await chrome.open(`${url}scenes/ask-sources/`); await settle(drawn); await settle(chosen);
  const want = await drawn.evaluate(`(() => { ${PIN} return Object.fromEntries([...document.querySelectorAll("figure.jca")].map((f) => [f.dataset.jcaCanvas, boxes(f)])); })()`);
  const got = await chosen.evaluate(`(() => { ${PIN} const f = document.querySelector("figure.jca"); return Object.fromEntries([...document.querySelectorAll("[name=canvas]")].map((i) => { i.click(); return [i.value, boxes(f)]; })); })()`);
  assert.deepEqual(Object.keys(got), Object.keys(canvases));
  for (const c in canvases) { assert.ok(want[c].length > 50); assert.deepEqual(got[c], want[c], `${c} differs from what Liquid draws`); }
  // Copying puts the line on the clipboard and says so.
  assert.equal(await chosen.evaluate(`(async () => { let text; Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t) => { text = t; } } }); document.querySelector(".site-copy button").click(); await new Promise((ok) => setTimeout(ok, 50)); return text === document.querySelector(".site-copy code").textContent && document.querySelector(".site-copy [role=status]").textContent; })()`), "Copied.");
  await drawn.close(); await chosen.close();
  const plain = await chrome.open(`${url}scenes/ask-sources/`, { js: false });
  assert.deepEqual(await plain.evaluate(`[document.querySelector(".site-panel").offsetHeight, document.querySelector(".jca-stage").offsetHeight > 200]`), [0, true]); await plain.close();
  return `${count} choices`;
}
