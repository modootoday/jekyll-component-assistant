---
id: adr:jca/20261223074716
title: Everything in the repository is in English; translations are marked files
status: active
created: 2026-12-23T07:47:16Z
updated: 2026-12-23T07:48:11Z
rel:
  governs: [_data/jca, _includes/jca, assets/jca, script, test]
---

# Everything in the repository is in English; translations are marked files

## Context

Public documents were English first (adr:jca/20261222233348), but the code was not. On 2026-12-23, 82 of 149 files held Hangul: the scenes, the demo, comments, error messages and tests. Decision records and commit messages were already in English, apart from four links to Korean law whose addresses are in Korean.

The kit is the pair of jekyll-theme-modootoday, whose code and site are in English with translations beside them. A visitor or contributor who reads that repository cannot read this one, and an English site full of Korean screens would not show what the kit does. The maintainer decided on 2026-12-23 that all documents and code are in English.

Tried in a throwaway copy the same day: all eleven scenes and the film were translated and measured again. No part needed more lines than it reserves, and the steps kept their lengths.

## Decision

Everything is written in English: documents, comments, error messages, test names, the demo, and the text inside the scenes the kit ships. The demo's `lang` is `en`, and labels fall back to `en`.

Hangul stays only where it is a translation or the thing being handled:

- `README.ko.md`, and later pages named `x.ko.md`;
- the `ko` values in `_data/jca/labels.yml` and `_data/jca/services.yml`, so that a Korean page still gets Korean buttons and notices;
- the letters `assets/jca/state.js` needs to type Korean one letter at a time, and the tests of it;
- the owner's name in `LICENSE` and the READMEs, and links whose address is in Korean.

Typing Korean letter by letter stays a feature of the kit. A site that writes Korean scenes loses nothing; the tests keep one Korean scene of their own, so that wrapping and typing in Korean stay checked after the shipped scenes are in English.

A test in `test/project/` lists these places and refuses Hangul anywhere else.

Scenes carrying two languages at once were rejected for now: every text would double, positions would have to be measured for each language, and no page needs it yet.

## Consequences

- The scenes, films and pictures change in one series, and positions are measured again.
- `CONTRIBUTING.md` and `AGENTS.md` change their language rule in the same series.
- A Korean site writes its own scenes, starting from an English one.
