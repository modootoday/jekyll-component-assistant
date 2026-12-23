---
id: adr:jca/20261223001004
title: "Screens are composed from typed parts in regions, with a wide and a compact layout"
status: draft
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

- A screen is a **shell** with **regions** that hold **parts**, all named in scene data. Shells: `window`, `browser`, `editor`, `terminal`, `phone`, `panel` (a side panel over a host) and `bare`. Regions: `side`, `main`, `right`, `bottom`, `over`. Their proportions are data, and opening or closing a region is a state. `main` may be split into two to four panes with a thread each, for several agents at once; `compact` shows the pane that has the focus.
- A part has an `id`, a `kind` and a `state`. Each kind is one Liquid include and one CSS file. The first set: `nav`, `message`, `answer`, `activity` (thinking, search, tools and agents are one disclosure block with rows), `composer`, `card` (approval, question, error, limit), `code`, `diff`, `list` (plan, tasks, files), `menu`, `dialog`, `media`, `sources`.
- The thread is a list of parts. A terminal draws the same kinds as rows on a character grid; other shells draw them as blocks. A scene can therefore move to another shell by changing `shell`.

**Layouts**

- Every shell except `phone` and `terminal` has a `wide` and a `compact` layout. The canvas chooses; the scene can override. `compact` is about 375 units wide: one region at a time, sidebar as a drawer, menus as bottom sheets.
- The terminal is sized in columns and rows: 80×24, 120×40, and 40 columns for `compact`. The grid sets each cell's width, and a Korean character takes two cells, whatever the font does.

**Geometry**

- Nobody types coordinates. `script/measure.mjs` opens the built page, reads the box of every part that a cursor or a focus names, at the last frame of the step that uses it, and writes `_data/jca/geometry/<scene>.yml` for both layouts: per step the focus box with its padding, and the points the cursor goes to. A `move` may say where in the part, as `at: [0.6, 0.7]`; the centre is the default. The file is committed, so the still knows the positions without a script.
- Text that can wrap declares its `lines`. The layout reserves them, so a different font does not move the parts below. A check fails when the text needs more.
- The tests check that every cursor tip lies in its part and every focus box contains its part, on the machine that runs them. They do not compare the numbers, because inline widths differ between fonts.
- New parts enter at the bottom of the thread and push the older ones up. That is layout, not an action.

Alternatives: CSS anchor positioning (cannot feed the camera's scale); measuring in the reader's browser (the still would need a script); one file per product screen, as now (six products, two layouts and monthly changes).

## Consequences

- `assets/jca/jca.css` becomes a Liquid file that includes the parts' CSS and the numbers of `scenes.css`. A site links one stylesheet, and the 150-line limit holds per part. `scenes.css` goes away in the same release.
- Changing a part means running `measure.mjs` again. The test names the scenes that went stale.
