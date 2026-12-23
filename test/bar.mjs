// The player bar, with a real pointer (adr:jca/20261223092233).
import assert from "node:assert/strict";

export async function playerBar(chrome, url) {
  const page = await chrome.open(`${url}/`), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const at = await page.evaluate(`import("/assets/jca/jca.js").then(({ getPlayer }) => { window.f = document.querySelector("figure.jca"); window.p = getPlayer(f); const r = f.querySelector(".jca-frame").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 3 }; })`);
  const mouse = async (...types) => { for (const type of types) await page.call("Input.dispatchMouseEvent", { type, ...at, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 }); };
  const get = () => page.evaluate(`({ playing: p.playing, frame: p.frame, idle: "jcaIdle" in f.dataset, clock: f.querySelector(".jca-time").textContent, seek: +f.querySelector(".jca-seek").value, label: f.querySelector(".jca-play").ariaLabel })`);
  const rest = await get();
  assert.ok(!rest.playing && rest.seek === 0 && /^0:00 \/ 0:\d\d$/.test(rest.clock) && rest.label === "Play", JSON.stringify(rest));
  await mouse("mouseMoved", "mousePressed", "mouseReleased"); await wait(300);
  const on = await get();
  assert.ok(on.playing && !on.idle && on.label === "Pause", JSON.stringify(on));
  for (const t = Date.now(); !(await get()).idle && Date.now() - t < 20000;) await wait(100);
  const quiet = await get(); assert.ok(quiet.idle && quiet.playing, JSON.stringify(quiet)); // fades while playing
  at.x += 5; await mouse("mouseMoved"); assert.equal((await get()).idle, false);
  const moved = await page.evaluate(`(() => { const s = f.querySelector(".jca-seek"); s.value = 200; s.dispatchEvent(new Event("input")); const held = !p.playing && p.frame === 200; s.dispatchEvent(new Event("change")); return { held, on: p.playing }; })()`);
  assert.deepEqual(moved, { held: true, on: true }); // dragging holds playback, letting go resumes it
  await mouse("mousePressed", "mouseReleased"); assert.equal((await get()).playing, false);
  await page.call("Runtime.evaluate", { expression: `f.querySelector(".jca-full").click()`, userGesture: true });
  for (let i = 0; i < 40 && !(await page.evaluate("document.fullscreenElement === f")); i++) await wait(100);
  const full = await page.evaluate(`(() => { const r = f.querySelector(".jca-frame").getBoundingClientRect(); return { on: document.fullscreenElement === f, fits: r.width <= innerWidth + 1 && r.height <= innerHeight + 1 && (r.width > innerWidth - 2 || r.height > innerHeight - 2), exit: f.querySelector(".jca-full").ariaLabel }; })()`);
  assert.deepEqual(full, { on: true, fits: true, exit: "Exit full screen" });
  await page.evaluate("document.exitFullscreen()");
  for (let i = 0; i < 40 && (await page.evaluate("f.dataset.jcaFull !== undefined")); i++) await wait(100);
  // Browsers that never answer, refuse, or have no full screen: the figure fills the page
  for (const [how, set] of [["silent", "f.requestFullscreen = () => new Promise(() => {})"], ["refused", "f.requestFullscreen = () => Promise.reject(new TypeError())"], ["missing", `Object.defineProperty(document, "fullscreenEnabled", { value: false })`]]) {
    await page.evaluate(`(() => { ${set}; f.querySelector(".jca-full").click(); })()`);
    for (let i = 0; i < 40 && !(await page.evaluate("!!f.popover")); i++) await wait(50);
    const filled = await page.evaluate(`(() => { const r = f.querySelector(".jca-frame").getBoundingClientRect(), g = f.getBoundingClientRect(), b = f.querySelector(".jca-full").getBoundingClientRect(); return { whole: g.x === 0 && g.y === 0 && g.width >= innerWidth - 1 && g.height === innerHeight, fits: r.width <= innerWidth + 1 && r.height <= innerHeight + 1 && (r.width > innerWidth - 2 || r.height > innerHeight - 2), top: f.contains(document.elementFromPoint(b.x + 5, b.y + 5)), exit: f.querySelector(".jca-full").ariaLabel }; })()`);
    assert.deepEqual(filled, { whole: true, fits: true, top: true, exit: "Exit full screen" }, how);
    await page.evaluate(how === "silent" ? `document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))` : `f.querySelector(".jca-full").click()`);
    assert.deepEqual(await page.evaluate(`({ popover: f.popover, full: "jcaFull" in f.dataset, wide: f.offsetWidth < innerWidth })`), { popover: null, full: false, wide: true }, how);
  }
  assert.deepEqual([page.blocked, page.errors], [[], []]); await page.close();
}
