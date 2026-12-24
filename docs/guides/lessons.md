---
title: Write a lesson
description: Put scenes between the paragraphs of a lesson with a plain Markdown link, and let the layout of your site draw them.
layout: lesson
pictures:
  press-plus: {scene: new-project, canvas: square, to: press-add, controls: below}
  name-it: {scene: new-project, canvas: square, from: open-dialog, to: type-name, controls: below}
sections:
  - write
  - {name: result, script: site}
  - pictures
  - layout
  - style
  - limits
---
# Write a lesson

A lesson needs its pictures between the paragraphs. You can write the include there, but then the text is no longer plain Markdown. With one layout, a link is enough.

This page uses that layout itself.

## Write the text

Put a link in a paragraph of its own. Its address is `#scene-` and a name, and its words say what the picture shows.

```markdown
Every project starts in the menu on the left.

[The plus button beside Projects](#scene-press-plus)

A dialog opens. Give the project a name that says what it is for.

[The name goes into the first field](#scene-name-it)

The new project then stands in the menu.
```

The text has no Liquid and no HTML. It passes checks that refuse them, and an AI tool that reads the Markdown finds the words of the link in the place of the picture.

## See the result

Every project starts in the menu on the left.

[The plus button beside Projects](#scene-press-plus)

A dialog opens. Give the project a name that says what it is for.

[The name goes into the first field](#scene-name-it)

The new project then stands in the menu.

## Name the pictures

A name can be a file in `_data/jca/scenes`: `#scene-ask-sources` draws the whole scene in its own shape.

To choose the steps, the shape or the place of the bar, describe the picture in the front matter of the page. Both pictures above come from one scene.

```yaml
layout: lesson
pictures:
  press-plus: {scene: new-project, canvas: square, to: press-add, controls: below}
  name-it: {scene: new-project, canvas: square, from: open-dialog, to: type-name, controls: below}
```

An entry takes `scene`, `canvas`, `still`, `from`, `to` and `controls`, with the values of the [parameters](install.md#parameters). Only `scene` is required.

## Add the layout

Install the kit and [link its files](install.md#link-the-files) first. Then save this as `_layouts/lesson.html`. In its second line, write the name of the layout that your lessons use now in place of `doc`.

```liquid
---
layout: doc
---
{%- comment -%}Draws a scene where a paragraph is only a link to #scene-<name>. The name is an entry of the page's pictures, or a scene.{%- endcomment -%}
{%- assign lesson_parts = content | split: '<p><a href="#scene-' -%}
{{- lesson_parts[0] -}}
{%- for lesson_part in lesson_parts offset: 1 -%}
  {%- assign lesson_link = lesson_part | split: '</p>' | first -%}
  {%- assign lesson_words = lesson_link | split: '</a>' -%}
  {%- if lesson_words.size == 1 -%}
    {%- assign lesson_name = lesson_link | split: '"' | first -%}
    {%- assign lesson_open = lesson_link | split: ">" | first | append: ">" -%}
    {%- assign lesson_close = lesson_link | append: '</p>' -%}
    {%- assign pic = page.pictures[lesson_name] -%}
    {%- assign lesson_scene = pic.scene | default: lesson_name -%}
    {%- assign lesson_text = lesson_words[0] | remove_first: lesson_open -%}
    {%- assign lesson_plain = lesson_text | strip_html -%}
<div class="lesson-picture">
{% include jca/scene.html scene=lesson_scene canvas=pic.canvas still=pic.still from=pic.from to=pic.to controls=pic.controls steps=false description=lesson_plain %}
<p>{{ lesson_text }}</p>
</div>
{{- lesson_part | remove_first: lesson_close -}}
  {%- else -%}
<p><a href="#scene-{{ lesson_part }}
  {%- endif -%}
{%- endfor -%}
```

It looks for paragraphs that hold only such a link, draws the scene there and puts the words of the link under it. A screen reader reads them as the description of the picture. All other links stay as they are.

## Style it

Add these lines to your own stylesheet. They keep a picture and its caption together, on the page and on paper.

```css
.lesson-picture { margin: 1.5rem 0; break-inside: avoid; }
.lesson-picture .jca { margin: 0 auto; }
.lesson-picture p { margin: .5rem 0 0; text-align: center; font-size: .9375rem; }
```

## Good to know

- **On GitHub** — The link leads nowhere there, so its words must say enough by themselves.
- **A wrong name** — The page shows a red message in the place of the picture.
- **Headings** — A heading that starts with the word "Scene" may have an anchor that starts with `scene-`. Do not put a link to it in a paragraph of its own.
- **Many scenes** — A page can [load the numbers of its own scenes only](install.md#many-scenes).
