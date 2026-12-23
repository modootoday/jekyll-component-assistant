---
id: adr:jca/20261222234218
title: "The still takes its numbers from a generated stylesheet, so the kit runs under a strict CSP"
status: active
created: 2026-12-22T23:42:18Z
updated: 2026-12-22T23:43:25Z
rel:
  governs: [_includes/jca, _layouts, assets, script/browser.mjs, test/check.mjs]
---

# The still takes its numbers from a generated stylesheet, so the kit runs under a strict CSP

## Context

The still needs numbers from the scene data: the size of the screen, where the cursor stands and where the camera looks. The include wrote them into `style` attributes. A site whose policy is `style-src 'self'`, the rule of the theme this kit is made for, blocks those attributes, and the screen collapses. Loading the script does not help a reader without JavaScript, and `'unsafe-inline'` or hashes would push the cost onto every site.

## Decision

- The kit runs under `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; require-trusted-types-for 'script'`. No `style` attributes, `<style>` elements, inline scripts or event handlers, and no HTML string sinks in `jca.js`. The scene JSON stays in a `<script type="application/json">`, which is data that never runs and that a policy does not block.
- `assets/jca/scenes.css` is a Liquid file. Jekyll writes into it, for each canvas its shape, for each scene the size, and for each step the cursor and camera at its last frame, selected by `data-jca-scene` and `data-jca-still` on the figure. The steps of a scene are a finite list, so every still that can be asked for has a rule. A page links it beside `jca.css`.
- Values that do not depend on the scene (`--click`, `--open`, `--hl`) have their still value in `jca.css`.
- The script keeps setting properties through `element.style.setProperty`, which a policy allows. It sets them on the cursor, the camera and the marked elements, below the figure, so they win over the inherited ones.
- The test server sends this policy with every page, so every browser check and every export runs under it.

Rejected: typed `attr()` in CSS, because browsers without it would show a broken still; an SVG layer for the cursor, because the camera scales HTML as well.

## Consequences

- A site links one more stylesheet. Without it the screen has no size.
- The fold of the actions is in two Liquid files: `scenes.css` for the cursor and the camera, `scene.html` for what is open, typed and marked. The pixel comparison of still and playback in `test/check.mjs` catches a difference.
- `scenes.css` grows with the scenes of the site, by about one short rule per step.
