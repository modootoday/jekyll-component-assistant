---
id: adr:jca/20261223001000
title: "The kit has one design of its own; a service is data, not a look"
status: draft
created: 2026-12-23T00:10:00Z
updated: 2026-12-23T00:10:00Z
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

The maintainer chose this on 2026-12-23 over lookalike themes. It replaces the earlier plan of one theme per service (ChatGPT, Claude, Grok, Gemini). The record stays `draft` until the change that implements it.

- The kit draws one interface of its own design. Its themes (`default`, and later ones) are ours and are named for how they look. No theme, class, file or parameter of the kit is named after a service.
- A scene that explains a service says so in data: `explains: chatgpt`. `_data/jca/services.yml` holds each service's current name, owner, former names, notice, link to its rules and the date they were checked.
- A scene with `explains` shows a caption with the name and a notice: drawn for explanation, not a screenshot, not affiliated. The caption is part of the still, the print, the images and the last step of the video. An export can leave it out only with an explicit option.
- The drawn screen carries a neutral label where a product would carry its logo.
- A scene has `purpose: explain` (the default) or `promote`. `promote` together with `explains` is refused by the build and by the exporter.
- Scene data records `as_of`, the date of the product it describes. Labels, model names and plan names live only in scene data.
- For Google's products the published route for showing the real interface is an unaltered screenshot. The kit does not imitate one.
- The `chatgpt` theme is deprecated in the release that brings the new design, and removed in the next.

Alternatives: lookalike themes for `explain` only, except Google's (more recognisable for learners, but each one ages monthly and stays in conflict with "promote" uses the kit cannot see); lookalike themes for all (contradicts Google's rule outright).

## Consequences

- A learner matches the drawing to the product by labels, order and position, not by colour. Lessons that need the exact look use a real screenshot.
- One design can be polished to showcase level; six could not.
- This is a reading of published rules, not legal advice. The open questions for a lawyer are listed in the research.
