---
toc: false
hero: {visual: showcase, scene: plan-approve, canvas: classic}
title: Home
description: One scene file in, an assistant's screen out — as a still, a playable figure, a printed page and a film.
sections:
  - {c: features, name: why, cols: 2}
  - {name: shapes, visual: shapes, scene: many-agents, canvases: [wide, square, vertical], names: [Wide, Square, Vertical], uses: ["Slides and video", "Posts and cards", Shorts], script: site}
  - {c: tabs, name: quickstart}
  - {name: film, visual: film}
  - journey
  - {c: cta, name: start}
---
# Show how an assistant works

jekyll-component-assistant draws an AI assistant's screen in code. One scene file gives the still, the playable figure, the printed page and the film. The design is our own, so no product's screen is copied.

[Get started](guides/install.md) [Browse scenes](scenes/index.md) [GitHub](https://github.com/modootoday/jekyll-component-assistant)

## Why modoo.today assistant

- **One file, every format** — Write the conversation and its steps once. Stills, playback, print and film come from it.
- **Works on GitHub Pages** — Liquid only, for the classic `github-pages` build. No plugins and no npm packages.
- **A design of its own** — No logos, brand fonts or copied screens. The icons come from Lucide, an open set.
- **Complete without JavaScript** — Every scene is a finished still first. The script only adds playback, under a strict CSP.

## One scene, every shape

The same scene fits seven shapes. The camera finds what matters in each step and fills the frame with it.

## Quick start

### Page

```liquid
{% include jca/scene.html scene="ask-sources" canvas="wide" %}
```

### Head

```html
<link rel="stylesheet" href="{{ '/assets/jca/jca.css' | relative_url }}">
<script type="module" src="{{ '/assets/jca/jca.js' | relative_url }}"></script>
```

### Scene file

```yaml
main:
  - {id: question, kind: message, state: hidden, text: Why does my soil stay wet?}
sequences:
  - name: ask
    label: The question appears.
    durationInFrames: 60
    focus: [question]
    actions:
      - {action: set, target: question, state: shown, fromFrame: 0, durationInFrames: 10}
```

## Six scenes in one film

One command joins the scenes, with title cards and captions.

## Your path through the docs

1. [Install](guides/install.md) the kit: copy three folders and link two files.
2. [Pick a scene](scenes/index.md) and paste its line into your page.
3. [Write your own](guides/scenes.md) from the [components](components/index.md).
4. [Explain a real service](guides/services.md) with its name, a date and a notice.
5. [Export](guides/export.md) films and images in any of the [shapes](recipes/shapes.md).

## Start now

[Install the kit](guides/install.md) [See every scene](scenes/index.md)
