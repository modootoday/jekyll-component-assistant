// Checks commit messages against the rules the generated CHANGELOG relies on (CONTRIBUTING, Commits and the changelog).
//   node script/commit-check.mjs [RANGE...]   git rev-list arguments; default: the commits not on the upstream
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SUBJECT = /^(feat|fix|perf|refactor|docs|test|ci|chore|build|style|revert)(\([\w./-]+\))?!?: \S/;
const LISTED = /^(feat|fix|perf)\b|^[a-z]+(\([^)]*\))?!:/;
const SHIPPED = /^(_data\/jca\/|_includes\/jca\/|assets\/jca\/|README[^/]*\.md$|LICENSE$)/;
const TEXT = ["Changelog", "Migration", "Deprecated", "Removed"];
const LISTS = ["Changelog", "Deprecated", "Removed", "BREAKING CHANGE"];
const DECIDED = /^feat\b|^[a-z]+(\([^)]*\))?!:/; // types that need a decision (adr:jca/20261222234527)
const REF = /^(adr|audit|research|sot|plan|change):[\w./-]+$/;
const FOOTER = /^([\w-]+|BREAKING CHANGE):(?: (.*))?$/;

/** [token, value] pairs of the last paragraph when it is made of footers; an unmatched line continues the one before. */
export function footers(message) {
  const paragraphs = message.trim().split(/\n\s*\n/);
  const lines = paragraphs.at(-1).split("\n");
  if (paragraphs.length < 2 || !FOOTER.test(lines[0])) return [];
  const out = [];
  for (const line of lines) {
    const m = line.match(FOOTER);
    if (m) out.push([m[1], m[2] ?? ""]);
    else out.at(-1)[1] += ` ${line.trim()}`;
  }
  return out;
}

/** What is wrong with one commit, as sentences; empty when it passes. decisions: the paths under .spec/adr/ in its tree. */
export function problems(message, files, decisions = []) {
  const subject = message.split("\n")[0].trim();
  const foot = footers(message);
  const out = foot.filter(([k, v]) => TEXT.includes(k) && !v.trim()).map(([k]) => `${k}: footer is empty`);
  for (const [, v] of foot.filter(([k]) => k === "Refs")) {
    const bad = v.split(/,\s*/).filter((r) => !REF.test(r));
    if (bad.length) out.push(`Refs: ${bad.join(", ")} is not a spec id`);
  }
  const cited = foot.filter(([k]) => k === "Refs").flatMap(([, v]) => [...v.matchAll(/\badr:jca\/([\w-]+)/g)].map((m) => m[1]));
  for (const id of cited) if (!decisions.some((d) => d.startsWith(`.spec/adr/${id}-`))) out.push(`Refs: adr:jca/${id} is not in .spec/adr/ at this commit: commit the decision first`);
  if (!cited.length && (DECIDED.test(subject) || files.some((f) => f.startsWith(".github/rulesets/"))))
    out.push("a feature, a breaking change or a ruleset change needs its decision: add Refs: adr:jca/<id>");
  if (!SUBJECT.test(subject)) out.push("the subject is not a Conventional Commit (type(scope): text)");
  else if (files.some((f) => SHIPPED.test(f)) && !LISTED.test(subject) && !foot.some(([k]) => LISTS.includes(k)))
    out.push("changes shipped files but the changelog skips its type: add Changelog: <text> or Changelog: none");
  return out;
}

function git(...args) {
  const r = spawnSync("git", ["-c", "core.quotePath=false", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr.trim());
  return r.stdout;
}

function defaultRange() {
  for (const base of ["@{upstream}", "origin/main"]) {
    if (spawnSync("git", ["rev-parse", "--verify", "--quiet", base]).status === 0) return [`${base}..HEAD`];
  }
  return spawnSync("git", ["rev-parse", "--verify", "--quiet", "HEAD"]).status === 0 ? ["HEAD"] : null;
}

function main(args) {
  const range = args.length ? args : defaultRange();
  const shas = range ? git("rev-list", "--no-merges", "--reverse", ...range).split("\n").filter(Boolean) : [];
  const bad = shas.flatMap((sha) => {
    const message = git("log", "-1", "--format=%B", sha);
    const p = problems(message, git("diff-tree", "--root", "--no-commit-id", "--name-only", "-r", sha).split("\n"),
      git("ls-tree", "-r", "--name-only", sha, ".spec/adr/").split("\n"));
    return p.length ? [`${sha.slice(0, 10)} ${message.split("\n")[0]}\n  ${p.join("\n  ")}`] : [];
  });
  if (!bad.length) return console.log(`commit-check: ${shas.length} commits ok`);
  console.error(`commit-check: ${bad.length} of ${shas.length} commits:\n${bad.join("\n")}\n(fix with git commit --amend or git rebase before pushing)`);
  process.exitCode = 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
