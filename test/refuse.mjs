// 규칙을 어긴 장면을 넣은 작은 사이트를 따로 빌드해, 키트가 그림 대신 오류를 보이는지 본다.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { root } from "../script/browser.mjs";

const scene = readFileSync(join(root, "_data/jca/scenes/talk.yml"), "utf8");
const edit = (from, to) => { assert.ok(scene.match(from), `talk.yml에 ${from}이 없음`); return scene.replace(from, to); };
const CASES = {
  unknown: [edit(/^explains: \w+/m, "explains: nobody"), "services.yml에 없습니다"],
  undated: [edit(/^as_of:.*$/m, ""), "as_of가 필요합니다"],
  promote: [edit(/^explains:/m, "purpose: promote\nexplains:"), "홍보하는 장면"],
  purpose: [edit(/^explains:/m, "purpose: sell\nexplains:"), "모르는 용도"],
};

export async function refusals() {
  const dir = mkdtempSync(join(tmpdir(), "jca-refuse-"));
  try {
    for (const f of ["_data", "_includes", "_config.yml", "Gemfile", "Gemfile.lock"]) cpSync(join(root, f), join(dir, f), { recursive: true });
    for (const [name, [text]] of Object.entries(CASES)) writeFileSync(join(dir, `_data/jca/scenes/${name}.yml`), text);
    for (const name of ["talk", ...Object.keys(CASES)]) writeFileSync(join(dir, `${name}.html`), `---\n---\n{% include jca/scene.html scene="${name}" %}`);
    // 다른 검사가 함께 돌고 있어서 기다리는 동안 막지 않는 방식으로 부른다. 명령은 고정 문자열이다.
    // CI의 gem 위치는 저장소의 .bundle/config에 있으므로 Bundler에는 저장소의 Gemfile을 알려 준다.
    const [code, log] = await new Promise((ok) => {
      let out = "";
      const child = spawn("bundle exec jekyll build --safe --quiet", { cwd: dir, shell: true, env: { ...process.env, BUNDLE_GEMFILE: join(root, "Gemfile") } });
      child.stdout.on("data", (d) => (out += d)); child.stderr.on("data", (d) => (out += d));
      child.on("close", (c) => ok([c, out]));
    });
    assert.equal(code, 0, log);
    const html = (name) => readFileSync(join(dir, `_site/${name}.html`), "utf8");
    assert.ok(html("talk").includes("jca-notice") && !html("talk").includes("jca-error"));
    for (const [name, [, why]] of Object.entries(CASES)) assert.ok(html(name).includes(why) && !html(name).includes("<figure"), `${name}: ${html(name).slice(0, 200)}`);
    return `${Object.keys(CASES).length}가지`;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
