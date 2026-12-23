---
title: "Fix a test"
description: "Asked to fix a failing test, the assistant runs it, changes one line of code and runs it again to see it pass."
toc: false
sections:
  - {name: try, visual: studio, scene: fix-test, script: site}
  - {name: files, visual: files, scene: fix-test}
  - {name: source, visual: source, scene: fix-test}
---
# Fix a test

Asked to fix a failing test, the assistant runs it, changes one line of code and runs it again to see it pass.

## Try it

Pick a shape, a frame and a colour. The line to copy follows your choice.

## Films and images

This command makes a film, one image for each step and a caption file, in any shape. [Export](../guides/export.md) lists its options.

```sh
node script/render.mjs fix-test --canvas wide
```

## Scene file

This one file gives every picture above. Copy it and change the words to make your own.
