---
id: plan:jca/20261223001010
title: Build the UI kit in seven pull request series
status: active
created: 2026-12-23T00:10:10Z
updated: 2026-12-23T03:07:21Z
---

# Build the UI kit in seven pull request series

## Goal

One assistant interface of our own that can explain what the six services do. A scene is written once and shown on seven canvases, still, played, printed and exported, at a quality the tests measure.

## Decisions this rests on

- adr:jca/20261223001000: The kit has one design of its own; a service is data, not a look
- adr:jca/20261223001002: Scene, stage and canvas are separate, and one camera rule fits a focus to any canvas
- adr:jca/20261223001004: Screens are composed from typed parts in regions, with a wide and a compact layout
- adr:jca/20261223001006: Actions set named states on overlapping tracks
- adr:jca/20261223001008: Staging is drawn outside the camera, and showcase quality is measured

## Coverage: what the services do, and the part that explains it

From the studies of 2026-12-23. A dash means the study found nothing or could not confirm it, not that the service lacks it.

| Function | Scene | Part and state in the kit | ChatGPT | Codex | Gemini | Antigravity | Grok | Grok Build |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Ask and get an answer | `ask-sources` | `composer`, `message`, `answer`; `stream` | yes | yes | yes | yes | yes | yes |
| Choose a model or effort | `limit-model` | `menu`: open, chosen | slider | two lists | model menu | model picker | modes | model picker |
| Think | `ask-sources` | `activity`: live, folded, open | thinking row | status row | glow, steps in a menu | collapsed blocks | thinking box | row with seconds |
| Use tools | `fix-test` | `activity` rows: running, done, failed | tool rows | cells | Activity | work steps | search line | activity rows |
| Show sources | `ask-sources` | `sources`: folded, open | list and marks | – | list at the right | – | source cards | – |
| Plan first | `plan-approve` | `card` with `list`: proposed, edited, approved | research plan | Plan mode | research plan | plan with Proceed | – | plan file |
| Ask permission | `phone-approve` | `card`: waiting, allowed, denied | approval card | choice list | approval prompt | docked prompt | card in Bot | approval card |
| Work on a page, take over | `take-over` | `browser` shell, `page`: agent, person; agent pointer | cloud browser | browser tab | live preview | built-in browser | – | cloud desktop |
| Run several agents | `many-agents` | `worker` with `progress` | agent rows | command center | – | subagents, swarm | agent rows | subagents, tiles |
| Change code | `review-change` | `code`: pending, accepted, rejected | code blocks | diff, review | Canvas changes | diff, review | code blocks | diff, changes card |
| Work in a terminal | `fix-test` | `terminal` shell | – | yes | ended for personal use | yes | – | yes |
| Make a file or an image | `make-image` | `media`: working, ready | images, files | – | images, video | artifacts | images | canvas, images |
| Talk | `talk` | `composer`: listening, speaking | voice | – | Live | voice | voice | voice chat |
| Continue on a phone | `phone-approve` | `phone` shell | yes | yes | yes | yes | – | yes |
| Set up a project | `new-project` | `nav`, `dialog` | projects | projects | notebooks | projects | projects | projects |
| Hit a limit or an error | `limit-model` | `card`: limit, error | yes | yes | yes | yes | yes | yes |

## Series

Each series is one or more pull requests, and `main` works after each one. A decision becomes `active` in the series that implements it.

| # | Series | Done when |
| --- | --- | --- |
| 1 | **Foundation.** No themes, Lucide icons, the action names `move`, `press`, `set`, `type`, `mark`, `canvases.yml`, the camera rule, `stateAt` split into a pure module, `measure.mjs`; `new-project` converted | the scene passes on all seven canvases, still equals playback on each |
| 2 | **Quality gate.** The nine checks, contact sheet, checks side by side | a scene broken on purpose fails each check once |
| 3 | **Conversation.** `message`, `answer`, `activity`, `composer`, `sources`; `set`, `stream`, `progress`; compact layout and `phone` | scene "ask, think, answer with sources" |
| 4 | **Agent work.** `card`, `list`, `menu`, right region, agent pointer | scenes "plan, approve, proceed" and "approve from the phone" |
| 5 | **Code.** `terminal` and `editor` shells, `code`, `diff` | scenes "fix a failing test in the terminal" and "review a change" |
| 6 | **Staging and export.** ground, caption, spotlight, keys, title; sizes, WebVTT, master | one showcase film from the scenes above, on `wide` and `vertical` |
| 7 | **Explaining services.** `services.yml`, notice, `purpose`; one scene for every row of the coverage table; English and Korean README | the coverage table has a scene in every row |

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
| Set up a project | today's scene | ChatGPT |

## Risks

- **Fonts.** CI and the maintainer's computer draw different letters. The `lines` rule and tolerance in the tests are meant to absorb it; series 1 must show that they do.
- **Size.** All parts in one stylesheet may outgrow what a page should load. Series 3 sets the cap before the parts multiply.
- **Build time.** Liquid folds every scene for every canvas a page shows. Series 1 measures it with 50 scenes.
- **Published rules change.** The date in `services.yml` is checked by a test; older than 90 days is a warning.

## Not in this plan

Sound, an editor for scenes, general video effects, npm packages, other Ruby gems, publishing the demo site.
