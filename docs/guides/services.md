---
title: Explain a service
description: Show how a real AI service works with the kit's own design, a date and a notice inside the picture.
sections:
  - how
  - {name: example, visual: play, scene: real-service, canvas: classic, script: site}
  - {name: services, visual: data, show: services}
  - rules
  - before
  - promote
---
# Explain a service

A lesson often has to say which product it is about. The kit lets a scene name a real service, while the picture stays our own drawing and says so.

## Name it in the scene

Add two lines to the scene file.

```yaml
explains: chatgpt      # a key from the table below
as_of: 2026-12-23      # the day you checked how the service works
```

The picture then carries a notice at the top. It names the service and says that the picture is drawn, is not a screenshot and is not affiliated with the owner. The notice stays in the still, in print and in every frame of a film.

## An example

This is [Ask by voice](../scenes/talk.md) with the two lines added. Its notice is part of the picture, so it stays when someone copies the image.

## Services in the list

Each service has a link to its owner's rules on names and screens, and the day we last read them.

To add one, write an entry in `_data/jca/services.yml` with the notice in each language you use.

## What the kit refuses

These mistakes show an error on the page instead of a picture.

- A service that is not in the list.
- A scene that names a service but has no `as_of` date.
- A scene with `purpose: promote` that also names a service.

## Before you publish

1. Check the service again. If it now works another way, change the scene and its date.
2. Read the owner's rules in the table. Google, for one, asks for real, unaltered screenshots when its products are shown.
3. Use the service's name only to say what you explain. Leave out its logo, its fonts and its icons.

> [!IMPORTANT]
> The notice lowers the risk of confusion. It is not legal advice and settles nothing by itself.

## Advertise your own product

Write `purpose: promote` in a scene or a film that advertises something of yours. It cannot name another company's service, and the build or the export stops if it does.
