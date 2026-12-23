---
id: adr:jca/20261223062019
title: "The showcase site lives in docs, uses the theme by remote_theme, and copies the kit as any site does"
status: active
created: 2026-12-23T06:20:19Z
updated: 2026-12-23T07:48:10Z
rel:
  governs: [docs]
---

# The showcase site lives in docs, uses the theme by remote_theme, and copies the kit as any site does

## Context

The kit has no public page. The demo at the repository root is a plain sheet of figures that the checks and the exporter drive; it does not show a visitor what the kit is for. The maintainer asked for a complete showcase on GitHub Pages, built with [jekyll-theme-modootoday](https://github.com/modootoday/jekyll-theme-modootoday) through `remote_theme`.

Tried on 2026-12-23 with theme v1.20.0, and the pages again with v1.21.0, `github-pages` 232 and headless Chrome, in a throwaway copy:

- The kit and the theme work together under the kit's own test policy, stricter than the one the theme recommends: nothing blocked, no script errors, no sideways scrolling at 390 and 1280 pixels.
- With the theme's stylesheets on and off, the computed styles inside `.jca-stage` differ only in inherited text settings (`color-scheme`, `overflow-wrap`, `text-rendering`, `text-size-adjust`, font smoothing) and in `max-width: 100%` on icons. No size or position differs.
- The theme's light and dark button changes the scenes too, because both use `data-theme` on the root element.
- Changing `data-jca-canvas`, `data-jca-shell` and `data-jca-layout` on a figure and rendering again redraws the scene correctly on all seven canvases, in `window` and `phone`. A reader can switch shapes live with no change to the kit.
- `sections:`, and so the `visual:` hook, work only in the theme's `doc` layout.
- The root `Gemfile` alone does not load the remote theme with `jekyll build`. `github-pages build`, the command GitHub Pages runs, does.
- The build takes about 12 seconds that do not depend on the pages, mostly the theme's download and Sass, and about 0.3 seconds for each page.

A remote theme does not pass on `_data`, so a site has to hold the kit's three folders itself.

## Decision

**Place.** The site's source is `docs/`, with its own `_config.yml`. The root demo stays as it is, because the checks and the exporter need plain pages that build without a network; the root configuration excludes `docs`. `script/site.mjs` copies `docs/` and the three kit folders into `dist/site/` and builds there. The site therefore installs the kit exactly as the README tells other sites to, and a kit that only works in its own repository breaks the site's checks. The copies are never committed.

**Theme.** `remote_theme: modootoday/jekyll-theme-modootoday@v1.21.0`, a release and never a branch; a pull request moves it. The default preset, `csp: strict` and `asset_version: build`, without which a changed `jca.css` keeps its old address until the next theme release. Our colours go through the theme's token bridge. No theme file is shadowed except the hooks meant for it: `head-custom.html`, `_sass/modootoday/_site.scss` and `_includes/sections/`.

**Pages stay plain Markdown.** A page names a scene in front matter, `{visual: scene, scene: talk, canvas: wide}`, and one include in `docs/_includes/sections/` calls `jca/scene.html`. The body holds no Liquid, as the theme's rules ask. Tables of canvases, parts, states and services are drawn from the kit's own data, so they cannot fall behind it.

**One script entry.** Pages load `assets/site/site.js`, which imports `../jca/jca.js`. The theme adds a version query to the scripts it links, so linking `jca.js` directly and importing it as well would load it twice, and each figure would get two sets of buttons. Only `site.js` is registered with the theme.

**Works without a script.** Every scene is a complete still, every film has a poster, and the controls for shape, frame and colour appear only when its script runs.

**The same site as the theme's.** The kit and the theme are a pair, so a visitor who knows one site knows the other. The site takes from the theme's documentation site:

- the brand mark and the name beside it: "modoo.today theme" there, "modoo.today assistant" here;
- the header (menus, search, light and dark), the sidebar, the breadcrumb, the list of headings, the page footer with its links to edit and report, and the three footer columns, all from the same settings;
- five menus in the same order: Guides, Components, Scenes where the theme has Layouts, Recipes, Reference;
- the home page's order: the hero on the theme's own picture, Why, Quick start, Your path through the docs, Start now. The hero's drawing gives its place to a playable scene. Two sections are added, the shapes and the film;
- component pages as pairs of source and result.

The hero's include is named `showcase`, and the hero names no `script:`. The theme wraps a visual that has one in another element, and its hero layout then no longer applies.

**Language.** The site is in English, as the theme's is, with English scenes (adr:jca/20261223074716). A translation is a page beside its source, `x.ko.md`, as in the theme, and is not part of this decision.

**Scene titles are names.** A title stands in the sidebar, on a card and on a film's title card, so it has at most 20 characters, such as "Approve a plan". The scene's description says the rest. `test/project/scenes.test.mjs` checks this.

**Two purposes.** The home page and the film promote the kit, so they hold no scene that `explains` a service (adr:jca/20261223001000), and a test refuses one. The scene list holds the kit's own scenes, which name no service. The guide on real services shows one of the site's own that does, and it keeps its notice. The site uses no service's name in a title, a share image or a heading that promotes.

**Films and images come from the kit.** CI renders the showcase film, one MP4 per scene in `wide` and `vertical`, the captions as VTT, the posters, and each page's share image from the `card` canvas. The exports CI makes today are about 30 MB together, against the 1 GB a Pages site may have. They are never committed. A `<video>` is self-hosted, has `controls`, `preload="none"`, a poster and a caption track, and does not start by itself.

**Deployment.** GitHub Pages with GitHub Actions as its source, because a branch build could neither copy the kit nor hold the films. `pages.yml` runs after CI succeeds, once a day and by hand. It builds the head of `main`, and stops when that commit is already deployed. A push trigger is not enough: a merge made with the workflow's token starts no workflow (adr:jca/20261222234021). Films are rendered again only when the kit, its scenes or the exporter change, and otherwise come from a cache keyed on those files. Only the deploy job may write to Pages.

**Checks.** A `site` part in CI, covered by `required`:

- `modootoday-check --strict --twins --links`, from the theme's release archive, verified by checksum and attestation as the theme's starter sites do.
- In Chrome, on every page, at 390 and 1280 pixels, light and dark: nothing blocked, no errors, no sideways scrolling, no `jca-error`, one set of buttons for each figure.
- The theme changes nothing inside `.jca-stage` beyond the inherited settings listed above.
- Every scene has a page and every page's scene exists.

Rejected:

- **The site at the repository root**, built by Pages from the branch: every check and export would download the theme, pages for readers and pages for tests would share one configuration, and films would have to be committed.
- **A repository of its own**: a scene and the page that shows it could not change in one pull request.
- **The kit's folders committed again under `docs/`**: two copies that drift apart. Symbolic links do not help, since a safe build ignores them.

## Consequences

- The site can be previewed only through `script/site.mjs`, and needs a network the first time.
- The site is a second consumer of the kit, so mistakes in how it installs show up here first.
- `rubyzip` 2.4.1, held back by `github-pages` 232 and open to path traversal (fixed in 3.4.0), now unpacks an archive: the theme's release, from our own organisation. The theme's tags can be moved in principle, as its releases are not marked immutable. The risk is accepted until `github-pages` allows a newer version.
- The daily run can publish a merge up to a day late when the run after CI is missed.
- Turning on Pages is a change to the repository's settings that the maintainer approves.
