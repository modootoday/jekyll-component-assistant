# jekyll-component-assistant

English | [한국어](README.ko.md)

A Jekyll kit with one assistant interface of its own, drawn in code, for explaining how AI services work: in lessons, documentation and videos. One scene file (YAML) gives the still, the web playback, the printed page, the MP4 and the images, in seven shapes from 16:9 to 9:16.

It does not copy the look of ChatGPT, Codex, Gemini, Antigravity, Grok or any other service. It has parts that can explain what they do. The kit is not affiliated with any AI service company and contains no company logos, brand fonts, official icons, service code or CSS. Icons come from [Lucide](https://lucide.dev).

It currently has one scene, `new-project`. More parts follow the [build plan](.spec/plan/20261223001010-build-the-ui-kit-in-seven-pull-request-series.plan.md). Nothing is released yet, and the scene format may change without an upgrade path.

## Use

```liquid
{% include jca/scene.html scene="new-project" canvas="vertical" %}
```

| Parameter | Meaning |
|---|---|
| `scene` | a file name in `_data/jca/scenes/` (required) |
| `canvas` | the shape, a name in `_data/jca/canvases.yml`: `wide`, `classic`, `square`, `portrait`, `tall`, `vertical` or `card`; the scene's `canvas` when left out |
| `still` | the step shown as the still; the scene's `still` when left out |
| `scheme` | `light` or `dark` to fix the colour scheme; follows the page when left out |
| `steps` | `false` hides the step list below the screen |

Link `assets/jca/jca.css` and `assets/jca/scenes.css` on the page. Jekyll fills in `scenes.css` from the scene data; without it the screen has no size. To change the colours, set the `--jca-*` properties of `jca.css` in your own stylesheet. For playback, add `assets/jca/jca.js` as `<script type="module">`. To use the kit in another site, copy `_data/jca`, `_includes/jca` and `assets/jca`. A remote theme does not pass on `_data`.

The kit runs under a strict Content Security Policy (`script-src 'self'; style-src 'self'`): it has no inline styles or scripts, and the checks run with that policy on.

## Folders

| Path | What it does |
|---|---|
| `_data/jca/scenes/` | scene data |
| `_data/jca/canvases.yml` | the shapes: size, safe area, zoom limit, export size, smallest text |
| `_data/jca/geometry/` | measured positions, written by `script/measure.mjs` |
| `_data/jca/icons.yml` | the Lucide icons in use, written by `script/icons.mjs` |
| `_includes/jca/` | the Liquid that draws the still |
| `assets/jca/` | CSS and the playback engine (no dependencies) |
| `script/render.mjs` | exports the MP4 and images |
| `script/measure.mjs` | measures where the cursor and the camera go |
| `script/icons.mjs` | adds Lucide icons: `node script/icons.mjs check` |
| `test/check.mjs` | build, browser and picture quality checks |
| `test/project/` | repository rules, checked without a build |
| `index.html`, `canvases.html`, `stills.html` | demo |

## Scene data

```yaml
screen: app
width: 480
height: 360
fps: 30
still: type-name            # the step shown without JavaScript and in print
cursor: {x: 380, y: 236}    # where the cursor starts
canvas: classic             # the shape when the page does not name one
ui: {}                      # text on the screen
sequences:                  # steps; each starts when the one before ends
  - name: press-add
    label: 왼쪽 메뉴에서 프로젝트 옆 +를 누릅니다.
    durationInFrames: 66
    focus: [section]        # the parts the camera shows; the whole screen when left out
    actions:
      - {action: move, target: section-add, fromFrame: 6, durationInFrames: 28}
```

`fromFrame` counts from 0 at the first frame of the step. An action finishes before its step ends. The still of a step is its last frame.

The camera fits the parts in `focus`, and the cursor, into the safe area of whichever canvas is used. Nobody types coordinates: after changing a scene or a part, run `node script/measure.mjs` and commit the file it writes.

| Action | On screen |
|---|---|
| `move` | the cursor goes to `target`; `at: [0.6, 0.7]` picks a place in it, the centre when left out |
| `mark` | draws an outline around `target`, during that step only |
| `press` | a circle spreads from the pressed point |
| `set` | changes `target` to a named `state`; a dialog has `open` and `closed` |
| `type` | types `text`; Korean syllables build up letter by letter |

Streaming answers will be added with the first scene that uses them.

`stateAt(scene, frame)` in `state.js` computes the screen from the frame number alone. It reads no clock and no earlier frame, so the same frame is always the same screen. The Web Animations API is not used: typing and opening dialogs would need their own calculation anyway, which would leave two methods side by side.

## Demo, export and checks

You need Ruby 3.3, Node 22 or later, Chrome and ffmpeg. There are no npm packages to install.

```sh
bundle install
bundle exec jekyll serve
node script/render.mjs new-project --canvas vertical --scheme dark
npm test
```

Exports go to `dist/` as `<scene>.<canvas>.<scheme>.mp4` and `<scene>.<canvas>.<scheme>.<step>.png`: 1920×1080 for `wide`, 1080×1920 for `vertical`. Set `CHROME` and `FFMPEG` to use other executables. Fonts come from the computer, so letter shapes can differ between computers.

## Contributing

Rules and workflow are in [CONTRIBUTING.md](CONTRIBUTING.md); [AGENTS.md](AGENTS.md) is the short form for coding agents.

## License

[MIT](LICENSE) © modootoday (모두의오늘). The icons in `_data/jca/icons.yml` are from Lucide, under the ISC and MIT licences printed in that file.
