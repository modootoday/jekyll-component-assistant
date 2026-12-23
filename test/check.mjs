// 완료 기준 검사. node test/check.mjs  (Jekyll 빌드와 헤드리스 Chrome을 쓴다)
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { keystrokes } from "../assets/jca/jca.js";
import { buildSite, launch, root, serve, stage } from "../script/browser.mjs";

const SCENE = "new-project", THEMES = ["default", "chatgpt"], SCHEMES = ["light", "dark"];
const hash = (b) => createHash("sha256").update(b).digest("hex");
let failed = 0;
const check = async (name, run) => {
  const t = Date.now();
  try { const note = await run(); console.log(`통과  ${name}${note ? `: ${note}` : ""} (${Date.now() - t}ms)`); }
  catch (e) { failed++; console.error(`실패  ${name}\n      ${e.message.replaceAll("\n", "\n      ")}`); }
};
const pin = (width) => `(() => { const s = new CSSStyleSheet(); s.replaceSync("body > * { visibility: hidden } .pin { visibility: visible; position: fixed; inset: 0 auto auto 0; width: ${width}px; border: 0; border-radius: 0 }"); document.adoptedStyleSheets.push(s); })()`;

await check("한글 입력 순서", () => {
  assert.deepEqual(keystrokes("블로 a"), ["ㅂ", "브", "블", "블ㄹ", "블로", "블로 ", "블로 a"]);
});
await check("플러그인 없이 빌드(github-pages 232, --safe)", () => {
  buildSite();
  assert.match(readFileSync(join(root, "Gemfile.lock"), "utf8"), /github-pages \(232\)/);
  const html = readFileSync(join(root, "_site/index.html"), "utf8");
  assert.ok(html.includes('data-jca-scene="new-project"') && !html.includes("jca-error"));
});

const site = await serve(join(root, "_site"));
// 재생 검사는 창을 따로 쓴다. 뒤에 가려진 탭은 requestAnimationFrame이 멈춘다.
const [a, b, c] = await Promise.all([launch(), launch(), launch()]);
try {
  await Promise.all([
    check("장면 데이터: 동작이 단계 안에서 끝나고 좌표가 요소 안에 있다", async () => {
      const page = await a.open(`${site.url}/`, { width: 600, height: 500 });
      await stage(page, SCENE, "default");
      const bad = await page.evaluate(`(() => {
        const out = [], { scene, items, ranges } = __jca;
        for (const s of scene.sequences) for (const x of s.actions) {
          if (x.fromFrame + x.durationInFrames > s.durationInFrames - 1) out.push(s.name + "/" + x.action + "가 단계 안에서 끝나지 않음");
          if (x.action === "zoom") { if (!scene.views[x.target]) out.push(x.target + " 보기 없음"); }
          else if (!items.has(x.target)) out.push(x.target + " 요소 없음");
        }
        if (!ranges.some((r) => r.name === scene.still)) out.push("still 단계 없음");
        __jca.render(ranges.at(-1).last);
        for (const [id, v] of Object.entries(scene.views)) {
          const w = 480 / v.scale / 2, h = 360 / v.scale / 2;
          if (v.x < w || v.x > 480 - w || v.y < h || v.y > 360 - h) out.push(id + " 보기가 화면 밖");
        }
        for (const [id, t] of Object.entries(scene.targets)) {
          const r = items.get(id)?.getBoundingClientRect();
          if (!r || t.x < r.left || t.x > r.right || t.y < r.top || t.y > r.bottom) out.push(id + " 좌표가 요소 밖");
        }
        return out;
      })()`);
      assert.deepEqual(bad, []);
    }),

    ...THEMES.map((theme, i) => check(`같은 프레임은 같은 이미지: ${theme}`, async () => {
      // 서로 다른 Chrome에서 한 번은 앞에서부터, 한 번은 뒤에서부터 찍는다. 이전 프레임에 기대는 코드가 있으면 달라진다.
      const run = async (chrome, reverse) => {
        const page = await chrome.open(`${site.url}/`, { width: 600, height: 500, scheme: SCHEMES[i] });
        const s = await stage(page, SCENE, theme);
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

    ...[["light", 480], ["dark", 480], ["light", 283], ["dark", 343]].map(([scheme, width]) => check(`Liquid 정지 화면과 재생 프레임이 픽셀까지 같다: ${scheme} ${width}px`, async () => {
      const [off, on] = await Promise.all([a.open(`${site.url}/stills.html`, { scheme, js: false }), b.open(`${site.url}/stills.html`, { scheme })]);
      await Promise.all([off.evaluate(pin(width)), on.evaluate(pin(width))]);
      const n = await off.evaluate(`document.querySelectorAll(".jca-frame").length`);
      assert.equal(n, THEMES.length * 3);
      const shots = new Set();
      for (let i = 0; i < n; i++) {
        const show = `document.querySelectorAll(".jca-frame").forEach((f, i) => f.classList.toggle("pin", i === ${i}))`;
        await off.evaluate(show);
        await on.evaluate(`(async () => { ${show}; const { getPlayer } = await import("/assets/jca/jca.js"); const p = getPlayer(document.querySelectorAll("figure.jca")[${i}]); p.render(0); p.render(p.stillFrame); })()`);
        const clip = { x: 0, y: 0, width, height: Math.floor(width * 0.75) };
        const [p, q] = (await Promise.all([off.shot(clip), on.shot(clip)])).map(hash);
        assert.equal(p, q, `${i}번째 정지 화면이 다름`);
        shots.add(p);
      }
      assert.equal(shots.size, n);
    })),

    check("엄격한 CSP에서 막히는 것이 없다", async () => {
      const seen = [];
      for (const [path, js] of [["/", true], ["/", false], ["/stills.html", true], ["/stills.html", false]]) {
        const page = await c.open(`${site.url}${path}`, { js });
        if (js) await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); for (const f of document.querySelectorAll("figure.jca")) { const p = getPlayer(f); for (let i = 0; i < p.total; i++) p.render(i); p.goto(0); } })()`);
        const size = await page.evaluate(`[...document.querySelectorAll(".jca-stage")].map((s) => s.offsetHeight > 200 && getComputedStyle(s).getPropertyValue("--x") !== "")`);
        assert.ok(size.length >= 2 && size.every(Boolean), `${path} 화면 크기나 커서 값이 없음`);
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
      const r = await page.evaluate(`[...document.querySelectorAll("figure.jca")].map((f) => ({ text: f.querySelector("[data-jca-value]").textContent, h: f.querySelector(".jca-dialog").getBoundingClientRect().height, controls: !!f.querySelector("button"), steps: f.querySelectorAll("li").length }))`);
      assert.equal(r.length, 2);
      for (const f of r) { assert.equal(f.text, "블로그 도우미"); assert.ok(f.h > 200); assert.equal(f.controls, false); assert.equal(f.steps, 3); }
    }),

    ...[315, 320, 375].map((width) => check(`${width}px 폭에서 넘치지 않는다`, async () => {
      const page = await b.open(`${site.url}/`, { width, height: 800 });
      const r = await page.evaluate(`(() => {
        const over = [];
        document.querySelectorAll("figure.jca").forEach((f) => {
          const box = f.querySelector(".jca-stage").getBoundingClientRect();
          const inside = (el, r) => { const e = el.getBoundingClientRect(); if (e.width && (e.left < r.left - .5 || e.right > r.right + .5 || e.bottom > r.bottom + .5)) over.push(el.className || el.textContent); };
          f.querySelectorAll(".jca-side, .jca-main, .jca-dialog").forEach((p) => p.querySelectorAll("span, b, svg").forEach((el) => inside(el, p.getBoundingClientRect())));
          f.querySelectorAll(".jca-composer > span").forEach((el) => { if (el.getBoundingClientRect().right > el.parentNode.querySelector("b").getBoundingClientRect().left) over.push("composer"); });
          f.querySelectorAll("button").forEach((el) => inside(el, f.getBoundingClientRect()));
          // 확대한 화면에서도 커서와 입력한 글자는 보여야 한다
          f.querySelectorAll(".jca-value, .jca-cursor svg").forEach((el) => inside(el, box));
          if (f.querySelector(".jca-controls").offsetHeight > 50 || f.querySelector(".jca-controls").scrollWidth > f.clientWidth) over.push("조작 단추 줄바꿈");
        });
        const hint = [...document.querySelectorAll(".jca-hint > span")].map((e) => Math.round(e.getClientRects()[0].height / new DOMMatrix(getComputedStyle(e.closest(".jca-camera")).transform).a / parseFloat(getComputedStyle(e).lineHeight)));
        return { scroll: document.documentElement.scrollWidth, over, hint, font: getComputedStyle(document.querySelector(".jca-row")).fontSize, scale: new DOMMatrix(getComputedStyle(document.querySelector(".jca-camera")).transform).a };
      })()`);
      assert.ok(r.scroll <= width, `문서 폭 ${r.scroll}`);
      assert.deepEqual(r.over, []);
      assert.deepEqual(r.hint, [2, 2]);
      const px = parseFloat(r.font) * r.scale;
      assert.ok(px >= 12, `화면 속 글자 ${px}px`);
      return `화면 속 글자 ${px.toFixed(1)}px`;
    })),

    ...SCHEMES.map((scheme) => check(`글자 대비 4.5:1 이상: ${scheme}`, async () => {
      const page = await a.open(`${site.url}/`, { scheme });
      const r = await page.evaluate(`(() => {
        const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
        const pairs = [["fg", "bg"], ["fg", "side"], ["fg", "panel"], ["fg", "soft"], ["sub", "bg"], ["sub", "side"], ["sub", "panel"], ["sub", "soft"], ["on-solid", "solid"]];
        return [...document.querySelectorAll("figure.jca")].flatMap((f) => { const s = getComputedStyle(f), v = (n) => s.getPropertyValue("--jca-" + n).trim(); return pairs.map(([x, y]) => { const [p, q] = [lum(v(x)), lum(v(y))].sort((m, n) => n - m); return [f.dataset.jcaTheme + " " + x + "/" + y, +((p + .05) / (q + .05)).toFixed(2)]; }); });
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
      const until = async (ok) => { for (const t = Date.now(); ; await wait(50)) { const s = await get(); if (ok(s) || Date.now() - t > 20000) return s; } };
      assert.equal((await get()).playing, false); // 저절로 재생하지 않는다
      await key("Tab", 9); await key("Tab", 9);
      assert.equal((await get()).focus, "jca-play");
      const began = Date.now(); await key("Enter", 13, "\r");
      const p1 = await until((s) => s.frame > 3);
      assert.ok(p1.playing && p1.frame > 3 && p1.frame <= ((Date.now() - began) * 30) / 1000 + 1, JSON.stringify(p1)); // 30fps보다 빠르지 않다
      await key(" ", 32, " ");
      const p2 = await get(); await wait(200);
      assert.equal(p2.playing, false); assert.equal((await get()).frame, p2.frame);
      await key("ArrowRight", 39);
      const p3 = await get();
      assert.equal(p3.step, 1); assert.match(p3.status, /2\/3/);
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
      const seen = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); window.p = getPlayer(document.querySelector("figure.jca")); p.play(); p.render(20); window.seen = []; addEventListener("beforeprint", () => seen.push(p.frame)); return p.stillFrame; })()`);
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
  ]);
} finally {
  await Promise.all([a.close(), b.close(), c.close()]);
  site.close();
}
console.log(failed ? `\n${failed}개 실패` : "\n모두 통과");
process.exitCode = failed ? 1 : 0;
