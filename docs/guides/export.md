---
title: Export
description: Turn a scene into a WebM film, one image for each step and a caption file, in any of seven shapes.
sections:
  - setup
  - scene
  - files
  - {name: images, visual: stills, scene: plan-approve}
  - options
  - size
  - film
---
# Export films and images

One command turns a scene into a film, a set of images and captions. Each frame is drawn from its number, so nothing stutters or drops on a slow computer.

## Set up

You need Ruby 3.3, Node 22 or later, Chrome and ffmpeg. Clone the [repository](https://github.com/modootoday/jekyll-component-assistant) and install the gems once.

```sh
bundle install
```

If Chrome or ffmpeg is not found, set `CHROME` or `FFMPEG` to its path.

## Export one scene

```sh
node script/render.mjs plan-approve --canvas vertical --scheme dark
```

## What you get

The files go to `dist/`. Their names hold the scene, the shape and the colour scheme.

| File | Use |
| --- | --- |
| `plan-approve.vertical.dark.webm` | The film, without sound |
| `plan-approve.vertical.dark.plan.webp` | One image for each step, here the step `plan` |
| `plan-approve.vertical.dark.vtt` | Captions for a web player or a video service |

Browsers play and show these files. If a slide program, an editor or a video service does not take them, convert them.

```sh
ffmpeg -i dist/plan-approve.vertical.dark.webm -crf 16 -pix_fmt yuv420p film.mp4
ffmpeg -i dist/plan-approve.vertical.dark.plan.webp step.png
```

## One image for each step

The images are the last frame of each step, so they can stand in a slide deck or a handout one after another.

## Options

| Option | Values | When left out |
| --- | --- | --- |
| `--canvas` | One of the seven [shapes](../recipes/shapes.md) | `wide` |
| `--shell` | `window`, `phone` | `window` |
| `--scheme` | `light`, `dark` | `light` |
| `--size` | `720`, `1080`, `4k`, `8k` | `4k` for `wide`, `1080` for the others |
| `--captions` | Draws each step's sentence into the picture, except on `card` | Not drawn |
| `--master` | Adds a ProRes 4444 `.mov` for editing | Not made |
| `--no-notice` | Leaves out the notice about a service, when your own text says the same | Drawn |
| `--out` | A folder | `dist` |

## Choose a size

The name is the length of the picture's short side in pixels, so `1080` is 1920 × 1080 for `wide` and 1080 × 1920 for `vertical`. For `card` it is 1200 × 630.

Coloured text stays sharper in 4K, even when it is watched in 1080p. That is why `wide` starts there.

Fonts come from your computer, so letters can look a little different on another one.

## Join several scenes

A film joins scenes with title cards and captions. [Films](../recipes/films.md) shows how.
