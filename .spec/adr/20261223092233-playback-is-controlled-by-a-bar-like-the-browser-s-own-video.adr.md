---
id: adr:jca/20261223092233
title: Playback is controlled by a bar like the browser's own video player
status: active
created: 2026-12-23T09:22:33Z
updated: 2026-12-23T09:22:33Z
rel:
  governs: [assets/jca/jca.js, _includes/jca/css/controls.css]
---

# Playback is controlled by a bar like the browser's own video player

## Context

A figure had three text buttons, Previous, Play and Next, and a count under the picture. They did not look like playback, and the maintainer asked for the design of the browser's default HTML5 video player. The browser's own controls cannot be used: they belong to a `<video>` element, and a scene is drawn in HTML.

Browsers draw their players differently. Chrome's is the most common one, so it is the model for the arrangement and the behaviour.

## Decision

- **The bar lies over the bottom of the picture**, white on a dark gradient: Play or Pause, the time and the length, Full screen at the end, and the timeline below them. It is the same in every colour scheme, as in a video. There is no volume, since a scene has no sound.
- **It behaves as a video does.** A click on the picture plays and pauses. During playback the bar fades after 1.5 seconds without a pointer, sooner than in a video because scenes often start with typing at the bottom, or when the pointer leaves, and comes back when it moves; on a touch screen the first tap brings it back. It stays while the keyboard focus is in it, and whenever playback stands still.
- **The timeline is a range input**, so dragging, touch and screen readers need no code of ours. The arrow keys go to the end of the step before or after, where a video would jump five seconds, and the position is read out as the step and its text.
- **Before the first play the still is the poster**: the time is 0:00, and playback starts at the beginning.
- **With reduced motion there is no Play button**, and the timeline stops only at the ends of steps.
- **Full screen works everywhere.** Where the browser refuses it, does not offer it for a figure, as on iPhones, or gives no answer within half a second, as in some browsers built into apps, the figure fills the page instead. Escape or the same button ends it.
- The icons are Lucide's, not Chromium's, and come with the figure in a `<template>`, so the engine writes no HTML from strings.
- The bar is not part of the picture: it is absent without JavaScript, in print, in MP4 files and in PNGs.

`goto(step)` stays in the engine for sites that want buttons of their own.

Rejected:

- **A bar under the picture**: it hides nothing, but it does not look like the player that was asked for.
- **A `<video>` with the exported film**: a file per scene, shape and colour scheme, and text that is no longer text.

## Consequences

- While playback stands still, the bar covers the bottom of the picture, where the composer often is. The gradient starts clear, and the step text under the figure still says what happens.
- `.jca-prev`, `.jca-next` and `.jca-count` are gone. Nothing was released with them.
