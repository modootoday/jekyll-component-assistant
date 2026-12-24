---
title: Write a scene
description: Build a small scene from an empty file, one step at a time, and see it play at the end.
sections:
  - file
  - parts
  - steps
  - actions
  - measure
  - {name: result, visual: play, scene: first-scene, canvas: classic, script: site}
  - {name: whole, visual: source, scene: first-scene}
  - advice
---
# Write a scene

A scene is one YAML file. It says what is on the screen, then what happens. This guide builds a small one: a person asks what to pack, and the assistant answers.

## Start the file

Create `_data/jca/scenes/first-scene.yml`. The file name is the name you use on a page.

```yaml
title: Pack for a trip
description: Asked what to pack for a day trip, the assistant lists three things
shell: window
width: 480
height: 360
fps: 30
still: answer
canvas: portrait
cursor: [0.7, 0.55]
pointer: hidden
```

- `title` is a short name. `description` is read aloud to people who cannot see the picture.
- `still` names the step shown in print and before anyone presses play.
- `pointer: hidden` leaves out the mouse, as this scene uses only the keyboard.

## Add the parts

A part has an `id`, a `kind` and its content. Parts stand in the order you write them.

```yaml
name: Assistant
main:
  - {id: question, kind: message, state: hidden, text: What should I pack?}
  - id: answer
    kind: answer
    state: hidden
    blocks:
      - {text: Three things for a day trip.}
      - {item: true, text: A bottle of water}
      - {item: true, text: A light jacket}
      - {item: true, text: A phone charger}
  - {id: composer, kind: composer, placeholder: Ask anything}
```

The question and the answer start `hidden`, because they appear later. The [components](../components/index.md) page shows every kind of part.

## Divide it into steps

A step is one thing the viewer should notice. It has a sentence, a length in frames and the parts to look at. At 30 frames a second, 90 frames last three seconds.

```yaml
sequences:
  - name: ask
    label: Type a question and press Enter.
    durationInFrames: 90
    focus: [composer]
  - name: answer
    label: The assistant answers.
    durationInFrames: 96
    focus: [question, answer]
```

`focus` moves the camera. It fits those parts into whichever shape the page asks for.

## Add the actions

Each action names a target, the frame it starts on and how long it takes. Frames count from the start of the step.

```yaml
    actions:                 # in the step "ask"
      - {action: set, target: composer, state: ready, fromFrame: 6, durationInFrames: 2}
      - {action: type, target: composer, text: What should I pack?, fromFrame: 12, durationInFrames: 42}
      - {action: press, target: composer, key: Enter, fromFrame: 60, durationInFrames: 22}
```

```yaml
    actions:                 # in the step "answer"
      - {action: set, target: composer, state: working, fromFrame: 0, durationInFrames: 2}
      - {action: set, target: question, state: shown, fromFrame: 0, durationInFrames: 10}
      - {action: set, target: answer, state: shown, fromFrame: 14, durationInFrames: 2}
      - {action: stream, target: answer, fromFrame: 16, durationInFrames: 50}
      - {action: set, target: composer, state: idle, fromFrame: 68, durationInFrames: 2}
```

Every action must end before its step does. The seven actions are listed in [Scene data](../reference/data.md).

## Measure it

The camera and the pointer need to know where the parts are. A tool measures them for every layout and writes the numbers to `_data/jca/geometry`.

```sh
node script/measure.mjs first-scene
```

Scenes in another folder need no copy in the kit. Name the folder, and where the numbers go.

```sh
node script/measure.mjs --scenes lessons/scenes --out _data/jca/geometry
```

The tool is in the zip of a release, in `script`. It needs Node 22, Chrome and a site with Jekyll in its `Gemfile`; run it in the folder of that site. Run it again after each change, and commit the file it writes. It also names any text that is too long for its lines, and attached files whose names are cut.

## See it play

The finished scene.

## The whole file

Copy it and change the words to make your own.

## Advice

- **One idea in each step** — If a label needs the word "and" twice, make two steps.
- **Leave time to read** — Let a finished picture stand for a second before the step ends.
- **Keep text short** — A narrow shape holds about 27 characters of code on a line.
- **Use made-up data** — Use example names, `.example` addresses and numbers that belong to nobody.
- **Look at the stills** — Someone may see only one picture, so each step should make sense alone.
