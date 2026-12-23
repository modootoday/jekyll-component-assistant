---
id: adr:jca/20261223001006
title: Actions set named states on overlapping tracks
status: active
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
| `press` | click, tap or key; shows a ring, a touch dot or, with `key`, key caps | nothing remains |
| `set` | a part changes to a named state, with a transition its kind defines | the state |
| `type` | text enters a field, Korean letter by letter | the full text |
| `stream` | content appears piece by piece; the kind decides the piece: words in an answer, rows in an activity, lines in code | all of it |
| `progress` | a number runs from its last value, 0 at first, `to` a new one: percent, seconds, tasks done | the last value |
| `mark` | outline on a part or, with `spot: true`, a spotlight, during the step | gone with the next step |

- `highlight` becomes `mark`, `click` becomes `press`, `open` becomes `set` with the state `open`. `zoom` is replaced by the step's focus (adr:jca/20261223001002).
- Every part starts in the state given in the data. A kind lists its states, and a state it does not know is a build error.
- Three transitions serve all kinds. `hidden` and `closed` mean away: the part takes no space, and fades in and out. `folded` means that its rows are closed. Any other change is a cut.
- A part whose content is streamed is empty until its `stream` begins. Words keep their place from the start, so lines do not jump; rows open one by one.
- The pointer is a part with the id `pointer`. While it is hidden, the focus does not have to include it. The assistant has a second one, the part `agent`, hidden at first: a filled arrow with a name tag, moved with `by: agent`. It starts at the centre of the screen. The two pointers are separate tracks, and on a phone only the person's becomes a touch dot.
- Actions of one step may overlap on different parts. Two actions on the same part and the same property may not; a test refuses them.
- **The still needs only end values.** At a step's last frame every action has finished, so the Liquid fold is: the last `set`, `type`, `stream` and `progress` per part. Transitions, easing and partial text exist only in `jca.js`.
- Nothing shown comes from a clock: "Worked for 18 s" is a `progress` value or text. A spinner, a caret and level bars are functions of the frames left in the step, so they reach their fixed look, the one of the still, exactly at its last frame.
- `stateAt` accepts fractional frames, so a scene written at 30 fps can be exported at 60.
- A cut in time is a step with `cut: true` and a label such as "10 minutes later".

Alternatives: one action per effect (`approve`, `collapse`, `notify`…), which would double the fold with every product; a general tween language, which authors could not predict and Liquid could not fold.

## Consequences

- A new effect is usually a new state of a kind: one include and one CSS file, no change to the fold.
- The pixel comparison of still and playback stays the guard, and runs for every kind and state.
- The old action names stop working. An unknown action or state is a build error.
