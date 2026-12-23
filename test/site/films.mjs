// Plays the films of the showcase site and finds the files of each scene. test/site.mjs runs it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "../../script/browser.mjs";
import { BASE } from "../../script/site.mjs";

export async function films(chrome, url, pages, html) {
  // Without rendered films the site is still whole; CI has them all and says so.
  const media = JSON.parse(readFileSync(join(root, "dist/site/source/_data/media.json"), "utf8")), all = process.env.MEDIA === "required";
  if (all) { assert.deepEqual(Object.keys(media.films).sort(), ["vertical", "wide"]); assert.equal(Object.keys(media.scenes).length, pages.filter((p) => /^scenes\/./.test(p)).length); }
  for (const [scene, files] of Object.entries(media.scenes)) for (const { path } of files) assert.ok(html(`scenes/${scene}/`).includes(`${BASE.slice(0, -1)}${path}"`), path);
  let count = 0;
  for (const path of ["", "recipes/films/"]) {
    const page = await chrome.open(url + path);
    const r = await page.evaluate(`(async () => { const out = []; for (const v of document.querySelectorAll(".site-film video")) {
      const quiet = v.paused && v.preload === "none" && v.readyState === 0 && !v.autoplay && v.controls; v.muted = true; v.textTracks[0].mode = "showing"; await v.play();
      for (let i = 0; i < 100 && !(v.currentTime > 0.3 && v.textTracks[0].cues?.length); i++) await new Promise((ok) => setTimeout(ok, 50));
      const poster = new Image(); poster.src = v.poster; await poster.decode(); v.pause();
      out.push({ quiet, plays: v.currentTime > 0.3, cues: v.textTracks[0].cues?.length ?? 0, ends: v.textTracks[0].cues?.[v.textTracks[0].cues.length - 1].endTime - v.duration, same: Math.abs(v.videoWidth / v.videoHeight - poster.width / poster.height) < 0.01 && Math.abs(v.videoWidth / v.videoHeight - v.width / v.height) < 0.01 });
    } return out; })()`);
    for (const v of r) assert.ok(v.quiet && v.plays && v.cues > 10 && Math.abs(v.ends) < 0.2 && v.same, JSON.stringify(v));
    assert.deepEqual([...page.blocked, ...page.errors], []);
    count += r.length; await page.close();
  }
  assert.ok(!all || count === 3, `${count} films`);
  return `${count} films, files of ${Object.keys(media.scenes).length} scenes`;
}
