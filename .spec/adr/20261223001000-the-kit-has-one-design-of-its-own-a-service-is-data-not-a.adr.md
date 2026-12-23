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

The maintainer chose this on 2026-12-23. The kit is not a set of themes. It is one assistant interface of our own that can explain how any of these services works.

- **Functional compatibility is the measure.** For each thing a service lets people do, such as thinking, asking for approval or showing a diff, the kit has a part with states that can tell it. How the service looks is not a goal. The plan keeps the table of functions, services and parts (plan:jca/20261223001010).
- A function that several services share is one part. A function that only one service has is added when a scene needs it, as a part or a state named for what it does.
- There is one design, in light and dark. There are no themes and no `theme` parameter. A site may change the colours through the `--jca-*` properties. No class, file or parameter is named after a service.
- A scene that explains a service says so in data: `explains: chatgpt`. `_data/jca/services.yml` holds each service's current name, owner, former names, notice, link to its rules and the date they were checked.
- A scene with `explains` shows a caption with the name and a notice: drawn for explanation, not a screenshot, not affiliated. The caption is part of the still, the print, the images and the last step of the video. An export can leave it out only with an explicit option.
- The drawn screen carries a neutral label, such as "Assistant", where a product would carry its logo.
- A scene has `purpose: explain` (the default) or `promote`. `promote` together with `explains` is refused by the build and by the exporter.
- Scene data records `as_of`, the date of the product it describes. Labels, model names and plan names live only in scene data.
- For Google's products the published route for showing the real interface is an unaltered screenshot. The kit does not imitate one.

Alternatives: lookalike themes for `explain` only, except Google's (more recognisable for learners, but each one ages monthly and stays in conflict with "promote" uses the kit cannot see); lookalike themes for all (contradicts Google's rule outright).

## Consequences

- A learner matches the drawing to the product by labels, order and position, not by colour. Lessons that need the exact look use a real screenshot.
- One design can be polished to showcase level; six could not.
- Our own drawing, open icons and no brand assets lower the risk of teaching material. They do not guarantee that no claim is possible.
- This is a reading of published rules, not legal advice. The open questions for a lawyer are listed in the research.
