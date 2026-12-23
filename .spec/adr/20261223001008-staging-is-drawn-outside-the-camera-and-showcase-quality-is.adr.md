---
id: adr:jca/20261223001008
title: "Staging is drawn outside the camera, and showcase quality is measured"
status: active
created: 2026-12-23T00:10:08Z
updated: 2026-12-23T02:44:28Z
rel:
  governs: [script/render.mjs, test/check.mjs]
---

# Staging is drawn outside the camera, and showcase quality is measured

## Context

"Showcase quality" has to hold on a phone feed, a slide, a printed page and a 4K video, and the maintainer cannot look at every combination of scene, canvas and scheme. Measured on 2026-12-23, 4:2:0 video damages coloured text badly at small sizes and about half as much at four times the size; neutral text barely suffers (research:jca/20261222235749).

## Decision

**Staging**

- Staging layers are drawn in canvas units, outside the camera, so they keep their size while the interface zooms: `ground` (background and window shadow), `caption` (the step's label in a reserved band), `spotlight`, `pointer`, `keys`, `callout`, `title`. They are built in that order.
- The ground is a soft gradient. The screen has a shadow, and round corners only while the ground shows around it.
- Captions are off by default, because a page lists the steps next to the picture. `captions=true` or `--captions` turns them on. The band's height is canvas data; the camera treats it as unsafe, so a caption never covers the screen's focus. It lies above the canvas's lower safe inset and holds at most two lines, on a rounded plate of its own colour: the interface goes on behind and below it, so a tall canvas has no blank slab under the caption. A canvas without a band refuses captions: `card` is a still for link previews, and with a band its text would fall below the floor.
- A spotlight is `mark` with `spot: true`. It dims the screen around one part and is drawn inside the camera, at a box that `measure.mjs` writes, so that it stays on the part. While it shines, the step's text is what it lights.
- A key is `press` with `key: Enter` or `key: [Ctrl, K]`. The key caps show at the top of the safe area while the press lasts, and not in a phone, which has no keys.
- A title is a card of its own, `_includes/jca/title.html`, not a layer over a scene: it opens a film and each of its scenes, and can stand on a slide.
- The pointer is an arrow in desktop shells and a dot in `phone`. The person's and the agent's pointers differ in shape, not only in colour.
- Steps change by a camera move or a cut. No spins, wipes or tilted text.
- Reduced motion shows the steps as stills. Playback never starts by itself.

**Export**

- `script/render.mjs` takes `--canvas` and `--size` (`1080`, `4k`, `8k`) and renders the same layout at a higher device scale. 4K is the default for `wide`. It writes the H.264 4:2:0 file, one PNG per step, and a WebVTT file made from the step labels. `--master` adds a ProRes 4444 file, because many editors do not open H.264 4:4:4.
- A **film** is data, `_data/jca/films/<name>.yml`: a title and a list of scenes. `script/film.mjs` renders the title cards and the scenes side by side, joins them by cuts, always with captions, at 30 fps, and writes one WebVTT file for the whole. A film refers to scenes and changes nothing in them.
- Coloured text is never the only signal: diffs carry signs, states carry words or marks.

**Quality is a test**

For every scene, canvas and scheme, on every step's last frame:

1. the image has exactly the size `_data/jca/canvases.yml` lists, and export stops instead of rounding an odd size;
2. the focus lies inside the safe rectangle and fills at least a quarter of its width or height;
3. the step's text is at or above the canvas's floor;
4. the pointer does not cover the step's text, except on its own target; typed text is never covered;
5. the step's text is not cut at the edge of the canvas or of the screen;
6. contrast, read from the pixels of the image, is at least 4.5:1 for the step's text and 3:1 for its icons and for outlines that say something: a mark, the field in use, a card that waits for an answer. The hairline `--jca-line` only groups and is not measured;
7. the still without JavaScript equals the playback frame, and drawing order does not change a frame;
8. the camera moves for at most 40 % of a step, and each move lasts at least half a second;
9. nothing is blocked by the CSP, and the gzip caps hold.

*The step's text* is the text in the parts named by `focus` and by `move`, `press`, `mark` and `type`. The rest of the screen is context: the camera may cut it, and it may be small. The target of `set` or `progress` does not count: the first is often a whole dialog, the second may run on behind another region. What is hidden or folded away is not measured. Captions belong to it when they are shown; callouts join when they are built. Because captions make the free area smaller, 2, 3 and 5 are checked on every still a second time with captions on.

The floors, in canvas units (a third of an export pixel), come from research:jca/20261222235749: 12 for `wide` and `classic`, which is 18 pt on a slide; 11.1 for the 360-unit canvases, which is 12 CSS px on a phone 390 wide; 9.6 for `card`, which is 12 CSS px in a link preview 500 wide. The phone and preview widths are assumptions. `wide` seen in an upright phone feed is below the floor, so `vertical` or `square` is the shape for that.

The quarter in 2, the numbers in 8 and the floors are starting values; they move with experience, in the commit that shows why. Checks 1 to 6 and 8 are also run on a scene broken on purpose, once per rule, so that a check that stopped working is noticed. CI keeps a contact sheet of every combination as an artifact. The tests show that nothing is wrong; the maintainer looks at the sheet to see that it is good.

Alternatives: 1080p by default (faster, but coloured code suffers); HDR and 60 fps by default (no gain for a flat interface, twice the frames).

## Consequences

- The checks grow with scenes × canvases. They run side by side in one job while the whole run stays short, and are split into jobs when it does not: page behaviour, frame order, and stills. Every pull request checks every scene.
- An 8K minute takes about 12 minutes to capture, so CI exports single scenes at 720p and the film at 1080p.
- The computer's fonts still decide the letter shapes. Pinning an open font for export is left to a later decision with its own licence check.
