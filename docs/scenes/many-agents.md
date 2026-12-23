---
title: "Split a task"
description: "Asked for an introduction page, the assistant splits research, writing and drawing between three agents and joins their results."
toc: false
sections:
  - {name: try, visual: studio, scene: many-agents, script: site}
  - {name: files, visual: files, scene: many-agents}
  - {name: source, visual: source, scene: many-agents}
---
# Split a task

Asked for an introduction page, the assistant splits research, writing and drawing between three agents and joins their results.

## Try it

Pick a shape, a frame and a colour. The line to copy follows your choice.

## Films and images

This command makes a film, one image for each step and a caption file, in any shape. [Export](../guides/export.md) lists its options.

```sh
node script/render.mjs many-agents --canvas wide
```

## Scene file

This one file gives every picture above. Copy it and change the words to make your own.
