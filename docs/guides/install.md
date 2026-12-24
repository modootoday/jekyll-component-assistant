---
title: Install
description: Copy three folders into a Jekyll site, link one stylesheet and one script, and put a scene on a page.
sections:
  - requirements
  - copy
  - link
  - use
  - {name: result, visual: play, scene: ask-sources, canvas: classic, script: site}
  - parameters
  - text
  - paper
  - many
  - colours
  - update
  - problems
---
# Install

The kit is a set of files you copy, not a gem or an npm package. Your site keeps building on GitHub Pages as before.

## Requirements

- A Jekyll site. The kit is tested on the classic GitHub Pages build: `github-pages` 232, Jekyll 3.10, in safe mode.
- No plugins and no npm packages.
- To export films and images, also Node 22, Chrome and ffmpeg. Showing scenes on a page needs none of them.

## Copy the kit

Download `jca-X.Y.Z.zip` from the latest [release](https://github.com/modootoday/jekyll-component-assistant/releases) and copy `_data`, `_includes` and `assets` into the root of your site. The fourth folder, `script`, is only for [measuring your own scenes](scenes.md#measure-it).

| Folder | Holds |
| --- | --- |
| `_data/jca` | Scenes, shapes, icons and measured positions |
| `_includes/jca` | The templates that draw each part |
| `assets/jca` | One stylesheet and the script for playback |

The kit cannot be used as a remote theme, because a remote theme does not pass on `_data`.

## Link the files

Add both lines to the `<head>` of your layout.

```html
<link rel="stylesheet" href="{{ '/assets/jca/jca.css' | relative_url }}">
<script type="module" src="{{ '/assets/jca/jca.js' | relative_url }}"></script>
```

Leave out the script if you only want still pictures.

## Put a scene on a page

```liquid
{% include jca/scene.html scene="ask-sources" canvas="classic" %}
```

## See the result

This is what the line above draws. It plays like a video: press **Play** or the picture, and drag the timeline. With the bar in focus, the left and right arrow keys go one step at a time.

## Parameters

Only `scene` is required.

| Parameter | Values | When left out |
| --- | --- | --- |
| `scene` | A file name in `_data/jca/scenes` | Required |
| `canvas` | `wide`, `classic`, `square`, `portrait`, `tall`, `vertical`, `card` | The scene's own shape |
| `shell` | `window`, `terminal`, `editor`, `browser`, `phone` | The scene's own frame |
| `still` | The name of a step | The scene's own still |
| `scheme` | `light`, `dark` | Follows the page |
| `controls` | `below` puts the bar under the picture, `button` leaves only a Play button there | Over the picture |
| `from`, `to` | The names of the first and the last step to play | The whole scene |
| `steps` | `false` hides the list of steps | Shown |
| `description` | What the picture shows, for people who cannot see it | The texts of the steps with `from` or `to`, else the scene's description |
| `captions` | `true` draws the step inside the picture, except on `card` | Not drawn |
| `lang` | `en`, `ko` for buttons and notices | The language of the page or site |

On pages read on phones, choose `portrait` or `square`. Text in a wide shape gets too small there.

## Beside a text

In a lesson, the picture often shows one step of a longer flow, and nothing may cover it.

```liquid
{% include jca/scene.html scene="new-project" canvas="square" from="open-dialog" to="type-name" controls="below" %}
```

The steps before `from` have already happened when the picture starts, and the bar and the list count only the steps from `from` to `to`. The still, on the page and in print, is the end of `to`. The same scene can stand on a page several times with other steps. [Write a lesson](lessons.md) shows how to place pictures without Liquid in the text.

## On paper

A figure prints its still and never breaks over two pages. It takes at most 100 by 110 millimetres and keeps its shape. Set other limits in your own stylesheet.

```css
.jca {
  --jca-print-width: 140mm;
  --jca-print-height: 150mm;
}
```

## Many scenes

`jca.css` holds the measured numbers of every scene of the site, about 0.2 to 0.5 KB each. With many scenes, let each page load only its own. Write a stylesheet that names them, for example `assets/lessons/projects.css`.

```liquid
---
layout: null
scenes: [new-project, plan-approve]
---
{% include jca/css/data.css scenes=page.scenes %}
```

Then link two files in place of `jca.css`. `common.css` is the same on every page, so a browser loads it once.

```html
<link rel="stylesheet" href="{{ '/assets/jca/common.css' | relative_url }}">
<link rel="stylesheet" href="{{ '/assets/lessons/projects.css' | relative_url }}">
```

A scene missing from the list says so on the page.

## Colours

Set the kit's colours in your own stylesheet, after the kit's.

```css
.jca {
  --jca-accent: #0b57d0;
  --jca-solid: #0b57d0;
  --jca-mark: #0b57d0;
}
```

If your pages have a dark scheme, set the dark values too, and check that the text stays readable on them.

## Update

Copy the three folders of the new release. Keep your own scenes in files with names of their own, so that the copy does not replace them. Below 1.0.0 the format may change in a minor version, so read the [changelog](https://github.com/modootoday/jekyll-component-assistant/blob/main/CHANGELOG.md) first.

## When something is wrong

- **A red message in place of the picture** — The scene has a mistake. The message names the part or step to fix.
- **A picture without buttons** — The script is not linked, or it lacks `type="module"`.
- **A picture without styles** — Jekyll builds `jca.css` from its parts. Copy the whole `_includes/jca` folder.
- **Blocked by a security policy** — The kit needs only `script-src 'self'` and `style-src 'self'`.
