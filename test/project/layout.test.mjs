// Size limits (CONTRIBUTING, Project layout): directories, code files, and the gzip size of what sites load.
import assert from "node:assert/strict";
import { test } from "node:test";
import { gzipSync } from "node:zlib";
import { files, lines, read } from "./files.mjs";

const MAX_FILES = 12, MAX_LINES = 150, MAX_TEST_LINES = 300;
const FLAT_OK = new Set([".", ".spec/adr"]); // standard repository files; one dated record per file
const LONG_OK = {
  "assets/jca/jca.js": "one file that sites copy and load without a bundler",
};
// Measured gzip size plus 10 %, rounded up to 128 bytes. Move a cap in the commit that changes the file.
const GZIP_CAPS = { "assets/jca/jca.css": 3456, "assets/jca/jca.js": 3712, "assets/jca/scenes.css": 768 };

const limit = (f) => (/\.test\.mjs$|^test\/check\.mjs$/.test(f) ? MAX_TEST_LINES : MAX_LINES);
const code = files.filter((f) => /^(script|assets|test)\//.test(f) && /\.(m?js|css)$|^script\/hooks\//.test(f));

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

test("shipped CSS and JavaScript stay under their gzip caps", () => {
  assert.deepEqual(files.filter((f) => /^assets\/jca\/.*\.(js|css)$/.test(f)).sort(), Object.keys(GZIP_CAPS).sort(), "one cap per file");
  const over = Object.entries(GZIP_CAPS).map(([f, cap]) => [f, gzipSync(read(f), { level: 9 }).length, cap]).filter(([, n, cap]) => n > cap);
  assert.deepEqual(over, []);
});
