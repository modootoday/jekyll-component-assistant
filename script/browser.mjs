// 의존성 없는 도구 모음: Jekyll 빌드, 정적 서버, 헤드리스 Chrome(DevTools 프로토콜)
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(fileURLToPath(import.meta.url), "../..");

export function buildSite() {
  // --safe는 GitHub Pages처럼 허용 목록 밖의 플러그인을 막는다. 명령은 고정 문자열이다.
  const r = spawnSync("bundle exec jekyll build --safe --quiet", { cwd: root, shell: true, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`Jekyll 빌드 실패\n${r.stdout}${r.stderr}`);
}

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png" };
// 엄격한 CSP를 쓰는 사이트처럼 연다. 검사와 뽑기가 모두 이 정책 아래에서 돈다.
export const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; require-trusted-types-for 'script'";
export async function serve(dir) {
  const base = resolve(dir);
  const server = createServer((req, res) => {
    let file = normalize(join(base, decodeURIComponent(new URL(req.url, "http://x").pathname)));
    if (!file.startsWith(base)) return res.writeHead(403).end();
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "content-security-policy": CSP }).end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

function findChrome() {
  const env = process.env;
  const found = [env.CHROME, ...[env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA].filter(Boolean).map((d) => join(d, "Google/Chrome/Application/chrome.exe")),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
  if (!found) throw new Error("Chrome을 찾지 못했습니다. CHROME 환경 변수에 실행 파일 경로를 넣으세요.");
  return found;
}

export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), "jca-chrome-"));
  const child = spawn(findChrome(), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-gpu", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-lcd-text", "--lang=ko", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const exited = new Promise((ok) => child.on("exit", ok));
  const endpoint = await new Promise((ok, no) => {
    let log = "";
    const timer = setTimeout(() => { child.kill(); no(new Error(`Chrome이 열리지 않습니다\n${log}`)); }, 20000);
    child.stderr.on("data", (d) => { const m = (log += d).match(/DevTools listening on (ws:\S+)/); if (m) { clearTimeout(timer); ok(m[1]); } });
    child.on("error", no);
  });
  const ws = new WebSocket(endpoint);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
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
  // 답이 오지 않으면 끝없이 기다리지 않고, 어느 호출이 멈췄는지 알린다.
  const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
    const n = ++id, timer = setTimeout(() => { waiting.delete(n); no(new Error(`${method}: 45초 동안 답이 없습니다`)); }, 45000);
    waiting.set(n, { ok: (v) => { clearTimeout(timer); ok(v); }, no: (e) => { clearTimeout(timer); no(e); }, method });
    ws.send(JSON.stringify({ id: n, method, params, sessionId }));
  });

  /** 새 탭. js: false면 자바스크립트를 끈다. */
  async function open(url, { width = 1280, height = 900, scale = 1, scheme = "light", reduced = false, js = true, media = "" } = {}) {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const call = (m, p) => send(m, p, sessionId);
    const errors = [], blocked = []; // blocked: CSP가 막은 것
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
    const shot = async (clip, full = false) => Buffer.from((await call("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, captureBeyondViewport: full, ...(clip && { clip: { ...clip, scale: 1 } }) })).data, "base64");
    return { call, evaluate, shot, errors, blocked, close: () => send("Target.closeTarget", { targetId }) };
  }
  async function close() {
    await send("Browser.close").catch(() => {});
    await Promise.race([exited, new Promise((ok) => setTimeout(ok, 5000))]);
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* 임시 폴더라 남아도 된다 */ }
  }
  return { open, close };
}

/** 장면을 고른 캔버스와 배치로 바꿔 왼쪽 위에 원래 크기로 고정하고, 프레임을 찍는 함수를 돌려준다. */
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
    if (!w) return null; // 없는 캔버스
    const s = new CSSStyleSheet(); // CSP는 <style>을 막지만 이 방식은 막지 않는다
    s.replaceSync('body > * { visibility: hidden } .jca-export { visibility: visible; position: fixed; z-index: 9999; inset: 0 auto auto 0; width: ' + w + 'px; border: 0; border-radius: 0 }');
    document.adoptedStyleSheets.push(s);
    fig.querySelector(".jca-frame").classList.add("jca-export");
    await document.fonts.ready;
    return { w, h, total: p.total, fps: p.scene.fps, still: p.stillFrame, ranges: p.ranges.map((r, i) => ({ ...r, label: p.scene.sequences[i].label })) };
  })()`);
  if (!info) throw new Error(`데모 첫 화면에 장면 ${scene}이 없거나 캔버스 ${canvas}가 없습니다.`);
  const frame = async (n) => {
    // 1px보다 작게 움직인 것을 Chrome이 다시 칠하지 않아 앞 프레임의 가장자리가 남는다. 껐다 켜서 모두 새로 칠한다.
    await page.evaluate(`(() => { __jca.render(${n}); const f = document.querySelector(".jca-export"); f.style.display = "none"; f.getBoundingClientRect(); f.style.display = ""; })()`);
    return page.shot({ x: 0, y: 0, width: info.w, height: info.h });
  };
  return { ...info, frame };
}
