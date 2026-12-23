---
title: Components
description: The parts a screen is made of, each with the data that produces it and the live result.
sections:
  - {name: greeting, visual: example, part: greeting, scene: make-image, still: ask}
  - {name: message, visual: example, part: message, scene: ask-sources, still: think}
  - {name: composer, visual: example, part: composer, scene: ask-sources, still: ask}
  - {name: files, visual: example, part: files, scene: attach-files, still: answer}
  - {name: activity, visual: example, part: activity, scene: ask-sources, still: think}
  - {name: answer, visual: example, part: answer, scene: ask-sources, still: answer}
  - {name: sources, visual: example, part: sources, scene: ask-sources, still: sources}
  - {name: menu, visual: example, part: menu, scene: limit-model, still: choose}
  - {name: card, visual: example, part: card, scene: plan-approve, still: plan}
  - {name: list, visual: example, part: list, scene: plan-approve, still: work}
  - {name: worker, visual: example, part: worker, scene: many-agents, still: work}
  - {name: command, visual: example, part: command, scene: fix-test, still: fail}
  - {name: code, visual: example, part: code, scene: review-change, still: change}
  - {name: media, visual: example, part: media, scene: make-image, still: ready}
  - {name: page, visual: example, part: page, scene: take-over, still: person}
  - {name: setting, visual: example, part: setting, scene: change-setting, still: turn-off}
  - {name: dialog, visual: example, part: dialog, scene: new-project, still: type-name}
  - {name: nav, visual: example, part: nav, scene: new-project, still: press-add}
  - frame
---
# Components

Each component is a few lines of data. Every example below shows the source and then the result the kit draws from it, in the light or dark scheme you are using. The picture is a still; the [scene pages](../scenes/index.md) play.

[Open the kitchen sink](kitchen-sink.md) [Write a scene](../guides/scenes.md)

## Greeting

The line an empty conversation opens with.

## Message

What the person sent.

## Composer

The field where the person types. It can be `idle`, `ready` for typing or `working`. With `voice: true` it also listens and speaks. It can hold attached files, and colour the `names` of helpers called with @.

## Files

Attached files, above the text in the composer or beside what was sent.

## Activity

Thinking, searching and using tools. It counts while it runs, then folds into one line that can be opened again.

## Answer

Paragraphs, headings and lists that stream in word by word, with numbered citations.

## Sources

The pages an answer rests on, folded into one button until someone opens it.

## Menu

Choices, such as a model or a way of working, or commands with `choice: none`. It opens above the composer, at the top right, in a dialog, or at a button of a row in the menu on the left.

## Card

A question for the person: approve a plan, allow an action, or read that a limit was reached.

## List

Tasks that are ticked off one by one. Its number is how many are done.

## Worker

One agent of several, with its task and progress.

## Command

A command with its output. It is running, done or failed.

## Code

Lines with additions and removals, to accept or undo.

## Media

A picture the assistant makes, first in progress and then finished. The drawing is an SVG file in the kit.

## Page

A web page with fields. It says who is using it, the assistant or the person.

## Setting

A name, a note and a switch. A page holds as many as you list in `settings`.

## Dialog

A window over the conversation that asks for a name.

## Navigation

Groups of items in the menu on the left, with an optional heading and plus button. An item can have buttons of its own, such as a pencil or three dots.

## Frames and cursors

These are not written as a kind of part. A scene has them from the start.

| Name | What it is |
| --- | --- |
| `side` | The menu on the left. In a narrow layout it slides over the conversation. |
| `right` | A second region for what is being made, such as a document or a web page. |
| `over` | The place for dialogs. |
| `pointer` | The person's cursor, or a dot for a fingertip on a phone. |
| `agent` | The assistant's cursor, in colour and with its name. |

The states each part can take are in [Scene data](../reference/data.md).
