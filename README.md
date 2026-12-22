# jekyll-component-assistant

English | [한국어](README.ko.md)

A Jekyll kit that draws the screens of AI chat services in code instead of screenshots. One scene file (YAML) gives the still, the web playback, the printed page, the MP4 and the images.

The kit is for explanation and is not affiliated with any AI service company. It contains no company logos, brand fonts, official icons, service code or CSS. The icons are drawn for this kit, and a service name on a screen only says which service is being explained.

It currently has one scene, `new-project`, and two themes: `default` (modootoday colours) and `chatgpt`.

## Use

```liquid
{% include jca/scene.html scene="new-project" theme="chatgpt" %}
```

| Parameter | Meaning |
|---|---|
| `scene` | a file name in `_data/jca/scenes/` (required) |
| `theme` | a file name in `_data/jca/themes/`; `default` when left out |
| `still` | the step shown as the still; the scene's `still` when left out |
| `scheme` | `light` or `dark` to fix the colour scheme; follows the page when left out |
| `steps` | `false` hides the step list below the screen |

Link `assets/jca/jca.css` and `assets/jca/scenes.css` on the page. Jekyll fills in `scenes.css` from the scene data; without it the screen has no size. For playback, add `assets/jca/jca.js` as `<script type="module">`. To use the kit in another site, copy `_data/jca`, `_includes/jca` and `assets/jca`. A remote theme does not pass on `_data`.

The kit runs under a strict Content Security Policy (`script-src 'self'; style-src 'self'`): it has no inline styles or scripts, and the checks run with that policy on.

## Folders

| Path | What it does |
|---|---|
| `_data/jca/scenes/` | scene data |
| `_data/jca/screens/` | for each screen layout, the points the cursor goes to and the areas the camera zooms to |
| `_data/jca/themes/` | the name each theme shows; colours are in `jca.css` |
| `_includes/jca/` | the Liquid that draws the still |
| `assets/jca/` | CSS and the playback engine (no dependencies) |
| `script/render.mjs` | exports the MP4 and images |
| `test/check.mjs` | build and browser checks |
| `test/project/` | repository rules, checked without a build |
| `index.html`, `stills.html` | demo |

## Scene data

```yaml
screen: app
width: 480
height: 360
fps: 30
still: type-name            # the step shown without JavaScript and in print
cursor: {x: 380, y: 236}    # where the cursor starts
zoom: narrow                # zoom only at widths of 400px or less; always zooms at every width
ui: {}                      # text on the screen
sequences:                  # steps; each starts when the one before ends
  - name: press-add
    label: 왼쪽 메뉴에서 프로젝트 옆 +를 누릅니다.
    durationInFrames: 66
    actions:
      - {action: move, target: section-add, fromFrame: 6, durationInFrames: 28}
```

`fromFrame` counts from 0 at the first frame of the step. An action finishes before its step ends. The still of a step is its last frame.

| Action | On screen |
|---|---|
| `move` | the cursor goes to `target` |
| `highlight` | draws an outline around `target`, during that step only |
| `click` | a circle spreads from the pressed point |
| `open` | a dialog opens |
| `zoom` | zooms to an area named in `views` and stays until the next `zoom`; print does not zoom |
| `type` | types `text`; Korean syllables build up letter by letter |

Streaming answers will be added with the first scene that uses them.

`stateAt(scene, frame)` in `jca.js` computes the screen from the frame number alone. It reads no clock and no earlier frame, so the same frame is always the same screen. The Web Animations API is not used: typing and opening dialogs would need their own calculation anyway, which would leave two methods side by side.

## Demo, export and checks

You need Ruby 3.3, Node 22 or later, Chrome and ffmpeg. There are no npm packages to install.

```sh
bundle install
bundle exec jekyll serve
node script/render.mjs new-project --theme chatgpt --scheme dark
npm test
```

Exports go to `dist/` as `<scene>.<theme>.<scheme>.mp4` and `<scene>.<theme>.<scheme>.<step>.png`. Set `CHROME` and `FFMPEG` to use other executables. Fonts come from the computer, so letter shapes can differ between computers.

## Contributing

Rules and workflow are in [CONTRIBUTING.md](CONTRIBUTING.md); [AGENTS.md](AGENTS.md) is the short form for coding agents.

## License

[MIT](LICENSE)
