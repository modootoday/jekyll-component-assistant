---
id: adr:jca/20261223001004
title: "Screens are composed from typed parts in regions, with a wide and a compact layout"
status: active
created: 2026-12-23T00:10:04Z
updated: 2026-12-23T00:10:04Z
rel:
  governs: [_includes/jca, assets/jca, _data/jca]
---

# Screens are composed from typed parts in regions, with a wide and a compact layout

## Context

The one screen is a fixed file with coordinates typed by hand. The research found the same parts in every product, arranged in regions, and found that a phone or narrow layout is a different arrangement, not a narrower one. It also found that a terminal session, a desktop thread and a phone thread show the same list of events (research:jca/20261222235743).

## Decision

**Parts and regions**

- A screen is a **shell** with **regions** that hold **parts**, all named in scene data. `window` and `phone` come first; each other shell comes with the scene that needs it. Shells: `window`, `browser`, `editor`, `terminal`, `phone`, `panel` (a side panel over a host) and `bare`. Regions: `side`, `main`, `right`, `bottom`, `over`. Their proportions are data, and opening or closing a region is a state. Several agents at once are parts of one thread, one `worker` each; a thread per pane was planned and dropped, because in `compact` only one pane could show, and then nothing told that several work.
- A part has an `id`, a `kind` and a `state`. Each kind is one Liquid include and one CSS file. `_data/jca/kinds.yml` lists the states of each kind, the first being the default. A smaller place inside a part has the id of the part and a name: `composer-send`. The first set: `nav`, `message`, `answer`, `activity` (thinking, search, tools and agents are one disclosure block with rows), `composer`, `card` (approval, question, error, limit), `command`, `code`, `list` (plan, tasks, files), `menu`, `dialog`, `media`, `sources`, `worker`, `page`.
- The `right` region holds what the assistant makes or works on, next to the thread. The thread and the composer keep one width whether it is open or closed, so nothing wraps anew while it opens.
- A `menu` belongs to the composer, which shows its choice. It has two states of its own: `mode` is `open` or `closed`, and `mode-choice` is the id of the chosen option. Both change with `set`, and an unknown option is a build error.
- A `card` asks the person: a plan to approve, or a permission. It is `waiting`, `allowed` or `denied`, and the verdict takes the place of its buttons, so the card keeps its height. A `list` shows tasks; its number is how many are done, and the next one is running.
- `code` shows lines with their numbers. A line may be added or removed; then the part is a change, with a sign on every such line and the counts in its title. It can carry the buttons of a card and is then `accepted` or `rejected`. There is no second kind for a diff. A line does not wrap, and a line that is too long is an error of the scene.
- `media` is a picture the assistant makes: `working`, then `ready`. The picture is a drawing of our own in `_includes/jca/pictures/`, named by `picture`.
- `worker` is one of several agents: its name, its task and a bar that `progress` moves; `live` or `done`.
- `page` is a web page with fields and buttons, in the right region. Its state says who has it: `agent`, `person` or `done`, with a label and, while the assistant works, a frame in the accent colour. Taking over is a change of that state.
- A `composer` with `voice: true` has a microphone; in `listening` and `speaking` it shows a word and level bars, and the thread keeps the text of both sides.
- A `card` without `buttons` tells something, such as a limit or an error, and asks nothing.
- `command` is a command that runs: `live`, `done` or `failed`, with its output as rows.
- The thread is a list of parts that starts at the top. When it no longer fits, it stays at its end and the oldest parts leave at the top. A terminal draws the same kinds as rows on a character grid; other shells draw them as blocks. A scene can therefore move to another shell by changing `shell`.

**Layouts**

- Every shell except `phone` and `terminal` has a `wide` and a `compact` layout. The canvas chooses: `wide`, `classic` and `card` are wide, the four others compact. `compact` is 320 units wide and 480 high: one region at a time, sidebar as a drawer, the right region over the whole screen. A menu spans the width above the composer, so what it changes stays in sight. At 320, text of 13 units still reaches the floor of 11.1 inside the safe area of `vertical`; at 375 it would not.
- `phone` is the compact arrangement with a phone's outline, 320 by 640, and a touch dot as the pointer. `{% include jca/scene.html scene="…" shell="phone" %}` shows any scene in it, on any canvas.
- A page that is read on phones uses a compact canvas: at 320 CSS px a wide screen of 480 units would leave body text at about 9 px. Both demo scenes default to `portrait`.
- The markup is the same in every layout, and text that is streamed is split into words by Jekyll, not by the script, so the still and the playback place every letter alike. The layout is an attribute on the figure, `data-jca-layout`, and only CSS reads it, so the exporter can switch without a new build.
- `terminal`, `editor` and `browser` draw the same parts in another arrangement, chosen by `data-jca-shell` on the figure and read only by CSS. In a phone they become the ordinary thread, which is how such work is followed from a phone.
- The terminal is sized by columns and rows: 640 units hold about 80 columns, 320 about 40. Rows have a fixed height. What must line up, such as line numbers and signs, stands in CSS columns, not in columns of characters, so Korean text needs no cells of its own and the font of the reader's computer does not matter. The composer is a prompt line without a button.
- The browser puts the `right` region, the page, at the left under an address line made of the region's name, and the thread beside it. In `compact` the page covers the thread while the region is open.
- The editor puts the `right` region, the file, in the centre and always shows it in `wide`; the files stand at the left and the thread at the right.

**Geometry**

- Nobody types coordinates. `script/measure.mjs` opens the built page, reads the box of every part that a focus names, at the last frame of the step, and of every part a cursor goes to, at the frame it arrives, and writes `_data/jca/geometry/<scene>.yml` for `wide`, `compact` and `phone`: per step the focus box with its padding, and the points the cursor goes to. A `move` may say where in the part, as `at: [0.6, 0.7]`; the centre is the default. The file is committed, so the still knows the positions without a script.
- Text that can wrap declares its `lines`, one number or a pair for wide and compact. The layout reserves them, so a different font does not move the parts below. `measure.mjs` and a check name the text that needs more.
- The pointer starts at a fraction of the screen, `cursor: [0.8, 0.6]`, because the screen has three sizes.
- The tests check that every cursor tip lies in its part, again at the moment it presses, that what is pressed is in view at that moment, and every focus box contains its part, on the machine that runs them. They do not compare the numbers, because inline widths differ between fonts.

Alternatives: CSS anchor positioning (cannot feed the camera's scale); measuring in the reader's browser (the still would need a script); one file per product screen, as now (six products, two layouts and monthly changes).

## Consequences

- `assets/jca/jca.css` becomes a Liquid file that includes the parts' CSS from `_includes/jca/css/` and the numbers of `scenes.css`, which goes away. A site links one stylesheet, and the 150-line limit holds per part. Its gzip cap is measured on the built file.
- Changing a part means running `measure.mjs` again. The test names the scenes that went stale.
