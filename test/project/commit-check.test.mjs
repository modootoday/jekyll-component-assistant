import assert from "node:assert/strict";
import { test } from "node:test";
import { footers, problems } from "../../script/commit-check.mjs";

const KIT = ["assets/jca/jca.js"], TOOL = ["script/render.mjs"], RULES = [".github/rulesets/main.json"];
const DECISIONS = [".spec/adr/20261222233348-governance.adr.md"], REFS = "\n\nRefs: adr:jca/20261222233348";

test("commits that pass", () => {
  for (const [message, files] of [
    ["feat(scene): add the upload scene" + REFS, KIT],
    ["refactor(engine)!: rename stateAt" + REFS, KIT],
    ["ci: require another check" + REFS, RULES],
    ["chore: tidy", TOOL],
    ["refactor: split the engine\n\nWhy.\n\nChangelog: none", KIT],
    ["docs: explain zoom\n\nChangelog: Explain zoom.\nRefs: adr:jca/20261222233348\nCo-Authored-By: A <a>", ["README.md"]],
  ]) assert.deepEqual(problems(message, files, DECISIONS), [], message);
});

test("commits that fail", () => {
  for (const [message, files, want] of [
    ["update things", TOOL, /not a Conventional Commit/],
    ["feature: x", TOOL, /not a Conventional Commit/],
    ["refactor: split the engine", KIT, /add Changelog/],
    ["docs: explain zoom", ["README.ko.md"], /add Changelog/],
    ["fix: x\n\nChangelog:", KIT, /footer is empty/],
    ["fix: x\n\nRefs: issue 3", KIT, /not a spec id/],
    ["feat: add the upload scene", KIT, /needs its decision/],
    ["fix(scene)!: rename still", KIT, /needs its decision/],
    ["ci: require another check", RULES, /needs its decision/],
    ["fix: x\n\nRefs: adr:jca/missing", KIT, /commit the decision first/],
  ]) assert.match(problems(message, files, DECISIONS).join("\n"), want, message);
});

test("footers are read from the last paragraph and continue over lines", () => {
  assert.deepEqual(footers("a: b\n\nChangelog: one\n  two\nRefs: adr:x/1"), [["Changelog", "one two"], ["Refs", "adr:x/1"]]);
  assert.deepEqual(footers("a: b\n\nplain text"), []);
  assert.deepEqual(footers("Changelog: only a subject"), []);
});
