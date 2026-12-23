---
id: adr:jca/20261223001008
title: "Staging is drawn outside the camera, and showcase quality is measured"
status: draft
created: 2026-12-23T00:10:08Z
updated: 2026-12-23T00:10:08Z
rel:
  governs: [script/render.mjs, test/check.mjs]
---

# Staging is drawn outside the camera, and showcase quality is measured

## Context

"Showcase quality" has to hold on a phone feed, a slide, a printed page and a 4K video, and the maintainer cannot look at every combination of scene, canvas and scheme. Measured on 2026-12-23, 4:2:0 video damages coloured text badly at small sizes and about half as much at four times the size; neutral text barely suffers (research:jca/20261222235749).

## Decision

**Staging**

- Staging layers are drawn in canvas units, outside the camera, so they keep their size while the interface zooms: `ground` (background and window shadow), `caption` (the step's label in a reserved band), `spotlight`, `pointer`, `keys`, `callout`, `title`. They are built in that order.
- The pointer is an arrow in desktop shells and a dot in `phone`. The person's and the agent's pointers differ in shape, not only in colour.
- Steps change by a camera move or a cut. No spins, wipes or tilted text.
- Reduced motion shows the steps as stills. Playback never starts by itself.

**Export**

- `script/render.mjs` takes `--canvas` and `--size` (`1080`, `4k`, `8k`) and renders the same layout at a higher device scale. 4K is the default for `wide`. It writes the H.264 4:2:0 file, one PNG per step, and a WebVTT file made from the step labels. `--master` adds a 4:4:4 file for editors.
- Coloured text is never the only signal: diffs carry signs, states carry words or marks.

**Quality is a test**

For every scene, canvas and scheme, on every step's last frame:

1. the output has exactly the listed size;
2. the focus lies inside the safe rectangle and fills at least a quarter of its width or height;
3. text in the focus and the caption is at or above the canvas's floor;
4. captions, callouts and pointer do not cover the focus text, except a pointer on its own target;
5. no text is cut at the canvas edge unless its part is marked as context;
6. contrast is at least 4.5:1 for text and 3:1 for outlines, after dimming;
7. the still without JavaScript equals the playback frame, and drawing order does not change a frame;
8. the camera moves for at most 40 % of a step, and each move lasts at least 15 frames;
9. nothing is blocked by the CSP, and the gzip caps hold.

The quarter in 2 and the numbers in 8 are starting values; they move with experience, in the commit that shows why. CI draws a contact sheet of every combination as an artifact. The tests show that nothing is wrong; the maintainer looks at the sheet to see that it is good.

Alternatives: 1080p by default (faster, but coloured code suffers); HDR and 60 fps by default (no gain for a flat interface, twice the frames).

## Consequences

- The checks grow with scenes × canvases. They run in parallel jobs per canvas, and pull requests check the scenes they touch; the weekly run checks all.
- An 8K minute takes about 12 minutes to capture, so CI exports 1080p only.
- The computer's fonts still decide the letter shapes. Pinning an open font for export is left to a later decision with its own licence check.
