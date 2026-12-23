---
title: "Make a picture"
description: "Asked for a plant on a windowsill, the assistant shows its progress and then the finished picture in the chat."
toc: false
sections:
  - {name: try, visual: studio, scene: make-image, script: site}
  - {name: files, visual: files, scene: make-image}
  - {name: source, visual: source, scene: make-image}
---
# Make a picture

Asked for a plant on a windowsill, the assistant shows its progress and then the finished picture in the chat.

## Try it

Pick a shape, a frame and a colour. The line to copy follows your choice.

## Films and images

This command makes a film, one image for each step and a caption file, in any shape. [Export](../guides/export.md) lists its options.

```sh
node script/render.mjs make-image --canvas wide
```

## Scene file

This one file gives every picture above. Copy it and change the words to make your own.
