---
id: adr:jca/20261223001006
title: Actions set named states on overlapping tracks
status: draft
created: 2026-12-23T00:10:06Z
updated: 2026-12-23T00:10:06Z
rel:
  governs: [assets/jca/jca.js, _includes/jca/scene.html]
---

# Actions set named states on overlapping tracks

## Context

The scenes proposed by the six product studies need far more than `move`, `highlight`, `click`, `open`, `zoom` and `type`: streaming answers, work rows that change from running to done, progress, approvals, two things moving at once. Each new action today must be written twice, in `stateAt` and in the Liquid fold, by the same rules.

## Decision

- Few actions, many states. An action either moves a pointer, changes a part's named state, or reveals its content.

| Action | Effect | Value at the end of a step |
| --- | --- | --- |
| `move` | a pointer goes to a part; `by: person` (default) or `agent` | the part |
| `press` | click, tap or key; shows a ring, a touch dot or a key cap | nothing remains |
| `set` | a part changes to a named state, with a transition its kind defines | the state |
| `type` | text enters a field, Korean letter by letter | the full text |
| `stream` | content appears by `word`, `line` or `row` | all of it |
| `progress` | a number runs between two values: percent, seconds, count | the last value |
| `mark` | outline or spotlight on a part, during the step | gone with the next step |

- `highlight` becomes `mark`, `click` becomes `press`, `open` becomes `set` with the state `open`. `zoom` is replaced by the step's focus (adr:jca/20261223001002).
- Every part starts in the state given in the data; `hidden` takes no space. A kind lists its states, and a state it does not know is a build error.
- Actions of one step may overlap on different parts. Two actions on the same part and the same property may not; a test refuses them.
- **The still needs only end values.** At a step's last frame every action has finished, so the Liquid fold is: the last `set`, `type`, `stream` and `progress` per part. Transitions, easing and partial text exist only in `jca.js`.
- Nothing shown comes from a clock: "Worked for 18 s" is a `progress` value or text. Shimmer, caret and level bars are functions of the frame and have a fixed look in the still, in print and under reduced motion.
- `stateAt` accepts fractional frames, so a scene written at 30 fps can be exported at 60.
- A cut in time is a step with `cut: true` and a label such as "10 minutes later".

Alternatives: one action per effect (`approve`, `collapse`, `notify`…), which would double the fold with every product; a general tween language, which authors could not predict and Liquid could not fold.

## Consequences

- A new effect is usually a new state of a kind: one include and one CSS file, no change to the fold.
- The pixel comparison of still and playback stays the guard, and runs for every kind and state.
- The old action names stop working with format 2 (`format: 2` in the scene). The build names the new one in its error.
