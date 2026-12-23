# Contributing

The conventions follow [jekyll-theme-modootoday](https://github.com/modootoday/jekyll-theme-modootoday). What was adopted, changed and left out, and why, is in adr:jca/20261222233348.

Everything is written in English: documents, code comments, messages, tests and the text inside the scenes (adr:jca/20261223074716). `README.ko.md` is a translation: change `README.md` first, then the translation in the same commit. When they differ, English wins. `test/project/language.test.mjs` lists the few other places that hold Korean, such as the labels and notices for Korean pages, and refuses it anywhere else.

[AGENTS.md](AGENTS.md) is the short form of this file. A command or rule that changes here changes there in the same commit.

## Setup

Ruby 3.3, Node 22 or later, Chrome, and ffmpeg for `script/render.mjs` and `script/film.mjs`. There is nothing to install from npm.

```sh
bundle install
git config core.hooksPath script/hooks
```

The second line turns on the pre-push hook. It runs the checks that need no build; CI runs them again, so `--no-verify` only delays a failure.

## Workflow

`main` takes changes only through pull requests, the maintainer's included (adr:jca/20261222234021).

1. Branch from `main` (`feat/upload-scene`, `fix/print-margin`), or fork the repository first.
2. Settle the decision when a change needs one (see Decisions).
3. Run `npm run test:project` and `npm test`, then open a pull request. Open it as a draft while it should not merge.
4. A pull request from a branch of this repository merges itself, by rebase, once the `required` check passes and every conversation is resolved. The maintainer merges those from forks, Dependabot's major updates, and those that change `.github/workflows/` (`gh pr merge --auto --rebase`).

Each commit lands with its own message, so tidy the branch before it merges: fold corrections into the commit they correct.

### CI

| Job | What it checks |
| --- | --- |
| project rules | `npm run test:project` and the commit messages |
| workflows and decisions | `actionlint`, `spec check` and the public-surface guard |
| build and browser checks | `npm test` on the versions GitHub Pages runs, in four jobs at once: `pages`, `frames`, `stills`, `pixels`. `npm test -- stills` runs one of them |
| showcase site | every scene and the showcase film at 1080p, wide and vertical, in the `export-*` artifacts; then `npm run test:site` with them, and the theme's own checker from its release; every page as a picture is in the `site-pages` artifact |
| required | all of the above; the only check the ruleset names |

The rulesets are in `.github/rulesets/`. After changing one, the maintainer applies it:

```sh
gh api repos/modootoday/jekyll-component-assistant/rulesets --jq '.[] | "\(.id) \(.name)"'
gh api -X PUT repos/modootoday/jekyll-component-assistant/rulesets/<id> --input .github/rulesets/main.json
```

## Commits and the changelog

`CHANGELOG.md` is generated from commit messages by [git-cliff](https://git-cliff.org/) (`cliff.toml`), so the commit is where a change note is written. A subject is a Conventional Commit, `type(scope): text`, and the text reads as a changelog line.

| Type | Section |
| --- | --- |
| `feat` | Added |
| `fix` | Fixed (`fix(security)`: Security) |
| `perf`, and any `type!` | Changed (`type!` with a "Breaking" mark) |
| `docs`, `refactor`, `test`, `ci`, `chore`, `build`, `style`, `revert` | left out |

Footers, in the last paragraph of the message:

| Footer | Effect |
| --- | --- |
| `Changelog: <text>` | the line to show instead of the subject; puts a skipped type in Changed |
| `Changelog: none` | leaves the commit out |
| `Refs: adr:jca/<id>` | the ids after the line; required on `feat`, `type!` and changes to `.github/rulesets/` |
| `Migration: <text>` | "Upgrade: …" after the line, for sites that copied the kit |
| `Deprecated: <text>`, `Removed: <text>` | the line, in that section |
| `BREAKING CHANGE: <text>` | Changed, with the "Breaking" mark |

A commit that touches shipped files (`_data/jca/`, `_includes/jca/`, `assets/jca/`, `README*.md`, `LICENSE`) under a skipped type needs a `Changelog:` footer. `node script/commit-check.mjs [RANGE]` checks this.

## Decisions

A decision lives in an ADR under `.spec/adr/`, not in a commit message or a chat. Write one when a change:

- sets or moves a rule, a limit or an exception;
- changes what sites rely on: include parameters, the scene data format, action names, `data-jca-*` attributes, `--jca-*` properties, exports of `jca.js` and `state.js`;
- changes how the project is built, tested or released;
- picks one of several reasonable designs that a later contributor could undo without knowing why.

```sh
spec new adr --governs <path> --title "<the decision, as a sentence>" --write
spec check
```

The decision comes before the code. The commit check refuses a `feat`, a breaking change or a ruleset change without a `Refs:` footer, and a reference to an ADR that is not in the tree at that commit (adr:jca/20261222234527).

An ADR for upcoming work starts as `draft` and becomes `active` with the change that implements it. When the code shows the draft was wrong, correct the draft first. Never name a `.spec/` file by hand. Everything in `.spec/` is public.

## Definition of done

Every change passes `npm run test:project`, `npm test` and `spec check`, with the files of its kind updated in the same commit.

| Change | Files to touch |
| --- | --- |
| Scene | `_data/jca/scenes/`, with a title of at most 20 characters; the demo page; `test/check.mjs`, which names the scenes it checks, and `measure.mjs`; look at `dist/sheet.*.png` |
| Service | `_data/jca/services.yml`: read the owner's rules and set `checked`; `test/project/services.test.mjs` warns after 90 days |
| Part or scene layout | `node script/measure.mjs`, and commit `_data/jca/geometry/` |
| Kind of part | `_data/jca/kinds.yml`, `_includes/jca/parts/`, `_includes/jca/css/`; how it is drawn from a state in `assets/jca/screen.js`; the list in both READMEs |
| Canvas | `_data/jca/canvases.yml`, with its bands for the notice and the caption, export size and smallest text; the list in both READMEs |
| Film | `_data/jca/films/`; look at `films.html` |
| Page of the showcase site | `docs/`, in plain Markdown with no HTML; its place in `docs/_data/nav/`; `npm run test:site`; look at `dist/site/shots/` |
| Theme release | `remote_theme` in `docs/_config.yml`, with `THEME` and its checksum in `site.yml`; look at `dist/site/shots/` |
| Icon | `node script/icons.mjs <name>`; never edit `_data/jca/icons.yml` by hand |
| Action | `stateAt` in `state.js` and the same fold in `_includes/jca/scene.html` or, for the cursor and the camera, `_includes/jca/css/data.css`; the action table in both READMEs; an ADR when it changes the format |
| Include parameter | `_includes/jca/scene.html`; the parameter table in both READMEs |
| File in `assets/jca/`, or a part's CSS | the cap in `test/project/layout.test.mjs`, or `CSS_CAP` in `test/check.mjs` for the built stylesheet: measured gzip size plus 10 %, rounded up to 128 bytes |
| Rule, limit or exception | an ADR; `AGENTS.md` and this file; the test that enforces it |
| Release | [RELEASING.md](RELEASING.md) |

## Showcase quality

`npm test` measures every scene on every canvas, light and dark (`test/quality.mjs`, adr:jca/20261223001008): image size, focus, text size, pointer over text, text cut off, and contrast read from the pixels. Every press is checked in playback: the cursor must be on its target at that moment, and the target in view. Focus, text size and cut text are measured a second time with captions on. The camera's pace is checked with the scene data. The rules cover the parts a step names; the rest of the screen is context.

A passing run shows that nothing is wrong, not that the picture is good. It writes `dist/sheet.<scheme>.<part>.png` with every still, and CI keeps them as the `contact-sheet` artifact. Look at them before asking for a review. A new rule comes with a broken example in the check that breaks scenes on purpose.

## The showcase site

`docs/` is a site of its own that installs the kit as any site does (adr:jca/20261223062019). `npm run site` copies the kit in, builds with the command GitHub Pages runs and serves the result on port 4000. It needs a network, because the theme is downloaded. Run it again after a change. The copies and the build stay in `dist/site/`.

`npm run test:site` opens every page at 390 and 1280 pixels, light and dark. The home page holds at most four scenes and no scene that names a service, and its HTML has a gzip cap, `HOME_CAP` in `test/site.mjs`, set like the other caps. `npm run test:site -- <address>` checks the public site against the last build.

Films and images are never committed. The build takes what it finds in `dist/media` (`--out dist/media` on `render.mjs` and `film.mjs`, at `--size 1080`) and leaves out what is missing; `site.yml` renders them all and builds the site with them. Write Liquid in a page's code as a reader copies it: the build escapes it. `docs/_scenes/` holds scenes only the site has. When one changes, measure it as a scene of the kit and move its geometry back.

`pages.yml` publishes [the site](https://modootoday.github.io/jekyll-component-assistant/) from the head of `main` after a merge, once a day and by hand, then checks the public address (adr:jca/20261223213125). `commit.txt` on the site names the commit that is public.

## Project layout

`test/project/layout.test.mjs` enforces the measurable parts.

1. **Standards first.** Where Jekyll, Bundler or npm fix a place or a name, use it.
2. **One responsibility per file.** When a file grows a second job, split it.
3. **Group by context.** A directory holds at most 12 files, apart from the repository root, `.spec/adr/`, and the folders with one file for each scene: `_data/jca/scenes/`, `_data/jca/geometry/` and `docs/scenes/`.
4. **Short files.** Code in `script/`, `assets/`, `_includes/` (CSS) and `test/` stays at 150 lines, a test at 300. Exceptions are listed with a reason in `LONG_OK`, and the test fails when one no longer applies.

## Conduct and security

This project follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
