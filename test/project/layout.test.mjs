// Size limits (CONTRIBUTING, Project layout): directories, code files, and the gzip size of what sites load.
import assert from "node:assert/strict";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { files, lines, read } from "./files.mjs";

const MAX_FILES = 12, MAX_LINES = 150, MAX_TEST_LINES = 300;
// Standard repository files; one dated record per file; one file per scene (adr:jca/20261223125958)
const FLAT_OK = new Set([".", ".spec/adr", "_data/jca/scenes", "_data/jca/geometry", "docs/scenes"]);
const LONG_OK = {}; // "path": "reason"
// Measured gzip size plus 10 %, rounded up to 128 bytes. Move a cap in the commit that changes the file.
const GZIP_CAPS = { "assets/jca/bar.js": 2304, "assets/jca/jca.js": 1536, "assets/jca/screen.js": 1408, "assets/jca/state.js": 2432 }; // jca.css is built from its parts; test/check.mjs measures it

const limit = (f) => (/\.test\.mjs$|^test\/check\.mjs$/.test(f) ? MAX_TEST_LINES : MAX_LINES);
const code = files.filter((f) => /^(script|assets|test|_includes|docs)\//.test(f) && /\.(m?js|css)$|^script\/hooks\//.test(f));

test("directories hold at most 12 files", () => {
  const count = {};
  for (const f of files) { const d = f.includes("/") ? f.slice(0, f.lastIndexOf("/")) : "."; count[d] = (count[d] ?? 0) + 1; }
  assert.deepEqual(Object.entries(count).filter(([d, n]) => n > MAX_FILES && !FLAT_OK.has(d)), [], "group these files by context");
});

test("code files are short", () => {
  assert.ok(code.length > 5);
  const long = code.filter((f) => lines(f) > limit(f) && !LONG_OK[f]).map((f) => `${f}: ${lines(f)} > ${limit(f)}`);
  assert.deepEqual(long, [], "split by responsibility, or add a reason to LONG_OK");
  assert.deepEqual(Object.keys(LONG_OK).filter((f) => !code.includes(f) || lines(f) <= limit(f)), [], "remove from LONG_OK");
});

test("shipped JavaScript stays under its gzip caps", () => {
  assert.deepEqual(files.filter((f) => /^assets\/jca\/.*\.js$/.test(f)).sort(), Object.keys(GZIP_CAPS).sort(), "one cap per file");
  const over = Object.entries(GZIP_CAPS).map(([f, cap]) => [f, gzipSync(read(f), { level: 9 }).length, cap]).filter(([, n, cap]) => n > cap);
  assert.deepEqual(over, []);
});
