---
id: adr:jca/20261223103608
title: Exports are WebM films and WebP images
status: active
created: 2026-12-23T10:36:08Z
updated: 2026-12-23T10:36:29Z
rel:
  governs: [script/encode.mjs]
  depends_on: [adr:jca/20261223001008, adr:jca/20261223062019]
---

# Exports are WebM films and WebP images

## Context

Films were written as H.264 in MP4 and images as PNG (adr:jca/20261223001008), and the showcase site took both over (adr:jca/20261223062019). The maintainer asked for WebM and WebP throughout. Measured on one scene at 1920 × 1080: VP9 at quality 24 is as small as the H.264 file and as close to the source (SSIM 0.997), and a lossless WebP is about half the PNG.

## Decision

- **A film is WebM with VP9**, 4:2:0, BT.709, with its index first. VP9 plays in current Chrome, Edge, Firefox and Safari, and encodes in a time a CI job can afford; AV1 does not play on every Apple device.
- **Captions stay a WebVTT file beside the film**, linked with `<track>`. Browsers do not reliably read captions stored inside a WebM file.
- **An image is WebP**: lossless for each step, lossy for a film's poster and for a page's share image.
- **There is no second format beside them.** Whoever needs an MP4 or a PNG converts the file with ffmpeg, and the export guide shows the commands.
- **`--master` stays a ProRes 4444 `.mov`.** It is made only on request, for editors, and most of them do not open WebM. It is never shown on a page.
- **Pictures that only checks read stay PNG**: Chrome's captures between the browser and ffmpeg, the contact sheet and the pages in `dist/site/shots`. The checks measure exact pixels in them, and some pages are taller than WebP's 16383 pixels.

This replaces the file formats named in the two decisions above. The rest of them stands.

Rejected:

- **MP4 beside WebM**: every film rendered, stored and checked twice, for browsers the kit does not otherwise support.
- **PNG for share images only**: the large networks read WebP, and one format is simpler. Where a service shows no preview, this is the first thing to change.

## Consequences

- Some slide programs, editors and video services take no WebM or WebP. The guide says so where the files are described.
- Release 0.1.0 wrote MP4 and PNG with the same commands, so scripts that expect those names need a change. The three folders a site copies are untouched.
