# jekyll-component-assistant

[English](README.md) | 한국어

> 이 문서는 [README.md](README.md)의 번역입니다. 내용이 다르면 영어 문서가 우선합니다.

AI 서비스가 어떻게 작동하는지 강의자료, 문서, 영상에서 설명할 때 쓰는 Jekyll 키트입니다. 코드로 그린 자체 어시스턴트 화면 하나를 씁니다. 장면 데이터(YAML) 하나에서 정지 화면, 웹 재생, 인쇄, 영상과 이미지를 16:9부터 9:16까지 일곱 가지 모양으로 만듭니다. [쇼케이스 사이트](https://modootoday.github.io/jekyll-component-assistant/)에서 모든 장면을 재생해 볼 수 있습니다.

ChatGPT, Codex, Gemini, Antigravity, Grok 같은 서비스의 생김새를 베끼지 않습니다. 그 서비스들이 하는 일을 설명할 수 있는 부품을 갖춥니다. 각 AI 서비스 회사와 관계없으며, 회사의 로고, 전용 글꼴, 공식 아이콘, 서비스 코드나 CSS를 넣지 않습니다. 아이콘은 [Lucide](https://lucide.dev)를 씁니다.

장면은 열세 개이고, [기능 표](.spec/plan/20261223001010-build-the-ui-kit-in-seven-pull-request-series.plan.md)의 모든 줄에 장면이 있습니다. `ask-sources`(묻고, 생각하고, 출처와 함께 답하기), `limit-model`(한도에 닿아 모델 바꾸기), `plan-approve`(계획을 승인하고 맡기기), `phone-approve`(휴대폰에서 허락하거나 거절하기), `take-over`(웹 페이지를 맡기고 넘겨받기), `many-agents`(여러 에이전트가 함께 일하기), `fix-test`(터미널에서 실패한 테스트 고치기), `review-change`(편집기에서 바꾼 코드 살펴보기), `make-image`(그림 만들기), `talk`(말로 묻기), `attach-files`(파일을 붙이고 도우미를 이름으로 부르기), `change-setting`(오른쪽 위 메뉴와 켜고 끄는 설정), `new-project`입니다. 1.0.0 전에는 마이너 버전에서 장면 형식이 바뀔 수 있으며, 그때는 [변경 기록](CHANGELOG.md)에 옮기는 방법을 적습니다.

## 쓰기

```liquid
{% include jca/scene.html scene="ask-sources" canvas="vertical" %}
```

| 매개변수 | 뜻 |
|---|---|
| `scene` | `_data/jca/scenes/`의 파일 이름(필수) |
| `canvas` | 화면 모양. `_data/jca/canvases.yml`의 이름인 `wide`, `classic`, `square`, `portrait`, `tall`, `vertical`, `card` 가운데 하나. 기본값은 장면의 `canvas` |
| `shell` | `window`, `terminal`, `editor`, `browser`, `phone` 가운데 하나. 기본값은 장면에 적은 것 |
| `still` | 정지 화면으로 보일 단계 이름. 기본값은 장면의 `still` |
| `scheme` | `light`나 `dark`로 고정. 없으면 페이지를 따릅니다 |
| `controls` | `below`면 재생 막대를 그림 아래에 두고, `button`이면 그 자리에 재생 버튼만 둡니다. 없으면 그림 위에 겹칩니다 |
| `from`, `to` | 재생할 첫 단계와 마지막 단계. 장면의 한 부분만 보일 때 씁니다. 이때 정지 화면은 `to` 단계이고, 그림 설명은 이 단계들의 글입니다 |
| `steps` | `false`면 아래의 단계 글을 숨깁니다. 화면을 볼 수 없는 사람을 위한 그림 설명은 `description`으로 따로 정합니다 |
| `captions` | `true`면 단계 글을 화면 안에 자막으로도 보입니다. `card`에는 쓸 수 없습니다 |
| `lang` | 단추와 안내 띠의 언어. `en`이나 `ko`. 기본값은 페이지나 사이트의 `lang` |

`wide`, `classic`, `card`는 부품을 넓게 놓고, 나머지 캔버스는 좁은 배치를 씁니다. 휴대폰으로 읽는 페이지에는 `portrait`나 `square`를 쓰세요. 넓은 화면은 휴대폰에서 글자가 너무 작아집니다.

`{% include jca/title.html title="…" text="…" canvas="wide" %}`는 발표 자료나 영상에 쓸 제목 카드를 같은 화면 모양으로 그립니다.

페이지에 `assets/jca/jca.css`를 연결합니다. Jekyll이 부품과 장면 데이터로 이 파일을 만듭니다. 장면이 많은 사이트는 대신 `common.css`를 연결하고, 작은 스타일시트로 [그 페이지에서 쓰는 장면의 숫자만 실을 수 있습니다](docs/guides/install.md#many-scenes). 색을 바꾸려면 사이트의 스타일시트에서 `--jca-*` 값을 정합니다. 인쇄할 때의 최대 크기는 `--jca-print-width`와 `--jca-print-height`입니다. 재생하려면 `assets/jca/jca.js`를 `<script type="module">`로 더합니다. 브라우저의 기본 영상 플레이어처럼 보이고 움직이는 재생 막대가 생깁니다. 다른 사이트에서 쓰려면 [릴리스](https://github.com/modootoday/jekyll-component-assistant/releases)의 zip에서 `_data/jca`, `_includes/jca`, `assets/jca`를 복사합니다. 원격 테마로는 `_data`가 전달되지 않습니다.

엄격한 콘텐츠 보안 정책(`script-src 'self'; style-src 'self'`)에서도 작동합니다. 인라인 스타일과 스크립트가 없고, 검사도 이 정책을 켜고 돌립니다.

## 폴더

| 자리 | 하는 일 |
|---|---|
| `_data/jca/scenes/` | 장면 데이터 |
| `_data/jca/canvases.yml` | 화면 모양: 크기, 안전 영역, 안내 띠와 자막 자리, 확대 한도, 배치, 뽑는 크기, 가장 작은 글자 |
| `_data/jca/films/` | 영상: 제목, 용도, 이을 장면의 순서 |
| `_data/jca/services.yml` | 장면이 설명할 수 있는 서비스와 안내 글, 소유자의 규칙 |
| `_data/jca/kinds.yml`, `layouts.yml` | 부품의 종류와 상태, 좁은 화면과 휴대폰 화면의 크기 |
| `_data/jca/geometry/` | 측정한 위치. `script/measure.mjs`가 씁니다 |
| `_data/jca/icons.yml` | 쓰고 있는 Lucide 아이콘. `script/icons.mjs`가 씁니다 |
| `_includes/jca/` | 정지 화면을 그리는 Liquid. 부품마다 `parts/`와 `css/`에 파일이 하나씩 있고, 그림은 `pictures/`에 있습니다 |
| `assets/jca/` | CSS와 재생 엔진(의존성 없음) |
| `script/render.mjs` | 장면 하나를 WebM 영상, WebP 이미지, WebVTT 자막으로 뽑기 |
| `script/film.mjs` | 장면을 제목 카드와 함께 한 편으로 잇기 |
| `script/measure.mjs` | 커서와 카메라가 갈 위치 재기. 다른 폴더의 장면은 `--scenes <폴더> --out <폴더>` |
| `script/icons.mjs` | Lucide 아이콘 더하기: `node script/icons.mjs check` |
| `test/check.mjs` | 빌드, 브라우저, 화면 품질 검사 |
| `test/project/` | 빌드가 필요 없는 저장소 규칙 검사 |
| `index.html`, `canvases.html`, `stills.html`, `films.html` | 데모 |

## 장면 데이터

```yaml
name: 어시스턴트
width: 480                  # 넓은 화면의 크기. 좁은 화면은 layouts.yml에 있습니다
height: 360
fps: 30
still: answer               # 자바스크립트가 없거나 인쇄할 때 보일 단계
canvas: portrait            # 페이지에서 고르지 않을 때의 화면 모양
cursor: [0.7, 0.55]         # 커서의 첫 위치. 화면에 대한 비율
main:                       # 부품. side에는 메뉴, right에는 만드는 것, over에는 창을 둡니다
  - {id: question, kind: message, state: hidden, text: 화분 흙이 잘 안 마르는 이유는?}
  - {id: composer, kind: composer, placeholder: 무엇이든 물어보세요}
sequences:                  # 단계. 앞 단계가 끝나면 다음 단계가 시작합니다
  - name: ask
    label: 궁금한 것을 입력하고 보냅니다.
    durationInFrames: 120
    focus: [composer]       # 카메라가 비출 부품. 없으면 화면 전체
    actions:
      - {action: move, target: composer-send, fromFrame: 82, durationInFrames: 16}
```

| 부품 | 상태. 첫 번째가 기본값 |
|---|---|
| `nav`, `greeting`, `message`, `answer`, `files`(파일), `pointer`(사람의 커서) | `shown`, `hidden` |
| `activity`(생각, 검색, 도구 사용) | `live`, `folded`, `open`, `hidden` |
| `sources`(출처) | `folded`, `open`, `hidden` |
| `composer`(입력창) | `idle`, `ready`(입력하는 중), `working`. `voice: true`면 `listening`, `speaking`도 씁니다 |
| `menu`(입력창이나 오른쪽 위, 다른 부품의 메뉴) | `closed`, `open`. 고른 것은 `<id>-choice`로 바꿉니다 |
| `setting`(이름과 스위치) | `inactive`, `active`, `hidden` |
| `card`(계획, 권한 요청. `buttons`가 없으면 한도나 오류 알림) | `waiting`, `allowed`, `denied`, `hidden` |
| `list`(할 일) | `shown`, `hidden`. 숫자가 끝난 개수입니다 |
| `command`(명령과 출력) | `live`, `done`, `failed`, `hidden` |
| `code`(줄마다 `text`, `add`, `del`) | `shown`, `accepted`, `rejected`, `hidden` |
| `worker`(함께 일하는 에이전트 하나) | `live`, `done`, `hidden`. 숫자는 퍼센트입니다 |
| `media`(만드는 그림) | `working`, `ready`, `hidden`. `picture`에 그림 이름을 적습니다 |
| `page`(칸이 있는 웹 페이지) | `shown`, `agent`, `person`, `done`, `hidden`. 누가 쓰는 중인지 나타냅니다 |
| `dialog`(창), `side`(메뉴), `right`(오른쪽 영역) | `closed`, `open` |
| `agent`(어시스턴트의 커서) | `hidden`, `shown` |

부품 안의 자리는 `composer-send`처럼 부품의 id 뒤에 이름을 붙입니다. 부품은 id를 적어 다른 부품을 품을 수 있습니다. 입력창의 파일, 페이지의 설정, 창이나 메뉴 항목 버튼의 메뉴가 그렇습니다([장면 데이터](docs/reference/data.md)). 줄이 바뀔 수 있는 글에는 줄 수를 `lines: [1, 2]`(넓은 배치, 좁은 배치)처럼 적습니다. 모자라면 `measure.mjs`가 알려 줍니다. 코드는 줄이 바뀌지 않습니다. 좁은 배치에서 한 줄에 27자쯤 들어가고, 더 길면 `measure.mjs`가 알려 줍니다.

`fromFrame`은 단계의 첫 프레임을 0으로 셉니다. 동작은 단계가 끝나기 전에 마칩니다. 단계의 정지 화면은 그 단계의 마지막 프레임입니다.

카메라는 `focus`에 적은 부품과 커서를 어느 캔버스에서든 안전 영역에 맞춥니다. 좌표는 손으로 적지 않습니다. 장면이나 부품을 바꾼 뒤 `node script/measure.mjs`를 실행하고, 도구가 쓴 파일을 함께 커밋합니다.

| 동작 | 화면 |
|---|---|
| `move` | 커서가 `target`으로 갑니다. `at: [0.6, 0.7]`로 부품 안의 자리를 정하며, 기본값은 가운데입니다. `by: agent`를 적으면 어시스턴트의 커서가 움직입니다 |
| `mark` | `target`에 테두리를 두릅니다. 그 단계 안에서만 보입니다. `spot: true`를 적으면 테두리 대신 나머지를 어둡게 합니다 |
| `press` | 누른 자리에 원이 퍼집니다. `key: Enter`나 `key: [Ctrl, K]`를 적으면 원 대신 누른 키를 보입니다 |
| `set` | `target`을 그 부품의 다른 상태(`state`)로 바꿉니다 |
| `stream` | `target`의 내용이 흘러나옵니다. 답은 낱말마다, 활동과 출력, 코드는 줄마다 나옵니다 |
| `progress` | `target`의 숫자가 `to`까지 바뀝니다. 글에 적은 `{n}`, 할 일에서 끝난 개수, 막대의 길이입니다 |
| `type` | `text`를 입력합니다. 한글은 자모 순서로 쌓입니다 |

`state.js`의 `stateAt(scene, frame)`이 프레임 번호만으로 화면 상태를 계산합니다. 시계나 이전 프레임을 읽지 않으므로 같은 프레임은 늘 같은 화면입니다. Web Animations API는 쓰지 않았습니다. 글자 입력과 창 열림은 결국 따로 계산해야 해서 방식이 둘로 나뉘기 때문입니다.

## 실제 서비스 설명하기

```yaml
explains: chatgpt           # services.yml에 있는 이름
as_of: 2026-12-23           # 서비스가 어떻게 작동하는지 확인한 날
```

키트의 기본 장면은 서비스 이름을 쓰지 않으므로 안내도 없습니다. 어떤 제품을 다루는지 밝히는 장면을 직접 만들 때만 이 두 줄을 적으세요. 그러면 장면에 서비스 이름과 함께, 설명용으로 그린 그림이고 실제 화면이 아니며 소유자와 관계없다는 안내 띠가 나옵니다. 띠는 정지 화면, 인쇄, 영상의 모든 프레임에 남습니다. `as_of`가 없거나 목록에 없는 서비스를 적으면 그림 대신 오류가 나옵니다. `purpose: promote`는 자기 제품을 홍보할 때 씁니다. 이런 장면과 영상은 다른 서비스를 설명할 수 없고, 빌드나 뽑기가 거부합니다. 그림 둘레의 글이 같은 내용을 알린다면 `render.mjs --no-notice`로 띠를 뺄 수 있습니다.

안내 띠는 혼동할 위험을 줄일 뿐이며, 법률 자문이 아니고 그것만으로 문제가 해결되지도 않습니다. 공개하기 전에 `services.yml`에 링크한 소유자의 규칙을 읽으세요. 예를 들어 Google은 자사 제품을 보일 때 고치지 않은 실제 스크린샷을 쓰라고 합니다.

## 데모, 뽑기, 검사

Ruby 3.3, Node 22 이상, Chrome, ffmpeg가 필요합니다. npm 패키지는 설치하지 않습니다.

```sh
bundle install
bundle exec jekyll serve
node script/render.mjs ask-sources --canvas vertical --shell phone --scheme dark
node script/film.mjs showcase --canvas vertical
npm test
```

뽑은 파일은 `dist/`에 `<장면>.<캔버스>.<밝기>.webm`와 `<장면>.<캔버스>.<밝기>.<단계>.webp`로 저장됩니다(휴대폰 틀이면 캔버스 뒤에 `.phone`이 붙습니다). 자막은 `.vtt`로 저장합니다. `--size`는 `720`, `1080`, `4k`, `8k` 가운데 하나입니다. 색이 있는 글자가 더 선명하도록 `wide`는 `4k`, 나머지는 `1080`이 기본값입니다. `--captions`는 자막을 화면에 그려 넣습니다. 여러 장면을 이은 영상에는 늘 들어가고, 포스터가 `.webp`로 함께 나옵니다. `--master`는 편집용 ProRes 4444 `.mov`를 더합니다. `CHROME`과 `FFMPEG`로 실행 파일을 바꿀 수 있습니다. 글꼴은 PC에 있는 것을 쓰므로 PC가 다르면 글자 모양이 달라질 수 있습니다.

## 기여

규칙과 절차는 [CONTRIBUTING.md](CONTRIBUTING.md)에, 코딩 에이전트용 요약은 [AGENTS.md](AGENTS.md)에 있습니다(영어).

## 라이선스

[MIT](LICENSE) © modootoday (모두의오늘). `_data/jca/icons.yml`의 아이콘은 Lucide의 것이며, 그 파일에 적힌 ISC와 MIT 라이선스를 따릅니다.
