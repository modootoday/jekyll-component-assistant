---
id: plan:jca/20261223062020
title: "Build the showcase site in English, in five pull request series"
status: archived
created: 2026-12-23T06:20:20Z
updated: 2026-12-24T00:04:29Z
---

# Build the showcase site in English, in five pull request series

**Finished on 2026-12-24.** All five series are merged and the site is public. What the site holds today is in `docs/`; the text below is the plan as it was carried out, so some of its numbers and formats are older.

## Goal

A public site at `https://modootoday.github.io/jekyll-component-assistant/` where a visitor sees within a few seconds what the kit draws, tries every scene in every shape, copies what they need, and takes the films. It is built from the kit itself, with the theme, under a strict policy, and CI measures it.

## Decisions this rests on

- adr:jca/20261223062019: The showcase site lives in docs, uses the theme by remote_theme, and copies the kit as any site does
- adr:jca/20261223074716: Everything in the repository is in English; translations are marked files
- adr:jca/20261223001000: The kit has one design of its own; a service is data, not a look
- adr:jca/20261223001008: Staging is drawn outside the camera, and showcase quality is measured

## Who comes, and what they need

| Visitor | Question | Page that answers |
| --- | --- | --- |
| Someone who makes lessons | Can I show this without copying a real product? | home, `/guides/services/` |
| Someone who writes a Jekyll site | How do I put a scene on my page? | `/guides/install/` |
| Someone who makes videos | Which shapes and files do I get? | `/recipes/shapes/`, `/recipes/films/`, `/guides/export/` |
| Someone who adds scenes | What parts and actions are there? | `/components/`, `/guides/scenes/`, `/reference/data/` |

## Pages

| Address | Holds |
| --- | --- |
| `/` | In the order of the theme's home page: a playable scene in the hero; why; one scene in three shapes; quick start; the film; the path through the docs; start now |
| `/guides/install/` | Copy three folders, link two files, write one line |
| `/guides/scenes/` | Write a scene from nothing, one step at a time |
| `/guides/services/` | Explain a real service: `explains`, `as_of`, the notice, the owners' rules; shows a scene of the site's own that names a service |
| `/guides/export/` | MP4, images, captions, sizes |
| `/components/` | Every kind of part as source and result, with its states |
| `/components/kitchen-sink/` | Every part and state on one page |
| `/scenes/` | All eleven scenes as stills, in three groups |
| `/scenes/<name>/` | The scene with controls for shape, frame and colour; its steps; the line to copy; the scene file; the films and images to download |
| `/recipes/shapes/` | One scene in the seven shapes, with size, safe area and where each is used |
| `/recipes/films/` | The showcase film, wide and vertical, with captions |
| `/reference/data/` | Scene keys, actions, states, canvases and services, drawn from the kit's data |
| `/reference/changelog/` | The changelog |
| `/404.html`, `/search.json`, `/llms.txt`, `/llms-full.txt` | From the theme |

Scene groups:

| Group | Scenes |
| --- | --- |
| Conversation | `ask-sources`, `make-image`, `talk` |
| Work handed over | `plan-approve`, `phone-approve`, `take-over`, `many-agents`, `new-project`, `limit-model` |
| Code | `fix-test`, `review-change` |

## Files

| Path | What |
| --- | --- |
| `docs/_config.yml`, `docs/_data/nav/` | the theme's release and settings, the menus |
| `docs/index.md`, `docs/guides/`, `docs/components/`, `docs/scenes/`, … | pages in plain Markdown |
| `docs/_includes/sections/` | `showcase` (the hero), `studio` (a scene and its controls), `cards`, `shapes`, `example`, `source`, `film` |
| `docs/_includes/head-custom.html` | the policy as a `<meta>` element, since Pages sends no headers |
| `docs/_sass/modootoday/_site.scss`, `docs/assets/site/` | colours, page width, `site.js` |
| `script/site.mjs` | copy the kit in, write the list of media, build, serve |
| `test/site.mjs` | the browser checks of the site |
| `.github/workflows/pages.yml` | render or reuse the films, build, deploy |

## Series

| # | Series | Done when |
| --- | --- | --- |
| 1 | **English.** Scenes, film, comments, messages, tests and the demo, measured again; a check that keeps it so | the check finds Hangul only in the files the ADR lists, and every existing check passes |
| 2 | **Frame.** `docs/` with home, install and 404; `script/site.mjs`; `test/site.mjs`; the `site` part in CI | CI builds the site with the theme and the checks pass; nothing is public |
| 3 | **Scenes and components.** `/scenes/`, eleven scene pages with their controls, `/components/`, `/recipes/shapes/` | every scene has a page, and the controls are checked on all shapes and frames |
| 4 | **Guides and films.** The other guides, `/recipes/films/`, `/reference/`, share images, search, Markdown twins and `llms.txt` | films play with captions under the policy, and `modootoday-check --strict --twins --links` passes |
| 5 | **Publish.** `pages.yml`, the Pages setting, the address in the README and in the repository | the public address passes the same browser checks |

The site becomes public only in series 5, after the maintainer has seen the finished build and approved it.

## Risks

- **Home page weight.** Every figure is live HTML. The home page holds at most four figures, and each has its own controls. Series 2 sets a cap from what it measures.
- **Reading on a phone.** A `wide` scene is too small at 390 pixels. Pages use `square` or `portrait` by default, and a scene page starts there.
- **Theme updates.** A new release can change how a page looks. It arrives as a pull request with screenshots of every page as an artifact.
- **Render time.** All scenes took 6.5 minutes when there were six. The films are split over parallel jobs and cached.

## Not in this plan

Translated pages, a blog, analytics, comments, an editor for scenes, a domain of its own, releases of the kit.
