---
id: adr:jca/20261223001002
title: "Scene, stage and canvas are separate, and one camera rule fits a focus to any canvas"
status: active
created: 2026-12-23T00:10:02Z
updated: 2026-12-23T00:10:02Z
rel:
  governs: [_data/jca, _includes/jca, assets/jca]
---

# Scene, stage and canvas are separate, and one camera rule fits a focus to any canvas

## Context

Today a scene is a 480×360 drawing, the camera is a hand-written centre and scale that fits only that shape, and exports have the scene's shape. A desktop screen framed in 9:16 leaves body text at about 9.5 CSS px on a phone (research:jca/20261222235749). Writing one scene per ratio would multiply every lesson by seven.

## Decision

- Three boxes: the **scene** is the interface at a logical size in units; the **canvas** is the output shape; the **stage** between them holds the camera and the staging layers.
- Canvases are data, `_data/jca/canvases.yml`: name, width and height in units, safe insets, text floor, layout (`wide` or `compact`). The first seven: `wide` 16:9, `classic` 4:3, `square` 1:1, `portrait` 4:5, `tall` 3:4, `vertical` 9:16, `card` 1.91:1. `{% include jca/scene.html scene="…" canvas="vertical" %}` picks one; the scene names a default.
- Canvas units are chosen so that three device pixels per unit give the usual export size: `wide` is 640×360 (1920×1080), `vertical` 360×640 (1080×1920), `card` 400×210 (1200×630). At scale 1 a scene unit equals a canvas unit.
- The safe insets of `vertical` are the same left and right, 10 units, so a screen stands in the middle and fills 94 % of the width; 64 units at the top and 128 at the bottom stay clear of the titles of Shorts and Reels. The insets first taken from the platforms' advertising sheets, 64 at the right and 224 at the bottom, made every screen small and pushed it to the left. The column of buttons at the right of a feed may therefore cover the edge of a screen; an advert that needs the full margins is framed in the editing program.
- Each step names its **focus**: one or more parts of the screen. The camera is not written by hand. It is the largest scale at which the focus, plus padding, fits the safe rectangle, up to a limit the canvas sets. The scene's edge is kept out of the canvas where possible; where that and the safe area conflict, the safe area wins and the ground shows. A scene smaller than the canvas rests in the middle of the canvas, not of the safe rectangle, and moves only when the focus would leave it, so it does not wander from step to step.
- The rule is one CSS formula (`min()` for the scale, nested `clamp()` for the position) over the focus box and the canvas numbers. The still needs no script and no arithmetic in Liquid. `jca.js` moves only the four numbers of the focus box.
- The focus box also takes in the place where the cursor stands at the end of the step, so the cursor never leaves the picture.
- The camera starts to move with the step and takes 0.8 seconds, or 40 % of a shorter step.
- `zoom` and `views` go away. A step without a focus shows the whole scene. The web page, print and exports use the same camera; print no longer shows the whole screen instead.

Tried on 2026-12-23 in headless Chrome 159 under the kit's CSP: four canvases, three focus boxes, two widths each, without JavaScript. The CSS agreed with the same formula in JavaScript to 0.1 units, and every focus was inside the safe area. An earlier form that clamped only to the scene's edge pushed a corner focus out of the safe area in 9:16.

Alternatives: a view per canvas by hand (an override for one step can be added when a scene needs it); `object-view-box` (images and video only, no Firefox).

## Consequences

- The scene data changes and the old form is not read. Nothing has been released, so there are no aliases, no upgrade path and no version field; the one scene is converted in the same change.
- The height comes from the width and the canvas numbers, so only `cqw` is needed. The canvas is an attribute on the figure: changing it needs no other markup, and `jca.js` does not know about it.
- A focus too large for a canvas cannot be shown readably. The quality checks report it, and the author names a smaller focus.
