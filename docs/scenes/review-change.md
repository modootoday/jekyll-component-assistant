---
title: "Review a change"
description: "Asked to review a change in the editor, the assistant points out that an empty list breaks it and offers a fix, which the person accepts."
toc: false
sections:
  - {name: try, visual: studio, scene: review-change, script: site}
  - {name: files, visual: files, scene: review-change}
  - {name: source, visual: source, scene: review-change}
---
# Review a change

Asked to review a change in the editor, the assistant points out that an empty list breaks it and offers a fix, which the person accepts.

## Try it

Pick a shape, a frame and a colour. The line to copy follows your choice.

## Films and images

This command makes a film, one image for each step and a caption file, in any shape. [Export](../guides/export.md) lists its options.

```sh
node script/render.mjs review-change --canvas wide
```

## Scene file

This one file gives every picture above. Copy it and change the words to make your own.
