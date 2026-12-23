---
title: "Allow or deny"
description: "On a phone, the person lets the assistant read a photo folder once, then refuses when it asks to delete photos."
toc: false
sections:
  - {name: try, visual: studio, scene: phone-approve, script: site}
  - {name: files, visual: files, scene: phone-approve}
  - {name: source, visual: source, scene: phone-approve}
---
# Allow or deny

On a phone, the person lets the assistant read a photo folder once, then refuses when it asks to delete photos.

## Try it

Pick a shape, a frame and a colour. The line to copy follows your choice.

## Films and images

This command makes a film, one image for each step and a caption file, in any shape. [Export](../guides/export.md) lists its options.

```sh
node script/render.mjs phone-approve --canvas wide --shell phone
```

## Scene file

This one file gives every picture above. Copy it and change the words to make your own.
