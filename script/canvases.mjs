// _data/jca/canvases.yml을 읽는다. 한 줄에 캔버스 하나이고, 도구가 쓰는 값만 꺼낸다.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { root } from "./browser.mjs";

const lines = readFileSync(join(root, "_data/jca/canvases.yml"), "utf8").matchAll(/^(\w+):(.*)layout: (wide|compact), size: \[(\d+), (\d+)\], text: ([\d.]+)\}/gm);
/** 이름마다 배치, 뽑는 크기, 가장 작은 글자, 자막 자리가 있는지 */
export const canvases = Object.fromEntries([...lines].map(([, name, more, layout, w, h, text]) => [name, { layout, size: `${w}×${h}`, text: +text, captions: more.includes("band:") }]));
export const scenes = readdirSync(join(root, "_data/jca/scenes")).map((f) => f.replace(/\.yml$/, "")).sort();
