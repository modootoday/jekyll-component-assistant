---
id: adr:jca/20261223105304
title: The measuring tool ships with the kit and measures scenes in any folder
status: active
created: 2026-12-23T10:53:04Z
updated: 2026-12-23T10:53:05Z
rel:
  governs: [script/measure.mjs]
  depends_on: [adr:jca/20261223091628]
---

# The measuring tool ships with the kit and measures scenes in any folder

## Context

A scene needs measured positions for its cursor and camera. `script/measure.mjs` found them on the demo's first page, so it worked only in a clone of the repository, and only for scenes copied into it. The zip of a release did not hold the tool (adr:jca/20261223091628), although every site that writes a scene needs it.

## Decision

- **`measure.mjs --scenes <folder> --out <folder>`** measures the scenes in any folder. `--scenes` is the kit's own folder when left out, and `--out` the folder `geometry` beside the scenes. Names after the options pick single scenes.
- **It builds a site of its own in a temporary folder**: the kit it lies in, the given scenes and one page that shows them. The demo page is no longer involved, and nothing is written but the measured files.
- **Jekyll comes from the site it is run in**: the `Gemfile` of the current folder, or the kit's when there is none.
- **The zip also holds `script/measure.mjs` and `script/browser.mjs`**, the two files the tool consists of. They need Node 22 and Chrome, as before, and no package.

Exporting stays a matter for a clone of the repository: it also needs ffmpeg and the demo pages.

Rejected:

- **A command on npm**: another place to release to, for two files.
- **Measuring in the reader's browser**: the still needs the numbers without JavaScript.

## Consequences

- A site can keep the tool with its copy of the kit, or run it from an unpacked zip.
- The zip has a fourth folder, `script/`; a site that writes no scenes leaves `script/` out.
