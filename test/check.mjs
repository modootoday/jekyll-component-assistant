// 완료 기준 검사. node test/check.mjs [pages|frames|stills]로 한 묶음만 돌릴 수 있고, CI는 셋을 동시에 돌린다.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { buildSite, launch, root, serve, stage } from "../script/browser.mjs";
import { measure } from "../script/measure.mjs";
import { canvases, scenes } from "../script/canvases.mjs";
import { VIEW, calm, captioned, examine, titles } from "./quality.mjs";

const SCHEMES = ["light", "dark"], LAYOUTS = ["wide", "compact", "phone"], SHAPES = Object.keys(canvases).length + 2; // 휴대폰 틀은 두 캔버스에서 본다
const CSS_CAP = 10368; // 사이트가 받는 jca.css의 gzip 크기. 장면의 숫자까지 들어 있다
const hash = (b) => createHash("sha256").update(b).digest("hex");
let failed = 0;
const check = async (name, run) => {
  const t = Date.now();
  try { const note = await run(); console.log(`통과  ${name}${note ? `: ${note}` : ""} (${Date.now() - t}ms)`); }
  catch (e) { failed++; console.error(`실패  ${name}\n      ${e.message.replaceAll("\n", "\n      ")}`); }
};
// 창을 따로 여는 무거운 검사. 한꺼번에 열면 서로 느려져서 세 개씩, 코어가 많으면 다섯 개씩 돌린다.
let free = availableParallelism() >= 12 ? 5 : 3;
const queue = [];
const heavy = async (name, run) => {
  if (free) free--; else await new Promise((ok) => queue.push(ok));
  await check(name, run);
  const next = queue.shift();
  next ? next() : free++;
};
const pin = (width) => `(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; inset: 0 auto auto 0; width: ${width}px; border: 0; border-radius: 0 }"); document.adoptedStyleSheets.push(s); })()`;

let total = 0; // canvases.html의 정지 화면 수
await check("플러그인 없이 빌드(github-pages 232, --safe)", () => {
  buildSite();
  assert.match(readFileSync(join(root, "Gemfile.lock"), "utf8"), /github-pages \(232\)/);
  const count = (page) => { const html = readFileSync(join(root, `_site/${page}.html`), "utf8"); assert.ok(!html.includes("jca-error"), html.match(/jca-error.*/)?.[0]); return html.split('<figure class="jca"').length - 1; };
  assert.equal(count("index"), scenes.length);
  const steps = readFileSync(join(root, "_site/index.html"), "utf8").match(/<ol class="jca-steps">.*?<\/ol>/gs).join("").split("<li").length - 1;
  total = count("canvases");
  assert.equal(total, steps * SHAPES);
  const css = gzipSync(readFileSync(join(root, "_site/assets/jca/jca.css")), { level: 9 }).length;
  assert.ok(css <= CSS_CAP, `jca.css ${css} > ${CSS_CAP}`);
  return `jca.css ${css}바이트(gzip)`;
});

const only = process.argv[2], PARTS = ["pages", "frames", "stills"];
if (only && !PARTS.includes(only)) throw new Error(`묶음은 ${PARTS.join(", ")} 가운데 하나입니다.`);
const part = (name, start) => (!only || only === name ? start() : []);
const site = await serve(join(root, "_site"));
// 재생 검사는 창을 따로 쓴다. 뒤에 가려진 탭은 requestAnimationFrame이 멈춘다.
const [a, b, c] = await Promise.all([launch(), launch(), launch()]);
try {
  await Promise.all([
    ...part("pages", () => [
    check("장면 데이터: 동작이 단계 안에서 끝나고 위치가 부품과 맞는다", async () => {
      const page = await a.open(`${site.url}/`), bad = [], track = (x) => (x.key ? "키" : x.action === "move" || x.action === "press" ? `${x.by ?? "person"}의 커서` : x.action + x.target);
      for (const name of scenes) {
        const { scene, ids } = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelector('figure[data-jca-scene="${name}"]')); return { scene: p.scene, ids: [...p.screen.items.keys()] }; })()`);
        for (const s of scene.sequences) {
          for (const id of [...(s.focus ?? []), ...s.actions.map((x) => x.target.replace(/-choice$/, ""))]) if (!ids.includes(id)) bad.push(`${s.name}: ${id} 부품 없음`);
          s.actions.forEach((x, i) => {
            const end = x.fromFrame + x.durationInFrames;
            if (end > s.durationInFrames - 1) bad.push(`${s.name}/${x.action}가 단계 안에서 끝나지 않음`);
            for (const y of s.actions.slice(i + 1)) if (track(x) === track(y) && x.fromFrame < y.fromFrame + y.durationInFrames && y.fromFrame < end) bad.push(`${s.name}: ${x.action}와 ${y.action}가 겹침`);
          });
        }
        assert.ok(scene.sequences.some((s) => s.name === scene.still));
        // 글꼴이 다른 컴퓨터에서도 저장한 위치가 부품 안에 있어야 한다. 숫자가 같은지는 보지 않는다.
        const now = await measure(page, name);
        bad.push(...now.lines);
        for (const layout of LAYOUTS) for (const [step, { parts, hits }] of Object.entries(now.layouts[layout])) {
          const { focus, points } = scene.geometry[layout][step], at = `${name} ${layout} ${step}`;
          for (const [id, [x, y]] of Object.entries(points)) { const b = hits[id]; if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) bad.push(`${at}: 커서가 ${id} 밖`); }
          for (const id of scene.sequences.find((s) => s.name === step).focus ?? []) { const b = parts[id]; if (b[0] < focus[0] - 1 || b[1] < focus[1] - 1 || b[2] > focus[0] + focus[2] + 1 || b[3] > focus[1] + focus[3] + 1) bad.push(`${at}: ${id}가 비추는 상자 밖`); }
        }
        // 누르는 순간 커서가 대상 위에 있고, 대상이 캔버스 안에 보여야 한다. 누른 뒤에 화면이 밀려도 된다.
        bad.push(...await page.evaluate(`(async () => {
          const { getPlayer } = await import("/assets/jca/jca.js"), p = getPlayer(document.querySelector('figure[data-jca-scene="${name}"]')), was = p.figure.dataset.jcaLayout, bad = [];
          for (const layout of ${JSON.stringify(LAYOUTS)}) p.scene.sequences.forEach((s, i) => s.actions.filter((x) => x.action === "press" && !x.key).forEach((x) => {
            p.figure.dataset.jcaLayout = layout; p.figure.dataset.jcaCanvas = layout === "compact" ? "square" : "wide"; p.render(p.ranges[i].first + x.fromFrame);
            const b = p.screen.items.get(x.target).getBoundingClientRect(), c = p.screen.items.get(x.by === "agent" ? "agent" : "pointer").getBoundingClientRect();
            if (c.left < b.left || c.left > b.right || c.top < b.top || c.top > b.bottom) bad.push("${name} " + layout + " " + s.name + ": 누를 때 커서가 " + x.target + " 밖");
            const v = p.figure.querySelector(".jca-stage").getBoundingClientRect(); if (b.left < v.left - 1 || b.right > v.right + 1 || b.top < v.top - 1 || b.bottom > v.bottom + 1) bad.push("${name} " + layout + " " + s.name + ": 누를 때 " + x.target + "가 화면 밖");
          }));
          p.figure.dataset.jcaLayout = was; p.render(p.stillFrame); return bad;
        })()`));
        // 카메라 규칙. 짧은 단계를 잡는지도 본다.
        for (const layout of LAYOUTS) bad.push(...calm(scene, layout).map(([, why]) => `${name} ${layout} ${why}`));
        const short = structuredClone(scene); short.sequences[1].durationInFrames = 30;
        assert.equal(calm(short).length, 1);
      }
      assert.deepEqual(bad, [], "장면이나 부품을 바꿨다면 node script/measure.mjs를 실행하세요");
    }),

    ...[375, 1280].map((width) => check(`일곱 캔버스 모두 비출 상자가 안전 영역에 꽉 찬다: ${width}px`, async () => {
      const page = await a.open(`${site.url}/canvases.html`, { width, js: false });
      const r = await page.evaluate(`[...document.querySelectorAll("figure.jca")].map((f) => {
        const css = getComputedStyle(f.querySelector(".jca-camera")), n = (k) => +css.getPropertyValue("--" + k);
        const s = f.querySelector(".jca-stage").getBoundingClientRect(), c = f.querySelector(".jca-camera").getBoundingClientRect(), u = s.width / n("cw"), k = c.width / n("w") / u;
        const x = (c.left - s.left) / u + n("fx") * k, y = (c.top - s.top) / u + n("fy") * k, w = n("fw") * k, h = n("fh") * k;
        return { name: f.dataset.jcaCanvas + " " + f.dataset.jcaStill, k, shape: Math.abs(s.height / u - n("ch")) < 1, even: c.width > s.width || Math.abs(c.left - s.left - s.right + c.right) < 1, inside: x >= n("sl") - .5 && y >= n("st") - .5 && x + w <= n("cw") - n("sr") + .5 && y + h <= n("ch") - n("sb") - n("band") + .5, full: Math.abs(k - Math.min(n("zoom"), (n("cw") - n("sl") - n("sr")) / n("fw"), (n("ch") - n("st") - n("sb") - n("band")) / n("fh"))) < .01 };
      })`);
      assert.equal(r.length, total);
      assert.deepEqual(r.filter((f) => !f.shape || !f.even || !f.inside || !f.full), []);
      return `배율 ${Math.min(...r.map((f) => f.k)).toFixed(2)}~${Math.max(...r.map((f) => f.k)).toFixed(2)}`;
    })),

    check("엄격한 CSP에서 막히는 것이 없다", async () => {
      const seen = [];
      for (const [path, js] of [["/", true], ["/", false], ["/canvases.html", true], ["/canvases.html", false]]) {
        const page = await c.open(`${site.url}${path}`, { js });
        if (js) await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); for (const f of document.querySelectorAll("figure.jca")) { const p = getPlayer(f); for (let i = 0; i < p.total; i++) p.render(i); p.goto(0); } })()`);
        const size = await page.evaluate(`[...document.querySelectorAll(".jca-stage")].map((s) => s.offsetHeight > 150 && getComputedStyle(s).getPropertyValue("--x") !== "")`);
        assert.ok(size.length >= 1 && size.every(Boolean), `${path} 화면 크기나 커서 값이 없음`);
        seen.push(...page.blocked);
        // 검사가 위반을 실제로 잡는지 일부러 하나 만들어 본다
        const before = page.blocked.length;
        await page.evaluate(`document.body.setAttribute("style", "color: red")`);
        for (let i = 0; i < 20 && page.blocked.length === before; i++) await new Promise((ok) => setTimeout(ok, 50));
        assert.ok(page.blocked.length > before, "CSP 위반을 잡지 못함");
        await page.close();
      }
      assert.deepEqual(seen, []);
    }),

    check("자바스크립트를 꺼도 정지 화면이 보인다", async () => {
      const page = await a.open(`${site.url}/`, { js: false });
      const r = await page.evaluate(`[...document.querySelectorAll('figure[data-jca-scene="new-project"]')].map((f) => ({ text: f.querySelector('[data-jca-value="dialog-field"]').textContent, h: f.querySelector(".jca-dialog").getBoundingClientRect().height, controls: !!f.querySelector("button"), steps: f.querySelectorAll("li").length, icons: [...f.querySelectorAll("svg")].every((i) => i.childElementCount) }))`);
      assert.equal(r.length, 1);
      for (const f of r) { assert.equal(f.text, "블로그 도우미"); assert.ok(f.h > 200); assert.equal(f.controls, false); assert.equal(f.steps, 3); assert.ok(f.icons, "빈 아이콘"); }
    }),

    ...[315, 320, 375].map((width) => check(`${width}px 폭에서 넘치지 않는다`, async () => {
      const page = await b.open(`${site.url}/`, { width, height: 800 });
      const r = await page.evaluate(`(() => {
        const over = [];
        document.querySelectorAll("figure.jca").forEach((f) => {
          const box = f.querySelector(".jca-stage").getBoundingClientRect();
          const inside = (el, r) => { const e = el.getBoundingClientRect(); if (e.width && (e.left < r.left - .5 || e.right > r.right + .5 || e.bottom > r.bottom + .5)) over.push(el.className || el.textContent); };
          f.querySelectorAll(".jca-side, .jca-main, .jca-dialog").forEach((p) => p.querySelectorAll("span, b, svg").forEach((el) => inside(el, p.getBoundingClientRect())));
          f.querySelectorAll(".jca-composer > span").forEach((el) => { const send = el.parentNode.querySelector("b").getBoundingClientRect(); if (send.width && el.getBoundingClientRect().right > send.left) over.push("composer"); });
          f.querySelectorAll("button").forEach((el) => inside(el, f.getBoundingClientRect()));
          // 확대한 화면에서도 커서와 입력한 글자는 보여야 한다
          f.querySelectorAll(".jca-value, .jca-cursor svg").forEach((el) => inside(el, box));
          if (f.querySelector(".jca-controls").offsetHeight > 50 || f.querySelector(".jca-controls").scrollWidth > f.clientWidth) over.push("조작 단추 줄바꿈");
        });
        const small = [...document.querySelectorAll(".jca-row, .jca-answer, .jca-field, .jca-card > p, .jca-task, .jca-line, .jca-command .jca-item")].filter((e) => e.getBoundingClientRect().width).map((e) => parseFloat(getComputedStyle(e).fontSize) * new DOMMatrix(getComputedStyle(e.closest(".jca-camera")).transform).a);
        return { scroll: document.documentElement.scrollWidth, over, px: Math.min(...small) };
      })()`);
      const { px } = r;
      assert.ok(r.scroll <= width, `문서 폭 ${r.scroll}`);
      assert.deepEqual(r.over, []);
      assert.ok(px >= 12, `화면 속 글자 ${px}px`);
      return `화면 속 글자 ${px.toFixed(1)}px`;
    })),

    ...SCHEMES.map((scheme) => check(`글자 대비 4.5:1 이상: ${scheme}`, async () => {
      const page = await a.open(`${site.url}/`, { scheme });
      const r = await page.evaluate(`(() => {
        const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
        const pairs = [["fg", "bg"], ["fg", "side"], ["fg", "panel"], ["fg", "soft"], ["sub", "bg"], ["sub", "side"], ["sub", "panel"], ["sub", "soft"], ["on-solid", "solid"], ["ok", "panel"], ["ok", "ok-soft"], ["accent", "no-soft"], ...["fg", "sub"].flatMap((x) => [[x, "ok-soft"], [x, "no-soft"]])];
        return [...document.querySelectorAll("figure.jca")].flatMap((f) => { const s = getComputedStyle(f), v = (n) => s.getPropertyValue("--jca-" + n).trim(); return pairs.map(([x, y]) => { const [p, q] = [lum(v(x)), lum(v(y))].sort((m, n) => n - m); return [x + "/" + y, +((p + .05) / (q + .05)).toFixed(2)]; }); });
      })()`);
      const low = r.filter(([, c]) => !(c >= 4.5));
      assert.deepEqual(low, []);
      return `가장 낮은 값 ${Math.min(...r.map(([, c]) => c))}`;
    })),

    check("키보드로 재생, 멈춤, 단계 이동", async () => {
      const page = await c.open(`${site.url}/`);
      const key = async (k, code, text) => { for (const type of ["keyDown", "keyUp"]) await page.call("Input.dispatchKeyEvent", { type, key: k, code: k === " " ? "Space" : k, windowsVirtualKeyCode: code, ...(type === "keyDown" && text && { text }) }); };
      const get = () => page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelector("figure.jca")); return { frame: p.frame, playing: p.playing, step: p.step, focus: document.activeElement.className, status: p.status.textContent, last: p.total - 1 }; })()`);
      const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
      // 느린 컴퓨터에서도 같은 결과가 나오게 정한 시간 대신 상태를 기다린다
      const until = async (ok) => { for (const t = Date.now(); ; await wait(50)) { const s = await get(); if (ok(s) || Date.now() - t > 60000) return s; } };
      assert.equal((await get()).playing, false); // 저절로 재생하지 않는다
      for (let i = 0; i < 9 && (await get()).focus !== "jca-play"; i++) await key("Tab", 9);
      assert.equal((await get()).focus, "jca-play");
      const began = Date.now(); await key("Enter", 13, "\r");
      const p1 = await until((s) => s.frame > 3);
      assert.ok(p1.playing && p1.frame > 3 && p1.frame <= ((Date.now() - began) * 30) / 1000 + 1, JSON.stringify(p1)); // 30fps보다 빠르지 않다
      await key(" ", 32, " ");
      const p2 = await get(); await wait(200);
      assert.equal(p2.playing, false); assert.equal((await get()).frame, p2.frame);
      await key("ArrowRight", 39);
      const p3 = await get();
      assert.equal(p3.step, 1); assert.match(p3.status, /2\/4/);
      await key("ArrowLeft", 37); await key("ArrowLeft", 37);
      assert.equal((await get()).step, 0);
      await key("Enter", 13, "\r");
      const end = await until((s) => !s.playing);
      assert.ok(!end.playing && end.frame === end.last && end.focus === "jca-play", JSON.stringify(end));
      assert.deepEqual(page.errors, []);
    }),

    check("움직임 줄이기에서는 정지 화면이 남는다", async () => {
      const page = await a.open(`${site.url}/`, { reduced: true });
      const r = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); const f = document.querySelector("figure.jca"), p = getPlayer(f); p.play(); await new Promise((ok) => setTimeout(ok, 200)); const still = p.frame === p.stillFrame && !p.playing; const play = f.querySelector(".jca-play").hidden; f.querySelector(".jca-prev").click(); return { still, play, step: p.step }; })()`);
      assert.deepEqual(r, { still: true, play: true, step: 1 });
    }),

    check("재생 중에 인쇄해도 A4 한 쪽에 대표 프레임", async () => {
      const page = await b.open(`${site.url}/`, { scheme: "dark" });
      const seen = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); document.querySelectorAll("section:not(:first-of-type)").forEach((e) => e.remove()); window.p = getPlayer(document.querySelector("figure.jca")); p.play(); p.render(20); window.seen = []; addEventListener("beforeprint", () => seen.push(p.frame)); return p.stillFrame; })()`);
      const pdf = Buffer.from((await page.call("Page.printToPDF", { preferCSSPageSize: true, printBackground: false })).data, "base64");
      assert.deepEqual(await page.evaluate("seen"), [seen]);
      mkdirSync(join(root, "dist"), { recursive: true });
      writeFileSync(join(root, "dist/demo-print.pdf"), pdf);
      const text = pdf.toString("latin1");
      const box = text.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);
      assert.ok(Math.abs(box[1] - 595) < 2 && Math.abs(box[2] - 842) < 2, box[0]);
      assert.equal(text.match(/\/Type \/Page\b(?!s)/g).length, 1);
      return "dist/demo-print.pdf";
    }),
    ]),
    ...part("frames", () => [
    ...[["ask-sources", "classic"], ["new-project", "vertical"], ["plan-approve", "wide"], ["fix-test", "wide"]].map(([scene, canvas], i) => heavy(`같은 프레임은 같은 이미지: ${scene}, ${canvas}`, async () => {
      // 서로 다른 Chrome에서 한 번은 앞에서부터, 한 번은 뒤에서부터 찍는다. 이전 프레임에 기대는 코드가 있으면 달라진다.
      const run = async (chrome, reverse) => {
        const page = await chrome.open(`${site.url}/`, { width: 700, height: 700, scheme: SCHEMES[i % 2] });
        const s = await stage(page, scene, canvas, canvases[canvas].layout);
        const out = [];
        for (let k = 0; k < s.total; k++) { const f = reverse ? s.total - 1 - k : k; out[f] = hash(await s.frame(f)); }
        await page.close();
        return out;
      };
      // 창을 새로 연다. 다른 탭과 함께 쓰는 창은 매번 새로 칠해서, 덜 칠해진 프레임을 놓친다.
      const own = await Promise.all([launch(), launch()]);
      const [x, y] = await Promise.all([run(own[0], false), run(own[1], true)]).finally(() => Promise.all(own.map((w) => w.close())));
      const diff = x.flatMap((h, f) => (h === y[f] ? [] : [f]));
      assert.deepEqual(diff, [], `다른 프레임: ${diff}`);
      const kinds = new Set(x).size;
      assert.ok(kinds > 60, `움직임이 ${kinds}가지뿐`); // 멈춘 화면끼리 비교하는 일을 막는다
      return `${x.length}프레임, 서로 다른 화면 ${kinds}가지`;
    })),
    ]),
    ...part("stills", () => [
    Promise.all(SCHEMES.map((scheme) => heavy(`쇼케이스 품질: ${scheme}`, async () => {
      const own = await launch();
      try {
        const page = await own.open(`${site.url}/canvases.html`, { ...VIEW, scheme });
        const all = await page.evaluate(`[...document.querySelectorAll("figure.jca")].map((f) => [f.dataset.jcaScene, f.dataset.jcaCanvas, f.dataset.jcaLayout, f.dataset.jcaStill].join(" "))`);
        for (const s of scenes) for (const c in canvases) assert.ok(all.some((n) => n.startsWith(`${s} ${c} `)), `canvases.html에 ${s} ${c}가 없음`);
        const bad = [], small = [];
        for (let i = 0; i < all.length; i++) { const q = await examine(page, i); bad.push(...q.bad, ...await captioned(page, i, q.canvas)); small.push(...q.texts.map((t) => t.size)); assert.ok(q.texts.length, q.name); }
        assert.deepEqual(bad.map((b) => b.join(" ")), []);
        const cards = await own.open(`${site.url}/films.html`, { js: false }); assert.deepEqual(await titles(cards), []); await cards.close();
        await page.close();
        const sheet = await own.open(`${site.url}/canvases.html`, { width: 1600, scale: 2, js: false, scheme });
        await sheet.evaluate(`(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { max-width: none } section { display: inline-block; vertical-align: top; margin: 0 24px 16px 0 } .demo-pair { display: flex; gap: 12px } .jca { width: calc(var(--cw) * .5px); max-width: none; margin: 0 }"); document.adoptedStyleSheets.push(s); })()`);
        const height = await sheet.evaluate("document.documentElement.scrollHeight");
        mkdirSync(join(root, "dist"), { recursive: true });
        writeFileSync(join(root, `dist/sheet.${scheme}.png`), await sheet.shot({ x: 0, y: 0, width: 1600, height }, true));
        return `${all.length}장, 가장 작은 글자 ${Math.min(...small).toFixed(1)}, dist/sheet.${scheme}.png`;
      } finally { await own.close(); }
    }))).then(() => heavy("일부러 망가뜨리면 품질 검사가 잡는다", async () => {
      const own = await launch();
      const page = await own.open(`${site.url}/canvases.html`, VIEW);
      const first = await page.evaluate(`[...document.querySelectorAll("figure.jca")].findIndex((f) => f.dataset.jcaScene === "new-project")`), last = first + 2; // wide의 press-add와 type-name
      const cases = [
        ["크기", last, ".jca-frame.pin { width: 638px }"], ["초점", first, ".jca-camera { --tx: 200 !important }"], ["초점", first, ".jca-camera { --s: .2 !important }"],
        ["글자", last, ".jca-dialog-title { font-size: 6px !important }"], ["가림", last, ".jca-cursor { --x: 90 !important; --y: 60 !important }"], ["가림", last, ".jca-cursor { --x: 160 !important; --y: 140 !important }"],
        ["잘림", last, ".jca-dialog-title b { margin-left: -90px }"], ["대비", last, ".jca-dialog-title { color: #999 }"], ["대비", first, ".jca-section .jca-icon { color: #bbb }"], ["대비", first, ".jca { --jca-mark: #f0b0a0 !important }"], ["잘림", first, ".jca { --band: 40 !important } .jca-caption { display: grid !important; font-size: 40px } .jca-caption span { font-size: 60px !important; line-height: 1.3 !important }"]];
      try {
        for (const [rule, i, css] of cases) { const { bad } = await examine(page, i, css); assert.ok(bad.some(([r]) => r === rule), `${rule} 검사가 ${css}를 놓침: ${bad}`); }
      } finally { await own.close(); }
      return `${cases.length}가지`;
    })),

    ...[["light", 480], ["light", 283], ["dark", 343]].map(([scheme, width]) => heavy(`Liquid 정지 화면과 재생 프레임이 픽셀까지 같다: ${scheme} ${width}px`, async () => {
      // 창을 따로 연다. 여러 탭이 한 창을 나눠 쓰면 가려진 탭을 찍느라 몇 배 느려진다.
      const own = await Promise.all([launch(), launch()]);
      try {
        const [off, on] = await Promise.all([own[0].open(`${site.url}/canvases.html`, { scheme, js: false }), own[1].open(`${site.url}/canvases.html`, { scheme })]);
        await Promise.all([off.evaluate(pin(width)), on.evaluate(pin(width))]);
        const n = await off.evaluate(`document.querySelectorAll(".jca-frame").length`);
        assert.equal(n, total);
        const shots = new Set();
        for (let i = 0; i < n; i++) {
          const show = `document.querySelectorAll(".jca-frame").forEach((f, i) => f.classList.toggle("pin", i === ${i}))`;
          await off.evaluate(show);
          await on.evaluate(`(async () => { ${show}; const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelectorAll("figure.jca")[${i}]); p.render(0); p.render(p.stillFrame); })()`);
          const height = Math.floor(await off.evaluate(`document.querySelector(".pin").getBoundingClientRect().height`));
          const clip = { x: 0, y: 0, width, height };
          const [p, q] = (await Promise.all([off.shot(clip), on.shot(clip)])).map(hash);
          assert.equal(p, q, `${i}번째 정지 화면이 다름`);
          shots.add(p);
        }
        assert.equal(shots.size, n);
      } finally { await Promise.all(own.map((w) => w.close())); }
    })),
    ]),
  ]);
} finally {
  await Promise.all([a.close(), b.close(), c.close()]);
  site.close();
}
console.log(failed ? `\n${failed}개 실패` : "\n모두 통과");
process.exitCode = failed ? 1 : 0;
