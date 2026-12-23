---
id: plan:jca/20261223001010
title: Build the UI kit in seven pull request series
status: draft
created: 2026-12-23T00:10:10Z
updated: 2026-12-23T00:10:10Z
---

# Build the UI kit in seven pull request series

## Goal

Any scene about the six products can be written once and shown on seven canvases, still, played, printed and exported, at a quality the tests measure.

## Decisions this rests on

- adr:jca/20261223001000: The kit has one design of its own; a service is data, not a look
- adr:jca/20261223001002: Scene, stage and canvas are separate, and one camera rule fits a focus to any canvas
- adr:jca/20261223001004: Screens are composed from typed parts in regions, with a wide and a compact layout
- adr:jca/20261223001006: Actions set named states on overlapping tracks
- adr:jca/20261223001008: Staging is drawn outside the camera, and showcase quality is measured

## Series

Each series is one or more pull requests, and `main` works after each one. A decision becomes `active` in the series that implements it.

| # | Series | Done when |
| --- | --- | --- |
| 1 | **Foundation.** Format 2 with the action names `move`, `press`, `set`, `type`, `mark`, `canvases.yml`, the camera rule, `stateAt` split into a pure module, `measure.mjs`; `new-project` converted | the scene passes on all seven canvases, still equals playback on each |
| 2 | **Quality gate.** The nine checks, contact sheet, checks in parallel per canvas | a scene broken on purpose fails each check once |
| 3 | **Conversation.** `message`, `answer`, `activity`, `composer`, `sources`; `set`, `stream`, `progress`; compact layout and `phone` | scene "ask, think, answer with sources" |
| 4 | **Agent work.** `card`, `list`, `menu`, right region, agent pointer | scenes "plan, approve, proceed" and "approve from the phone" |
| 5 | **Code.** `terminal` and `editor` shells, `code`, `diff` | scenes "fix a failing test in the terminal" and "review a change" |
| 6 | **Staging and export.** ground, caption, spotlight, keys, title; sizes, WebVTT, master | one showcase film from the scenes above, on `wide` and `vertical` |
| 7 | **Release 0.2.0.** Services file and notice, `chatgpt` theme deprecated, upgrade notes, English and Korean README | a copied site upgrades by following the notes |

Series 3, 4 and 5 touch different parts and can run at the same time after 2, as long as only one of them changes `jca.js`.

## Scenes that cover the six studies

| Scene | Shows | Asked for by |
| --- | --- | --- |
| Ask, think, answer with sources | `activity`, `stream`, `sources` | ChatGPT, Gemini, Grok |
| Plan, comment, proceed | `card`, right region | Antigravity, Gemini, Codex, Grok Build |
| Approve, or take over | agent pointer, `browser` shell | all |
| Approve from the phone | `phone`, two canvases of one scene | Codex, Antigravity |
| Fix a failing test in the terminal | `terminal`, `diff` | Codex, Grok Build, Antigravity |
| Review a change | `editor`, `diff`, `card` | Codex, Grok Build, Antigravity |
| Several agents at once | `list`, `progress` | Grok, Antigravity, Codex, Grok Build |
| Set up a project | today's scene in format 2 | ChatGPT |

## Risks

- **Fonts.** CI and the maintainer's computer draw different letters. The `lines` rule and tolerance in the tests are meant to absorb it; series 1 must show that they do.
- **Size.** All parts in one stylesheet may outgrow what a page should load. Series 3 sets the cap before the parts multiply.
- **Build time.** Liquid folds every scene for every canvas a page shows. Series 1 measures it with 50 scenes.
- **Published rules change.** The date in `services.yml` is checked by a test; older than 90 days is a warning.

## Not in this plan

Sound, an editor for scenes, general video effects, npm packages, other Ruby gems, publishing the demo site.
