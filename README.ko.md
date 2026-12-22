# jekyll-component-assistant

[English](README.md) | 한국어

> 이 문서는 [README.md](README.md)의 번역입니다. 내용이 다르면 영어 문서가 우선합니다.

AI 채팅 서비스의 화면을 캡처 대신 코드로 그리는 Jekyll 키트입니다. 장면 데이터(YAML) 하나에서 정지 화면, 웹 재생, 인쇄, MP4와 이미지를 만듭니다.

각 AI 서비스 회사와 관계없는 설명용 키트입니다. 회사의 로고, 전용 글꼴, 공식 아이콘, 서비스 코드나 CSS를 넣지 않습니다. 아이콘은 직접 그렸고, 화면에 나오는 서비스 이름은 어느 서비스를 설명하는지 알리는 데만 씁니다.

지금은 첫 장면 `new-project`와 테마 `default`(모두의오늘 색), `chatgpt`가 있습니다.

## 쓰기

```liquid
{% include jca/scene.html scene="new-project" theme="chatgpt" %}
```

| 매개변수 | 뜻 |
|---|---|
| `scene` | `_data/jca/scenes/`의 파일 이름(필수) |
| `theme` | `_data/jca/themes/`의 파일 이름. 기본값 `default` |
| `still` | 정지 화면으로 보일 단계 이름. 기본값은 장면의 `still` |
| `scheme` | `light`나 `dark`로 고정. 없으면 페이지를 따릅니다 |
| `steps` | `false`면 아래의 단계 글을 숨깁니다 |

페이지에 `assets/jca/jca.css`와 `assets/jca/scenes.css`를 연결합니다. `scenes.css`는 Jekyll이 장면 데이터로 채우며, 없으면 화면의 크기가 정해지지 않습니다. 재생하려면 `assets/jca/jca.js`를 `<script type="module">`로 더합니다. 다른 사이트로 옮길 때는 `_data/jca`, `_includes/jca`, `assets/jca`를 복사합니다. 원격 테마로는 `_data`가 전달되지 않습니다.

엄격한 콘텐츠 보안 정책(`script-src 'self'; style-src 'self'`)에서도 작동합니다. 인라인 스타일과 스크립트가 없고, 검사도 이 정책을 켜고 돌립니다.

## 폴더

| 자리 | 하는 일 |
|---|---|
| `_data/jca/scenes/` | 장면 데이터 |
| `_data/jca/screens/` | 화면 틀마다 커서가 갈 자리와 확대해 비출 자리의 좌표 |
| `_data/jca/themes/` | 테마마다 보일 이름. 색은 `jca.css`에 있습니다 |
| `_includes/jca/` | 정지 화면을 그리는 Liquid |
| `assets/jca/` | CSS와 재생 엔진(의존성 없음) |
| `script/render.mjs` | MP4와 이미지 뽑기 |
| `test/check.mjs` | 빌드와 브라우저 검사 |
| `test/project/` | 빌드가 필요 없는 저장소 규칙 검사 |
| `index.html`, `stills.html` | 데모 |

## 장면 데이터

```yaml
screen: app
width: 480
height: 360
fps: 30
still: type-name            # 자바스크립트가 없거나 인쇄할 때 보일 단계
cursor: {x: 380, y: 236}    # 커서의 첫 위치
zoom: narrow                # 폭 400px 이하에서만 확대. always면 늘 확대
ui: {}                      # 화면에 보일 글
sequences:                  # 단계. 앞 단계가 끝나면 다음 단계가 시작합니다
  - name: press-add
    label: 왼쪽 메뉴에서 프로젝트 옆 +를 누릅니다.
    durationInFrames: 66
    actions:
      - {action: move, target: section-add, fromFrame: 6, durationInFrames: 28}
```

`fromFrame`은 단계의 첫 프레임을 0으로 셉니다. 동작은 단계가 끝나기 전에 마칩니다. 단계의 정지 화면은 그 단계의 마지막 프레임입니다.

| 동작 | 화면 |
|---|---|
| `move` | 커서가 `target`으로 갑니다 |
| `highlight` | `target`에 테두리를 두릅니다. 그 단계 안에서만 보입니다 |
| `click` | 누른 자리에 원이 퍼집니다 |
| `open` | 창이 열립니다 |
| `zoom` | `views`에 정한 자리를 확대해 비춥니다. 다른 자리를 비출 때까지 이어집니다. 인쇄에서는 확대하지 않습니다 |
| `type` | `text`를 입력합니다. 한글은 자모 순서로 쌓입니다 |

답변 스트리밍은 쓰는 장면을 만들 때 더합니다.

`jca.js`의 `stateAt(scene, frame)`이 프레임 번호만으로 화면 상태를 계산합니다. 시계나 이전 프레임을 읽지 않으므로 같은 프레임은 늘 같은 화면입니다. Web Animations API는 쓰지 않았습니다. 글자 입력과 창 열림은 결국 따로 계산해야 해서 방식이 둘로 나뉘기 때문입니다.

## 데모, 뽑기, 검사

Ruby 3.3, Node 22 이상, Chrome, ffmpeg가 필요합니다. npm 패키지는 설치하지 않습니다.

```sh
bundle install
bundle exec jekyll serve
node script/render.mjs new-project --theme chatgpt --scheme dark
npm test
```

뽑은 파일은 `dist/`에 `<장면>.<테마>.<밝기>.mp4`와 `<장면>.<테마>.<밝기>.<단계>.png`로 저장됩니다. `CHROME`과 `FFMPEG`로 실행 파일을 바꿀 수 있습니다. 글꼴은 PC에 있는 것을 쓰므로 PC가 다르면 글자 모양이 달라질 수 있습니다.

## 기여

규칙과 절차는 [CONTRIBUTING.md](CONTRIBUTING.md)에, 코딩 에이전트용 요약은 [AGENTS.md](AGENTS.md)에 있습니다(영어).

## 라이선스

[MIT](LICENSE)
