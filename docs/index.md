---
toc: false
hero: {visual: showcase, scene: plan-approve, canvas: classic}
title: Home
description: One scene file in, an assistant's screen out — as a still, a playable figure, a printed page and a film.
sections:
  - {c: features, name: why, cols: 2}
  - {name: shapes, visual: shapes, scene: many-agents, canvases: [wide, square, vertical], names: [Wide, Square, Vertical], uses: ["Slides and video", "Posts and cards", Shorts], script: site}
  - {c: tabs, name: quickstart}
  - {c: cta, name: start}
---
# Show how an assistant works

jekyll-component-assistant draws an AI assistant's screen in code. One scene file gives the still, the playable figure, the printed page and the film. The design is our own, so no product's screen is copied.

[Get started](guides/install.md) [GitHub](https://github.com/modootoday/jekyll-component-assistant)

## Why modoo.today assistant

- **One file, every format** — Write the conversation and its steps once. Stills, playback, print and MP4 come from it.
- **Works on GitHub Pages** — Liquid only, for the classic `github-pages` build. No plugins and no npm packages.
- **A design of its own** — No logos, brand fonts or copied screens. The icons come from Lucide, an open set.
- **Complete without JavaScript** — Every scene is a finished still first. The script only adds playback, under a strict CSP.

## One scene, every shape

The same scene fits seven shapes. The camera finds what matters in each step and fills the frame with it.

## Quick start

### Page

```liquid
{% raw %}{% include jca/scene.html scene="ask-sources" canvas="wide" %}{% endraw %}
```

### Head

```html
{% raw %}<link rel="stylesheet" href="{{ '/assets/jca/jca.css' | relative_url }}">
<script type="module" src="{{ '/assets/jca/jca.js' | relative_url }}"></script>{% endraw %}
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

## Start now

[Install the kit](guides/install.md) [Read the source](https://github.com/modootoday/jekyll-component-assistant)
