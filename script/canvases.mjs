// Reads _data/jca/canvases.yml. One canvas per line; only the values the tools use are taken.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { root } from "./browser.mjs";

const lines = readFileSync(join(root, "_data/jca/canvases.yml"), "utf8").matchAll(/^(\w+):(.*)layout: (wide|compact), size: \[(\d+), (\d+)\], text: ([\d.]+)\}/gm);
/** By name: the layout, export size, smallest text, and whether there is room for captions */
export const canvases = Object.fromEntries([...lines].map(([, name, more, layout, w, h, text]) => [name, { layout, size: `${w}×${h}`, text: +text, captions: more.includes("band:") }]));
export const scenes = readdirSync(join(root, "_data/jca/scenes")).map((f) => f.replace(/\.yml$/, "")).sort();
