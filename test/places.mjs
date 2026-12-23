// Parts inside other parts, and the places a menu can open in (adr:jca/20261223124827).
import assert from "node:assert/strict";
import { serve } from "../script/browser.mjs";

// No move, so the scene needs no measured positions.
const SCENE = `title: Places
description: Menus in every place
width: 700
height: 400
fps: 30
still: open
canvas: portrait
cursor: [0.5, 0.5]
name: Assistant
side:
  state: open
  parts:
    - id: chats
      kind: nav
      items:
        - {icon: folder, label: Plain}
        - {id: trip, icon: folder, label: A long name of a chat about a trip, buttons: [{id: edit, icon: pencil}, {id: more, icon: ellipsis, menu: row}]}
        - {icon: folder, label: Below}
    - {id: row, kind: menu, label: Chat, choice: none, options: [{id: rename, label: Rename}, {id: remove, icon: trash, label: Delete}]}
main:
  - {id: top, kind: menu, place: top, choice: none, options: [{id: share, icon: globe, label: Share}]}
  - {id: model, kind: menu, label: How to answer, options: [{id: deep, icon: lightbulb, label: Deep, note: Thinks longer}, {id: fast, icon: zap, label: Fast, note: At once}]}
  - {id: files, kind: files, items: [{id: a, label: a-very-long-name-of-a-file-that-does-not-fit.pdf}, {icon: image, label: another-long-name-of-a-picture.jpg}]}
  - {id: composer, kind: composer, menu: model, files: files, names: ["@Kim", "@R&D <team>"], placeholder: Ask}
over:
  - {id: dialog, kind: dialog, title: New, label: Name, placeholder: Name, hint: Hint, submit: Create, menu: memory}
  - {id: memory, kind: menu, options: [{id: all, icon: layers, label: All chats}, {id: own, icon: lock, label: This project only}]}
right:
  parts:
    - id: page
      kind: page
      title: Settings
      fields: [{id: short, label: Date, value: 8}, {id: long, label: A name that is far too long for half of the page, lines: 3, value: a value}]
      settings: [note, plain]
    - {id: note, kind: setting, label: With a note, note: The note}
    - {id: plain, kind: setting, state: active, label: Without}
sequences:
  - name: open
    label: The menus are open.
    durationInFrames: 60
    actions:
      - {action: set, target: row, state: open, fromFrame: 0, durationInFrames: 4}
      - {action: set, target: top, state: open, fromFrame: 0, durationInFrames: 4}
      - {action: set, target: model, state: open, fromFrame: 0, durationInFrames: 4}
      - {action: set, target: composer, state: ready, fromFrame: 0, durationInFrames: 4}
      - {action: type, target: composer, text: "@R&D <team> ask @Kim now", fromFrame: 4, durationInFrames: 20}
      - {action: mark, target: chats-trip-edit, fromFrame: 30, durationInFrames: 4}
  - name: dialog
    label: The menu of the dialog is open.
    durationInFrames: 60
    actions:
      - {action: set, target: dialog, state: open, fromFrame: 0, durationInFrames: 4}
      - {action: set, target: memory, state: open, fromFrame: 6, durationInFrames: 4}
      - {action: set, target: memory-choice, state: own, fromFrame: 12, durationInFrames: 4}
      - {action: set, target: plain, state: inactive, fromFrame: 12, durationInFrames: 4}
      - {action: set, target: right, state: open, fromFrame: 12, durationInFrames: 4}
`;
const edit = (from, to) => { assert.ok(SCENE.includes(from), from); return SCENE.replace(from, to); };
/** Scenes for the small site, and what the page says about the ones that are wrong */
export const SCENES = {
  places: [SCENE],
  "place-odd": [edit("place: top", "place: middle"), "has the unknown place “middle”"],
  "holds-nothing": [edit("menu: memory", "menu: nowhere"), "There is no part “nowhere” to hold"],
  "menu-nothing": [edit("menu: model", "menu: nowhere"), "There is no part “nowhere” to hold"],
  "setting-odd": [edit("state: active, label: Without", "state: half, label: Without"), "unknown state “half”"],
};
export const PLACES = `---\n---\n<!doctype html><html lang="en"><meta charset="utf-8"><link rel="stylesheet" href="/assets/jca/jca.css"><script type="module" src="/assets/jca/jca.js"></script>
${["open", "dialog"].flatMap((still) => ["wide", "portrait"].flatMap((c) => ["window", "phone"].map((shell) => `{% include jca/scene.html scene="places" still="${still}" canvas="${c}" shell="${shell}" %}`))).join("\n")}</html>`;

const look = `[...document.querySelectorAll("figure.jca")].map((f) => {
  const at = (id) => f.querySelector('[data-jca-id="' + id + '"]'), box = (id) => { const r = at(id).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom, r.width, r.height]; };
  const cam = f.querySelector(".jca-camera").getBoundingClientRect(), k = cam.width / f.querySelector(".jca-camera").offsetWidth, ids = [...f.querySelectorAll("[data-jca-id]")].map((e) => e.dataset.jcaId);
  return { name: [f.dataset.jcaStill, f.dataset.jcaLayout].join(" "), k, cam: [cam.left, cam.top, cam.right, cam.bottom], twice: ids.filter((id, i) => ids.indexOf(id) !== i), box: Object.fromEntries(ids.map((id) => [id, box(id)])),
    names: [...f.querySelectorAll(".jca-name")].map((e) => e.textContent), typed: f.querySelector('[data-jca-value="composer"]').textContent, value: at("page-short").textContent, chosen: [...f.querySelectorAll("[data-jca-chosen]")].map((e) => e.dataset.jcaOption).sort().join(),
    mark: at("chats-trip-edit").hasAttribute("data-jca-mark"), states: ["note", "plain"].map((id) => at(id).dataset.jcaState).join(), boxes: [...f.querySelectorAll(".jca-stage *")].map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y - cam.top, r.width, r.height].map((n) => Math.round(n * 10)).join(); }).join("|") };
})`;

export async function places({ dir }, chrome) {
  const site = await serve(dir);
  try {
    const still = await chrome.open(`${site.url}/places.html`, { js: false, width: 800 }), page = await chrome.open(`${site.url}/places.html`, { width: 800 });
    const drawn = await still.evaluate(look);
    const played = await page.evaluate(`(async () => { const { getPlayer } = await import("/assets/jca/jca.js"); for (const f of document.querySelectorAll("figure.jca")) { const p = getPlayer(f), n = p.frame; p.render(0); p.render(n); } return ${look}; })()`);
    assert.equal(drawn.length, 8);
    for (const [i, r] of drawn.entries()) {
      const { box, cam, k, name } = r, inside = (id, o = cam) => assert.ok(box[id][4] > 0 && box[id][0] >= o[0] - 1 && box[id][1] >= o[1] - 1 && box[id][2] <= o[2] + 1 && box[id][3] <= o[3] + 1, `${name}: ${id} ${box[id]} in ${o}`);
      assert.deepEqual({ ...played[i], boxes: 0 }, { ...r, boxes: 0 }, name);
      assert.equal(played[i].boxes, r.boxes, `${name}: playback differs from the still`);
      assert.deepEqual([r.twice, r.names, r.typed, r.value], [[], ["@R&D <team>", "@Kim"], "@R&D <team> ask @Kim now", "Date8"], name);
      if (name.startsWith("open")) {
        assert.deepEqual([r.mark, r.chosen, r.states], [true, "all,all,deep,deep", "inactive,active"], name);
        for (const id of ["row", "top", "model", "files", "chats-trip-edit", "chats-trip-more"]) inside(id);
        assert.ok(box["chats-trip-edit"][2] <= box["chats-trip-more"][0] + 10 * k && box["chats-trip-more"][2] <= box.side[2], `${name}: the buttons of the row`);
        assert.ok(box.row[1] >= box["chats-trip-more"][3] - 1, `${name}: the menu of the row is below it`);
        assert.ok(box.top[1] >= box["top-button"][3] - 1 && box.top[1] - box["top-button"][3] < 14 * k, `${name}: the menu at the top is under its button`);
        inside("files", box.composer); inside("files-a", box.files);
        assert.ok(box.model[3] <= box.composer[1] + 1, `${name}: the menu covers the composer`);
      } else {
        assert.deepEqual([r.mark, r.chosen, r.states], [false, "deep,deep,own,own", "inactive,inactive"], name);
        for (const id of ["memory", "page", "note", "plain"]) inside(id);
        inside("note", box.page); inside("plain", box.page); inside("note-switch", box.note);
        assert.ok(box.memory[3] <= box["memory-button"][1] + 1, `${name}: the menu covers its button`);
        assert.ok(box["page-long"][5] > 1.4 * box["page-short"][5], `${name}: the long name takes more lines`);
      }
    }
    assert.deepEqual([page.blocked, page.errors], [[], []]); await still.close(); await page.close();
    return `${drawn.length} pictures`;
  } finally { site.close(); }
}
