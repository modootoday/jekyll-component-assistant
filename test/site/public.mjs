// The public site beside the files that were handed over (adr:jca/20261223213125). test/site.mjs <address> runs it.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { built } from "../../script/site.mjs";

const get = async (url) => { const r = await fetch(url, { cache: "no-store" }); return { status: r.status, body: Buffer.from(await r.arrayBuffer()) }; };

/** Waits until the address serves the built commit, as caches may keep the last one for a while, then compares every file. */
export async function samePublic(url, minutes = 5) {
  const own = (f) => readFileSync(join(built, f)), files = readdirSync(built, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(built.length).replaceAll("\\", "/"));
  const end = Date.now() + minutes * 60000, commit = own("commit.txt").toString().trim();
  let left = files, seen;
  for (let n = 0; ; n++) {
    seen = (await get(`${url}commit.txt?try=${n}`)).body.toString().trim();
    if (seen === commit) {
      const wrong = [];
      for (let i = 0; i < left.length; i += 12) await Promise.all(left.slice(i, i + 12).map(async (f) => { const r = await get(url + encodeURI(f)); if (r.status !== 200 || !r.body.equals(own(f))) wrong.push(f); }));
      left = wrong;
      if (!left.length) break;
    }
    if (Date.now() > end) break;
    await new Promise((ok) => setTimeout(ok, 10000));
  }
  assert.equal(seen, commit);
  assert.deepEqual(left, [], "files that differ");
  assert.equal((await get(`${url}no-such-page/`)).status, 404);
  return `${files.length} files of ${commit.slice(0, 7)}`;
}
