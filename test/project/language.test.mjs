// Everything is in English (adr:jca/20261223074716). Korean stays only where it is a translation or the thing being handled.
import assert from "node:assert/strict";
import { test } from "node:test";
import { files, read } from "./files.mjs";

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\ua960-\ua97f\uac00-\ud7ff]/;
const OWNER = "\ubaa8\ub450\uc758\uc624\ub298"; // the owner's name in Korean
const TEXT = /\.(md|yml|yaml|json|toml|html|css|m?js|txt|rb)$|(^|\/)(LICENSE|Gemfile|\.[\w-]+)$|^script\/hooks\//;
// path: the lines that may hold Korean
const ALLOWED = {
  "README.ko.md": /./,
  "README.md": /^English \||\[MIT\]\(LICENSE\)/,
  LICENSE: new RegExp(OWNER),
  "_data/jca/labels.yml": /^ko: /,
  "_data/jca/services.yml": /^ {4}ko: /,
  "assets/jca/state.js": /^const INITIALS = /,
  "test/project/state.test.mjs": /type|keystrokes/,
  "test/small.mjs": /^ {2}\[|assert|for \(const part/,
};
const plain = (line) => line.replace(/https:\/\/www\.law\.go\.kr\/[^\s)]+/g, ""); // Korean law has Korean addresses

test("Korean appears only in translations and in what handles Korean", () => {
  const found = files.filter((f) => TEXT.test(f)).flatMap((f) => read(f).split("\n").map((l, i) => [f, i + 1, plain(l)]))
    .filter(([f, , l]) => HANGUL.test(l) && !ALLOWED[f]?.test(l)).map(([f, n, l]) => `${f}:${n} ${l.trim().slice(0, 60)}`);
  assert.deepEqual(found, [], "write it in English, or add the place to ALLOWED with the ADR");
});

test("every listed place still holds Korean", () => {
  assert.deepEqual(Object.keys(ALLOWED).filter((f) => !HANGUL.test(read(f))), [], "remove from ALLOWED");
});
