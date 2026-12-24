# jekyll-component-assistant

English | [한국어](README.ko.md)

A Jekyll kit with one assistant interface of its own, drawn in code, for explaining how AI services work: in lessons, documentation and videos. One scene file (YAML) gives the still, the web playback, the printed page, the film and the images, in seven shapes from 16:9 to 9:16. [See every scene play on the showcase site](https://modootoday.github.io/jekyll-component-assistant/).

It does not copy the look of ChatGPT, Codex, Gemini, Antigravity, Grok or any other service. It has parts that can explain what they do. The kit is not affiliated with any AI service company and contains no company logos, brand fonts, official icons, service code or CSS. Icons come from [Lucide](https://lucide.dev).

It has thirteen scenes, one or more for each thing in the [coverage table](.spec/plan/20261223001010-build-the-ui-kit-in-seven-pull-request-series.plan.md): `ask-sources` (ask, think, answer with sources), `limit-model` (reach a limit and change the model), `plan-approve` (approve a plan, then watch the work), `phone-approve` (allow or refuse on a phone), `take-over` (hand over a web page and take it back), `many-agents` (several agents at once), `fix-test` (fix a failing test in a terminal), `review-change` (review a change in an editor), `make-image`, `talk` (ask by voice), `attach-files` (add files and call a helper by name), `change-setting` (a menu at the top and a switch) and `new-project`. Below 1.0.0 the scene format may change in a minor version; the [changelog](CHANGELOG.md) then says how to upgrade.

## Use

```liquid
{% include jca/scene.html scene="ask-sources" canvas="vertical" %}
```

| Parameter | Meaning |
|---|---|
| `scene` | a file name in `_data/jca/scenes/` (required) |
| `canvas` | the shape, a name in `_data/jca/canvases.yml`: `wide`, `classic`, `square`, `portrait`, `tall`, `vertical` or `card`; the scene's `canvas` when left out |
| `shell` | `window`, `terminal`, `editor`, `browser` or `phone`; the one the scene names when left out |
| `still` | the step shown as the still; the scene's `still` when left out |
| `scheme` | `light` or `dark` to fix the colour scheme; follows the page when left out |
| `controls` | `below` puts the bar under the picture, `button` leaves only a Play button there; over the picture when left out |
| `from`, `to` | the first and the last step to play, for showing one part of a scene; the still is then the step `to` names, and the texts of these steps describe the picture |
| `steps` | `false` hides the step list below the screen; `description` sets other words for people who cannot see the picture |
| `captions` | `true` also shows the step as a caption inside the picture; not for `card` |
| `lang` | `en` or `ko` for the buttons and the notice; the page's or the site's `lang` when left out |

`wide`, `classic` and `card` lay the parts out wide; the other canvases use a narrow layout. On pages read on phones, use `portrait` or `square`: wide screens get too small there.

`{% include jca/title.html title="…" text="…" canvas="wide" %}` draws a title card in the same shapes, for a slide or a film.

Link `assets/jca/jca.css` on the page. Jekyll puts it together from the parts and the scene data. A site with many scenes can link `common.css` instead, and [load the numbers of a page's own scenes](docs/guides/install.md#many-scenes) from a small stylesheet. To change the colours, set its `--jca-*` properties in your own stylesheet; `--jca-print-width` and `--jca-print-height` limit its size on paper. For playback, add `assets/jca/jca.js` as `<script type="module">`; it adds a bar that looks and works like the one of a browser's video player. To use the kit in another site, copy `_data/jca`, `_includes/jca` and `assets/jca` from the zip of a [release](https://github.com/modootoday/jekyll-component-assistant/releases). A remote theme does not pass on `_data`.

The kit runs under a strict Content Security Policy (`script-src 'self'; style-src 'self'`): it has no inline styles or scripts, and the checks run with that policy on.

## Folders

| Path | What it does |
|---|---|
| `_data/jca/scenes/` | scene data |
| `_data/jca/canvases.yml` | the shapes: size, safe area, bands for the notice and the caption, zoom limit, layout, export size, smallest text |
| `_data/jca/films/` | films: a title, a purpose and the scenes in order |
| `_data/jca/services.yml` | the services a scene can explain, with the notice and the owner's rules |
| `_data/jca/kinds.yml`, `layouts.yml` | the kinds of parts with their states; the size of the narrow and phone screens |
| `_data/jca/geometry/` | measured positions, written by `script/measure.mjs` |
| `_data/jca/icons.yml` | the Lucide icons in use, written by `script/icons.mjs` |
| `_includes/jca/` | the Liquid that draws the still, with one file per part in `parts/` and `css/`, and drawings in `pictures/` |
| `assets/jca/` | CSS and the playback engine (no dependencies) |
| `script/render.mjs` | exports one scene: a WebM film, WebP images, WebVTT captions |
| `script/film.mjs` | joins scenes with title cards into one film |
| `script/measure.mjs` | measures where the cursor and the camera go; `--scenes <folder> --out <folder>` for scenes kept elsewhere |
| `script/icons.mjs` | adds Lucide icons: `node script/icons.mjs check` |
| `test/check.mjs` | build, browser and picture quality checks |
| `test/project/` | repository rules, checked without a build |
| `index.html`, `canvases.html`, `stills.html`, `films.html` | demo |

## Scene data

```yaml
name: Assistant
width: 480                  # the wide screen; the narrow ones are in layouts.yml
height: 360
fps: 30
still: answer               # the step shown without JavaScript and in print
canvas: portrait            # the shape when the page does not name one
cursor: [0.7, 0.55]         # where the cursor starts, as a share of the screen
main:                       # parts; `side` holds the menu, `right` what is made, `over` the dialogs
  - {id: question, kind: message, state: hidden, text: Why does my soil stay wet?}
  - {id: composer, kind: composer, placeholder: Ask anything}
sequences:                  # steps; each starts when the one before ends
  - name: ask
    label: Type a question and send it.
    durationInFrames: 120
    focus: [composer]       # the parts the camera shows; the whole screen when left out
    actions:
      - {action: move, target: composer-send, fromFrame: 82, durationInFrames: 16}
```

| Part | States, the first being the default |
|---|---|
| `nav`, `greeting`, `message`, `answer`, `files`, `pointer` (the person's cursor) | `shown`, `hidden` |
| `activity` (thinking, searching, tools) | `live`, `folded`, `open`, `hidden` |
| `sources` | `folded`, `open`, `hidden` |
| `composer` | `idle`, `ready` (typing), `working`; with `voice: true` also `listening`, `speaking` |
| `menu` (of the composer, at the top, or of another part) | `closed`, `open`; its choice is set as `<id>-choice` |
| `setting` (a name and a switch) | `inactive`, `active`, `hidden` |
| `card` (a plan, a permission; a limit or an error without `buttons`) | `waiting`, `allowed`, `denied`, `hidden` |
| `list` (tasks) | `shown`, `hidden`; its number is how many are done |
| `command` (a command and its output) | `live`, `done`, `failed`, `hidden` |
| `code` (lines as `text`, `add` or `del`) | `shown`, `accepted`, `rejected`, `hidden` |
| `worker` (one of several agents) | `live`, `done`, `hidden`; its number is a percentage |
| `media` (a picture being made) | `working`, `ready`, `hidden`; `picture` names a drawing |
| `page` (a web page with fields) | `shown`, `agent`, `person`, `done`, `hidden`: who is using it |
| `dialog`, `side` (the menu), `right` (a second region) | `closed`, `open` |
| `agent` (the assistant's cursor) | `hidden`, `shown` |

A place inside a part has the id of the part and a name, such as `composer-send`. A part can hold another one by naming its id: files in the composer, settings in a page, a menu in a dialog or in a button of a menu row ([scene data](docs/reference/data.md)). Text that can wrap says how many `lines` it takes, as one number or as wide and narrow: `lines: [1, 2]`. `measure.mjs` names the text that needs more. Code does not wrap: a line holds about 27 characters in the narrow layouts, and `measure.mjs` names a longer one.

`fromFrame` counts from 0 at the first frame of the step. An action finishes before its step ends. The still of a step is its last frame.

The camera fits the parts in `focus`, and the cursor, into the safe area of whichever canvas is used. Nobody types coordinates: after changing a scene or a part, run `node script/measure.mjs` and commit the file it writes.

| Action | On screen |
|---|---|
| `move` | the cursor goes to `target`; `at: [0.6, 0.7]` picks a place in it, the centre when left out; `by: agent` moves the assistant's cursor |
| `mark` | draws an outline around `target`, during that step only; `spot: true` dims everything else instead |
| `press` | a circle spreads from the pressed point; `key: Enter` or `key: [Ctrl, K]` shows key caps instead |
| `set` | changes `target` to one of its states |
| `stream` | the content of `target` appears: an answer word by word, an activity, output or code row by row |
| `progress` | the number in `target` runs to `to`: `{n}` in a text, the tasks done in a list, or a bar |
| `type` | types `text`; Korean syllables build up letter by letter |

`stateAt(scene, frame)` in `state.js` computes the screen from the frame number alone. It reads no clock and no earlier frame, so the same frame is always the same screen. The Web Animations API is not used: typing and opening dialogs would need their own calculation anyway, which would leave two methods side by side.

## Explaining a real service

```yaml
explains: chatgpt           # a name in services.yml
as_of: 2026-12-23           # the day you checked how the service works
```

The kit's own scenes name no service, so they carry no notice. Add these lines only when a scene of yours says which product it is about. The scene then shows the service's name and says that the picture is drawn for explanation, is not a screenshot and is not affiliated with the owner. The band stays in the still, the print and every frame. Without `as_of`, or with a service that is not in the list, the build shows an error instead. `purpose: promote` is for adverts of your own product: such a scene or film cannot explain a service, and the build or the export refuses it. `render.mjs --no-notice` leaves the band out when the text around the picture says the same.

The notice lowers the risk of confusion; it is not legal advice and settles nothing by itself. Read the owner's rules, linked in `services.yml`, before publishing. Google, for one, asks for real, unaltered screenshots when its products are shown.

## Demo, export and checks

You need Ruby 3.3, Node 22 or later, Chrome and ffmpeg. There are no npm packages to install.

```sh
bundle install
bundle exec jekyll serve
node script/render.mjs ask-sources --canvas vertical --shell phone --scheme dark
node script/film.mjs showcase --canvas vertical
npm test
```

Exports go to `dist/` as `<scene>.<canvas>.<scheme>.webm` and `<scene>.<canvas>.<scheme>.<step>.webp` (with `.phone` after the canvas for the phone), and the captions as `.vtt`. `--size` is `720`, `1080`, `4k` or `8k`: `4k` is the default for `wide`, because coloured text stays sharper, and `1080` for the others. `--captions` draws the captions into the picture; a film always has them, and comes with a poster as `.webp`. `--master` adds a ProRes 4444 `.mov` for editing. Set `CHROME` and `FFMPEG` to use other executables. Fonts come from the computer, so letter shapes can differ between computers.

## Contributing

Rules and workflow are in [CONTRIBUTING.md](CONTRIBUTING.md); [AGENTS.md](AGENTS.md) is the short form for coding agents.

## License

[MIT](LICENSE) © modootoday (모두의오늘). The icons in `_data/jca/icons.yml` are from Lucide, under the ISC and MIT licences printed in that file.
