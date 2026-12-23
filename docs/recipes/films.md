---
title: Films
description: Join scenes into one film with title cards and captions, then put it on a page.
sections:
  - {name: wide, visual: film}
  - {name: vertical, visual: film, shape: vertical}
  - list
  - render
  - page
  - rules
---
# Films

A film joins several scenes. Each one gets a title card, and the sentence of each step becomes a caption.

## Wide

Six scenes in about a minute and a half, for a slide or a web page. There is no sound.

## Vertical

The same six scenes for a phone. Nothing was edited by hand: the camera and the layout follow the shape.

## List the scenes

Create a file in `_data/jca/films`. Its name is the name of the film.

```yaml
title: Working with an assistant in six scenes
text: Ask, hand over, check
purpose: promote
scenes:
  - {scene: ask-sources}
  - {scene: plan-approve}
  - {scene: phone-approve, shell: phone}
```

## Render it

```sh
node script/film.mjs showcase --canvas wide
node script/film.mjs showcase --canvas vertical
```

Each command writes a WebM film, a caption file and a poster to `dist/`. A film can have any shape except `card`, which has no room for captions.

## Put it on a page

```html
<video controls preload="none" playsinline poster="/films/showcase.wide.light.webp" src="/films/showcase.wide.light.webm">
  <track kind="captions" srclang="en" label="English" src="/films/showcase.wide.light.vtt">
</video>
```

- `preload="none"` with a poster keeps the page light until someone presses play.
- The captions are already drawn in the picture. The separate file makes them available to screen readers and to translation.

## What a film may hold

A film with `purpose: promote` cannot hold a scene that [explains a real service](../guides/services.md). The command stops and names the scene. All scenes in a film run at 30 frames a second.
