---
title: "Approve a plan"
description: "With Plan first chosen, the assistant offers a plan of three steps for a club invitation, and once approved it works through them and writes the page beside the chat."
toc: false
sections:
  - {name: try, visual: studio, scene: plan-approve, script: site}
  - {name: files, visual: files, scene: plan-approve}
  - {name: source, visual: source, scene: plan-approve}
---
# Approve a plan

With Plan first chosen, the assistant offers a plan of three steps for a club invitation, and once approved it works through them and writes the page beside the chat.

## Try it

Pick a shape, a frame and a colour. The line to copy follows your choice.

## Films and images

This command makes a film, one image for each step and a caption file, in any shape. [Export](../guides/export.md) lists its options.

```sh
node script/render.mjs plan-approve --canvas wide
```

## Scene file

This one file gives every picture above. Copy it and change the words to make your own.
