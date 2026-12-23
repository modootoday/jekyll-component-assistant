---
id: adr:jca/20261223002119
title: "Icons come from Lucide, copied at a pinned version"
status: active
created: 2026-12-23T00:21:19Z
updated: 2026-12-23T00:21:19Z
rel:
  governs: [_data/jca/icons.yml, _includes/jca/icon.html, script/icons.mjs]
---

# Icons come from Lucide, copied at a pinned version

## Context

The kit drew its own icons. Every new part needs more of them, their quality is uneven, and readers recognise common open icons faster. Official icons of the services stay out (adr:jca/20261223001000).

## Decision

- Icons come from [Lucide](https://lucide.dev), an open set under the ISC licence; the icons it took from Feather are under MIT. The maintainer asked for it on 2026-12-23.
- Only the icons in use are copied, into `_data/jca/icons.yml`, under Lucide's own names. No npm package and nothing loaded from another site.
- `script/icons.mjs` holds the pinned version, fetches the named icons from that tag and writes the file. The file starts with the full licence text, so the notice travels when a site copies `_data/jca`. The file is not edited by hand.
- Lucide's brand icons are not used. Company logos stay out whatever their licence.

Alternatives: our own drawings (more work, less consistent); an icon font (one more request, and text that screen readers may read); the npm package (a dependency for a dozen shapes).

## Consequences

- An icon that Lucide lacks is drawn from its shapes in a separate file, so generated and own work do not mix.
- A new Lucide version changes shapes, so the version is raised in its own commit.
