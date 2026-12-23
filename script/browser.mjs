// Tools without dependencies: the Jekyll build, a static server and headless Chrome (DevTools protocol)
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(fileURLToPath(import.meta.url), "../..");

export function buildSite(dir = root, gemfile = process.env.BUNDLE_GEMFILE) {
  // Like GitHub Pages, --safe blocks plugins outside the allow list. The command is a fixed string.
  const r = spawnSync("bundle exec jekyll build --safe --quiet", { cwd: dir, shell: true, encoding: "utf8", env: { ...process.env, ...(gemfile && { BUNDLE_GEMFILE: gemfile }) } });
  if (r.status !== 0) throw new Error(`The Jekyll build failed\n${r.stdout}${r.stderr}`);
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".xml": "application/xml", ".webm": "video/webm", ".vtt": "text/vtt" };
// Served as a site with a strict CSP would. The checks and the exports all run under this policy.
export const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'";
export async function serve(dir, { csp = CSP, port = 0 } = {}) {
  const base = resolve(dir);
  const server = createServer((req, res) => {
    let file = normalize(join(base, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(base)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", ...(csp && { "content-security-policy": csp }) }).end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(port, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

function findChrome() {
  const env = process.env;
  const found = [env.CHROME, ...[env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA].filter(Boolean).map((d) => join(d, "Google/Chrome/Application/chrome.exe")),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
  if (!found) throw new Error("Chrome was not found. Set CHROME to the path of its executable.");
  return found;
}

/** Starts Chrome and connects to it. Chrome picks a free port, and WebSocket refuses a few of them (6000, 10080 …), so a refusal needs a new Chrome with another port. */
async function start(left = 5) {
  const profile = mkdtempSync(join(tmpdir(), "jca-chrome-"));
  const child = spawn(findChrome(), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text", "--lang=ko", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const exited = new Promise((ok) => child.on("exit", ok));
  const endpoint = await new Promise((ok, no) => {
    let log = "";
    const timer = setTimeout(() => { child.kill(); no(new Error(`Chrome does not open\n${log}`)); }, 20000);
    child.stderr.on("data", (d) => { const m = (log += d).match(/DevTools listening on (ws:\S+)/); if (m) { clearTimeout(timer); ok(m[1]); } });
    child.on("error", no);
  });
  const ws = new WebSocket(endpoint);
  await new Promise((ok) => { ws.onopen = ws.onerror = ok; });
  if (ws.readyState === WebSocket.OPEN) return { ws, exited, profile };
  child.kill();
  await exited;
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* a temporary folder may stay */ }
  if (left === 1) throw new Error(`Chrome refused the connection five times, last at ${endpoint}`);
  return start(left - 1);
}

export async function launch() {
  const { ws, exited, profile } = await start();
  let id = 0;
  const waiting = new Map(), listeners = new Set();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (!m.id) return listeners.forEach((l) => l(m));
    const w = waiting.get(m.id);
    if (!w) return;
    waiting.delete(m.id);
    m.error ? w.no(new Error(`${w.method}: ${m.error.message}`)) : w.ok(m.result);
  };
  // Without an answer, do not wait forever, and say which call hung.
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const n = ++id, timer = setTimeout(() => { waiting.delete(n); no(new Error(`${method}: no answer for 45 seconds`)); }, 45000);
    waiting.set(n, { ok: (v) => { clearTimeout(timer); ok(v); }, no: (e) => { clearTimeout(timer); no(e); }, method });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });

  /** A new tab. js: false turns JavaScript off. */
  async function open(url, { width = 1280, height = 900, scale = 1, scheme = "light", reduced = false, js = true, media = "" } = {}) {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const call = (m, p) => send(m, p, sessionId);
    const errors = [], blocked = []; // blocked: what the CSP blocked
    listeners.add((m) => { if (m.sessionId === sessionId && m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); });
    listeners.add((m) => { if (m.sessionId === sessionId && m.method === "Audits.issueAdded" && m.params.issue.code === "ContentSecurityPolicyIssue") blocked.push(m.params.issue.details.contentSecurityPolicyIssueDetails.violatedDirective); });
    await call("Audits.enable");
    await call("Page.enable");
    await call("Runtime.enable");
    await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
    await call("Emulation.setEmulatedMedia", { media, features: [{ name: "prefers-color-scheme", value: scheme }, { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }] });
    if (!js) await call("Emulation.setScriptExecutionDisabled", { value: true });
    const loaded = new Promise((ok) => { const l = (m) => { if (m.sessionId === sessionId && m.method === "Page.loadEventFired") { listeners.delete(l); ok(); } }; listeners.add(l); });
    const nav = await call("Page.navigate", { url });
    if (nav.errorText) throw new Error(`${url}: ${nav.errorText}`);
    await loaded;
    const evaluate = async (expression) => {
      const r = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    const shot = async (clip, full = false, as = { format: "png" }) => Buffer.from((await call("Page.captureScreenshot", { ...as, optimizeForSpeed: as.format === "png", captureBeyondViewport: full, ...(clip && { clip: { ...clip, scale: 1 } }) })).data, "base64");
    return { call, evaluate, shot, errors, blocked, close: () => send("Target.closeTarget", { targetId }) };
  }
  async function close() {
    await send("Browser.close").catch(() => {});
    await Promise.race([exited, new Promise((ok) => setTimeout(ok, 5000))]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* a temporary folder may stay */ }
  }
  return { open, close };
}

/** Sets a scene to a canvas and shell, pins it at the top left in its real size, and returns a function that captures frames. */
export async function stage(page, scene, canvas, layout, captions = false, notice = true) {
  const info = await page.evaluate(`(async () => {
    const { getPlayer } = await import("/assets/jca/jca.js");
    const fig = document.querySelector('figure[data-jca-scene="${scene}"]');
    if (!fig) return null;
    const p = (window.__jca = getPlayer(fig));
    fig.dataset.jcaCanvas = ${JSON.stringify(canvas)};
    fig.dataset.jcaLayout = ${JSON.stringify(layout)};
    fig.toggleAttribute("data-jca-caption", ${captions});
    if (!${notice}) fig.removeAttribute("data-jca-notice");
    const css = getComputedStyle(fig), w = +css.getPropertyValue("--cw"), h = +css.getPropertyValue("--ch");
    if (!w) return null; // no such canvas
    const s = new CSSStyleSheet(); // the CSP blocks <style> but not this
    s.replaceSync('body > * { visibility: hidden } .jca-export { visibility: visible; position: fixed; z-index: 9999; inset: 0 auto auto 0; width: ' + w + 'px; border: 0; border-radius: 0 }');
    document.adoptedStyleSheets.push(s);
    fig.querySelector(".jca-frame").classList.add("jca-export");
    await document.fonts.ready;
    return { w, h, total: p.total, fps: p.scene.fps, still: p.stillFrame, ranges: p.ranges.map((r, i) => ({ ...r, label: p.scene.sequences[p.skipped + i].label })) };
  })()`);
  if (!info) throw new Error(`The demo's first page has no scene ${scene}, or there is no canvas ${canvas}.`);
  const frame = async (n) => {
    // Chrome does not repaint what moved by less than 1px, and edges of the last frame stay. Hiding and showing repaints everything.
    await page.evaluate(`(() => { __jca.render(${n}); const f = document.querySelector(".jca-export"); f.style.display = "none"; f.getBoundingClientRect(); f.style.display = ""; })()`);
    return page.shot({ x: 0, y: 0, width: info.w, height: info.h });
  };
  return { ...info, frame };
}
