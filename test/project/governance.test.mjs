// Community files, the agent entry point, versions, translations, cited decisions and what may be public.
import assert from "node:assert/strict";
import { test } from "node:test";
import { exists, files, lines, read } from "./files.mjs";

const REPORT = "https://github.com/modootoday/jekyll-component-assistant/security/advisories/new";
const pkg = JSON.parse(read("package.json"));

test("AGENTS.md is short, imported by CLAUDE.md, and names only what exists", () => {
  const agents = read("AGENTS.md");
  assert.ok(Buffer.byteLength(agents) <= 4096, `${Buffer.byteLength(agents)} bytes`);
  assert.equal(read("CLAUDE.md"), "@AGENTS.md\n");
  const commands = agents.match(/```sh\n([\s\S]*?)```/)[1].trim().split("\n");
  for (const c of commands) {
    const [head, ...args] = c.split(" ");
    if (head === "npm") assert.ok(pkg.scripts[args[0] === "run" ? args[1] : args[0]], c);
    else if (head === "node") assert.ok(exists(args[0]), c);
    else if (head.includes("/")) assert.ok(exists(head), c);
    else assert.equal(head, "bundle", c);
  }
  const paths = [...agents.matchAll(/`([\w.-]+(?:\/[\w.-]+)*\/[\w.-]*)`/g)].map((m) => m[1]);
  assert.ok(paths.length > 5);
  assert.deepEqual(paths.filter((p) => !exists(p)), []);
});

test("community files exist and point at private reporting", () => {
  for (const f of ["SECURITY.md", "CODE_OF_CONDUCT.md", ".github/ISSUE_TEMPLATE/config.yml"]) assert.ok(read(f).includes(REPORT), f);
  for (const f of ["CONTRIBUTING.md", "RELEASING.md", "CHANGELOG.md", ".github/pull_request_template.md"]) assert.ok(exists(f), f);
});

test("the main ruleset requires a check that waits for every CI job", () => {
  const rules = JSON.parse(read(".github/rulesets/main.json")).rules;
  const [{ context }] = rules.find((r) => r.type === "required_status_checks").parameters.required_status_checks;
  const jobs = [...read(".github/workflows/ci.yml").split("\njobs:\n")[1].matchAll(/^  (\w+):\n    name: (.+)$/gm)].map((m) => ({ id: m[1], name: m[2] }));
  const gate = jobs.find((j) => j.name === context);
  assert.ok(gate, `ci.yml has no job named ${context}`);
  const needs = read(".github/workflows/ci.yml").match(/^    needs: \[(.+)\]$/m)[1].split(", ");
  assert.deepEqual(needs, jobs.filter((j) => j !== gate).map((j) => j.id));
});

test("the version is the same everywhere", () => {
  for (const f of files.filter((f) => f.startsWith("assets/jca/"))) assert.ok(read(f).includes(`/*! ${pkg.name} ${pkg.version} |`), f);
});

test("nothing a strict CSP blocks is written into the pages or the engine", () => {
  // The browser checks catch what runs on the demo; this also covers branches the demo does not reach.
  const inline = /\sstyle\s*=|<style\b|\son[a-z]+\s*=\s*["']|javascript:|(?:src|href)="data:|<script(?![^>]*(?:\ssrc=|type="application\/json"))/i;
  const sinks = /innerHTML|outerHTML|insertAdjacentHTML|document\.write|cssText|setAttribute\(\s*["']style|\beval\(|new Function/;
  const markup = files.filter((f) => /\.html$/.test(f)), scripts = files.filter((f) => /^(docs\/)?assets\/.*\.js$/.test(f));
  assert.ok(markup.length > 4 && scripts.length > 0);
  assert.deepEqual([...markup.filter((f) => inline.test(read(f))), ...scripts.filter((f) => sinks.test(read(f)))], []);
});

test("no npm dependencies", () => {
  assert.deepEqual(Object.keys(pkg).filter((k) => /dependencies/i.test(k)), []);
});

test("READMEs are short and have the same shape", () => {
  // Heading levels, table rows and code fences, in order: a section, row or example added to one is missing in the other.
  const shape = (f) => read(f).split("\n").flatMap((l) => l.match(/^(#+ |\||```\w*)/)?.[1].trim() ?? []);
  assert.deepEqual(shape("README.ko.md"), shape("README.md"));
  for (const f of ["README.md", "README.ko.md"]) assert.ok(lines(f) <= 150, f);
});

test("every cited decision is a document in .spec/", () => {
  const missing = files.flatMap((f) => [...read(f).matchAll(/\badr:jca\/(\d{14})\b/g)].map((m) => [f, m[1]]))
    .filter(([, id]) => !files.some((d) => d.startsWith(`.spec/adr/${id}-`)));
  assert.deepEqual(missing, []);
});

test("public files hold no local paths or email addresses", () => {
  const local = /[\s`'"(=]\/(?:home|Users|root)\/|\b[A-Z]:\\\w|file:\/\/|[\w.+-]+@[\w-]+(?:\.[a-z]{2,})+\b/;
  // spec.toml holds the same patterns for `spec guard`.
  assert.deepEqual(files.filter((f) => f !== "spec.toml").flatMap((f) => { const m = read(f).match(local); return m ? [`${f}: ${m[0].trim()}`] : []; }), []);
});
