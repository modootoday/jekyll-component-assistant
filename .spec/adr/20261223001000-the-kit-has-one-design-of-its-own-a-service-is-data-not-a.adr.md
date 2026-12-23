---
id: adr:jca/20261223001000
title: "The kit has one design of its own; a service is data, not a look"
status: active
created: 2026-12-23T00:10:00Z
updated: 2026-12-23T02:44:28Z
rel:
  governs: [_data/jca, _includes/jca]
---

# The kit has one design of its own; a service is data, not a look

## Context

The kit is to explain ChatGPT, Codex, Gemini, Antigravity, Grok and Grok Build (Cursor until 2026-11-30), and to serve showcases as well as lessons. Research on 2026-12-23 found two things that a set of lookalike themes cannot survive (research:jca/20261222235751):

- No owner publishes a rule that permits redrawn screens. Google refuses them for every use, OpenAI refuses simulated ChatGPT interfaces in plugin promotion, and Anthropic wants approval for any use of its marks.
- The products changed their names, panels and labels about every month in 2026.

It also found that the products share almost all of their structure: sidebar, thread, composer, activity rows, approval card, diff, terminal, side panel.

## Decision

The maintainer chose this on 2026-12-23. The kit is not a set of themes. It is one assistant interface of our own that can explain how any of these services works.

- **Functional compatibility is the measure.** For each thing a service lets people do, such as thinking, asking for approval or showing a diff, the kit has a part with states that can tell it. How the service looks is not a goal. The plan keeps the table of functions, services and parts (plan:jca/20261223001010).
- A function that several services share is one part. A function that only one service has is added when a scene needs it, as a part or a state named for what it does.
- There is one design, in light and dark. There are no themes and no `theme` parameter. A site may change the colours through the `--jca-*` properties. No class, file or parameter is named after a service.
- A scene that explains a service says so in data: `explains: chatgpt`. `_data/jca/services.yml` holds each service's current name, owner, former names, notice, link to its rules and the date they were checked.
- A scene with `explains` shows the service's name and a notice: drawn for explanation, not a screenshot, not affiliated. It is part of the picture, in every frame, so it is in the still, the print, the images and the whole video, and the still stays equal to the playback. It stands on an opaque band at the top (`note` in the canvas data), and the screen starts below it, so nothing shows half hidden behind the words. The description for screen readers ends with the same words. An export leaves it out only with `--no-notice`.
- The kit's own scenes name no service, because a drawing of our own that names nobody has nothing to disclaim. `explains` is for a site's own scenes, when a lesson says which product it is about. A small site built for the checks shows the notice of every service on every canvas.
- Only scene data names a service. There is no include parameter for it, because the labels and the order of steps in a scene were checked for one service at one date, not for any.
- The drawn screen carries a neutral label, such as "Assistant", where a product would carry its logo.
- A scene has `purpose: explain` (the default) or `promote`. `promote` together with `explains` is refused by the build and so by the exporter. A film has a `purpose` too, and a film that promotes refuses scenes that explain a service.
- A scene with `explains` must record `as_of`, the date of the product it describes; without it the build shows an error. Labels, model names and plan names live only in scene data.
- For Google's products the published route for showing the real interface is an unaltered screenshot. The kit does not imitate one.

Alternatives: lookalike themes for `explain` only, except Google's (more recognisable for learners, but each one ages monthly and stays in conflict with "promote" uses the kit cannot see); lookalike themes for all (contradicts Google's rule outright).

## Consequences

- A learner matches the drawing to the product by labels, order and position, not by colour. Lessons that need the exact look use a real screenshot.
- One design can be polished to showcase level; six could not.
- Our own drawing, open icons and no brand assets lower the risk of teaching material. They do not guarantee that no claim is possible.
- This is a reading of published rules, not legal advice. The open questions for a lawyer are listed in the research.
