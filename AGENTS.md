# AGENTS.md

The short entry point for coding agents and contributors. [CONTRIBUTING.md](CONTRIBUTING.md) is the long form and wins where they differ. `CLAUDE.md` imports this file.

`jekyll-component-assistant` (`jca`) is a Jekyll kit that has one assistant interface of its own for explaining how AI services work; one YAML scene gives the still, the web playback, the printed page, the WebM film and the WebP images. It builds on GitHub Pages (`github-pages` 232, `--safe`, no custom plugins). Sites copy it; it is not a gem or an npm package.

## Read order

1. `AGENTS.md` (this file).
2. `README.md` (scene data, parameters, actions).
3. `.spec/adr/` entries that govern what you change (`spec context <path>`).

## Commands

```sh
bundle install
npm run test:project
npm test
npm run test:site
bundle exec jekyll serve
node script/render.mjs new-project --canvas vertical --scheme dark
node script/measure.mjs
node script/commit-check.mjs
script/hooks/pre-push
```

`npm run test:project` needs no build or browser. `npm test` builds the demo and drives headless Chrome; `npm run test:site` does it for the showcase site.

## Rules

- Liquid only in `_includes/` and `_layouts/`: no custom Ruby plugins, no other gems.
- No npm dependencies, in the kit or in its tools.
- A frame is a function of its number: `stateAt` reads no clock, no earlier frame and no randomness. `_includes/jca/scene.html` and `_includes/jca/css/data.css` fold the actions by the same rules, so a new action changes both sides in one commit.
- Without JavaScript the still is complete.
- The kit runs under `script-src 'self'; style-src 'self'`: no `style` attributes, inline scripts or HTML string sinks.
- A screen is made of parts (`_data/jca/kinds.yml`, `_includes/jca/parts/`, `_includes/jca/css/`). The markup is the same in every layout; only CSS differs.
- One design: no themes, nothing named after a service. A part is judged by what it can explain (adr:jca/20261223001000). Icons only from Lucide, through `script/icons.mjs`.
- No company logos, brand fonts, official icons, service code or CSS. Service names only say which service is explained.
- `assets/jca/` files have gzip caps in `test/project/layout.test.mjs`, changed in the same diff.
- Caps: code at most 150 lines, tests 300, directories 12 files (one file per scene is exempt), `README*.md` 150 lines, this file 4096 bytes.
- Decisions go in `.spec/adr/` through the `spec` CLI (`specfold`), cited as `adr:jca/<timestamp>`; settle the ADR before changing code. CI refuses a `feat`, a `type!` or a ruleset change without `Refs: adr:jca/<id>` to an ADR already committed.
- Everything is in English, scenes and comments included (`test/project/language.test.mjs`); `README.ko.md` follows `README.md` in the same commit.
- Never push to `main`: branch, open a pull request, and it merges itself by rebase when CI passes. Use a draft to hold it back.
- Conventional Commits; a commit that changes shipped files under a type the changelog skips carries a `Changelog:` footer. Never edit `CHANGELOG.md` by hand.
- Public repository: no local paths, emails, tokens or internal notes.

## Where things live

| Path | What |
| --- | --- |
| `_data/jca/`, `_includes/jca/`, `assets/jca/` | the kit, copied into sites |
| `_layouts/`, `assets/demo/`, `index.html`, `stills.html` | the demo |
| `docs/` | the showcase site: plain Markdown on the theme, built by `script/site.mjs` with the kit copied in |
| `script/` | rendering, browser helpers, the commit check, hooks |
| `test/check.mjs`, `test/quality.mjs`, `test/site.mjs` | the build, browser, picture quality and site checks |
| `test/project/` | the checks that need no build |
| `.spec/` | decisions |

Done means the "Definition of done" checks in `CONTRIBUTING.md` pass.
