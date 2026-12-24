---
title: Scene data
description: Every key, action, state, shape and service a scene file can use.
sections:
  - scene
  - step
  - actions
  - {name: states, visual: data, show: states}
  - parts
  - inside
  - places
  - {name: canvases, visual: data, show: shapes}
  - {name: services, visual: data, show: services}
  - script
---
# Scene data

A scene is a YAML file in `_data/jca/scenes`. The tables of states, shapes and services on this page are drawn from the kit's own data.

## Scene keys

| Key | Meaning |
| --- | --- |
| `title` | A short name, at most 20 characters in the kit's own scenes |
| `description` | What happens, for people who cannot see the picture |
| `shell` | The frame: `window`, `terminal`, `editor`, `browser` or `phone` |
| `width`, `height` | The size of the wide layout; the narrow ones are the same for all scenes |
| `fps` | Frames a second; 30 for a scene used in a film |
| `still` | The step shown in print and without JavaScript |
| `canvas` | The shape when the page names none |
| `cursor` | Where the pointer starts, as a share of width and height |
| `pointer` | `hidden` when the scene starts without a pointer |
| `name` | The name at the top of the screen |
| `side`, `main`, `right`, `over` | The regions, each with its parts |
| `sequences` | The steps, in order |
| `explains`, `as_of` | The real service it explains, and the day that was checked |
| `purpose` | `explain` or `promote` |

## Step keys

| Key | Meaning |
| --- | --- |
| `name` | The name used by `still` and in the names of exported images |
| `label` | One sentence for the list of steps and the captions |
| `durationInFrames` | How long the step lasts |
| `focus` | The parts the camera shows; the whole screen when left out |
| `actions` | What happens during the step |

## Actions

Every action has `fromFrame`, counted from the start of its step, and `durationInFrames`.

| Action | What it does | Keys |
| --- | --- | --- |
| `move` | Moves a cursor to the target | `target`, `at`, `by: agent` |
| `press` | Presses the target, or shows keys | `target`, `key`, `by: agent` |
| `type` | Types text into the target | `target`, `text` |
| `set` | Changes the state of a part | `target`, `state` |
| `stream` | Lets the content appear bit by bit | `target` |
| `progress` | Runs a number up to a value | `target`, `to` |
| `mark` | Outlines the target, or dims the rest | `target`, `spot: true` |

## States

The first state is the one a part has when the scene does not say.

## Keys of parts

| Kind | Keys |
| --- | --- |
| All | `id`, `kind`, `state` |
| `message`, `greeting` | `text` |
| `answer` | `blocks`, each with `text` and optionally `head`, `item`, `cite`, `lines` |
| `activity` | `live`, `done`, `items` |
| `sources` | `label`, `items` with `label` and `site` |
| `composer` | `placeholder`, `menu`, `files`, `names`, `voice`, `listening`, `speaking` |
| `files` | `items` with `label` and optionally `id`, `icon` |
| `menu` | `options` with `id`, `label` and optionally `icon`, `note`; `label`, `choice`, `place`; with `place: top` also `icon`, for its button |
| `card` | `icon`, `title`, `text`, `items`, `lines`, `buttons`, `allowed`, `denied` |
| `list` | `title`, `items` |
| `worker` | `name`, `text`, `done` |
| `command` | `text`, `items` with `icon` and `label` |
| `code` | `title`, `from`, `rows` with `text`, `add` or `del`, `buttons`, `accepted`, `rejected` |
| `media` | `picture`, `working` |
| `page` | `title`, `fields` with `id`, `label` and optionally `value`, `lines`; `settings`, `buttons`, `agent`, `person`, `done` |
| `setting` | `label`, `note`, `lines` |
| `dialog` | `title`, `label`, `placeholder`, `hint`, `lines`, `option`, `menu`, `submit` |
| `nav` | `label`, `add`, `items` with `icon`, `label`, `now`, `add`, `id`, and `buttons` with `id`, `icon`, `menu` |

## Parts inside parts

A part can hold another one. Write both in the scene, and name the id of the one inside.

| Written on | Holds | Where it appears |
| --- | --- | --- |
| `files` of a composer | A `files` part | Above the text, and the composer gets a plus button |
| `settings` of a page | A list of `setting` parts | Below the fields |
| `menu` of a dialog | A `menu` | Above the option at the foot, which shows the choice |
| `menu` of a button in a `nav` item | A `menu` | Below the row |

The part inside keeps its own states, so an action sets it by its own id.

```yaml
- {id: files, kind: files, state: hidden, items: [{label: notes.pdf}]}
- {id: composer, kind: composer, files: files, names: ["@Gardener"], placeholder: Ask anything}
```

A menu that no part holds opens above the composer. `place: left` puts it over the plus button, and `place: top` at the top right, under a button of its own. `choice: none` ticks nothing, for a menu of commands. A text longer than its field shows its end, where the caret is. The composer colours each of its `names` once it is complete in the text; `--jca-name` sets the colour, and `--jca-accent` when it is left out.

## Places inside a part

An action can aim at a place inside a part. Its name is the id of the part and the name of the place.

| Part | Places |
| --- | --- |
| `composer` | `composer-send`, `composer-voice`, `composer-add` when it holds files |
| `files` | `files-` and the id of a file |
| `setting` | `setting-switch` |
| `menu` | `mode-button`, `mode-choice`, `mode-` and the id of an option |
| `card`, `code`, `page` | The id of the part and the id of a button or field, such as `plan-go` |
| `sources` | `sources-button` |
| `dialog` | `dialog-title`, `dialog-field`, `dialog-submit` |
| `nav` | `section-head`, `section-add`, `section-` and the id of an item, followed by `-` and the id of a button |
| `code` | `patch-1` for its first line |

The part of each name before the dash is the id you gave it.

## Shapes

The size is that of an export with `--size 1080`.

## Services

The values a scene can name in `explains`.

## In JavaScript

`jca.js` finds every scene on the page by itself. To control one from your own script, ask for its player.

```js
import { getPlayer } from "/assets/jca/jca.js";

const player = getPlayer(document.querySelector("figure.jca"));
player.play();
player.pause();
player.goto(2);      // the last frame of the third step
player.render(90);   // any frame
```
