---
id: research:jca/20261222235749
title: "Canvas sizes, crops and staging for showcase output"
status: active
created: 2026-12-22T23:57:49Z
updated: 2026-12-22T23:57:49Z
---

# Canvas sizes, crops and staging for showcase output

## Question

Which output canvases, crops and staging techniques must the kit support so that any scene can be shown at top showcase quality anywhere, and how can a test tell that it is?

## Method

- Read the kit as of 2026-12-22: scene data, Liquid, CSS, playback engine, exporter and checks.
- Read platform help pages, specifications and browser support tables on 2026-12-23. Official pages come first; other sources are marked "third party".
- Measured three things in headless Chrome 159 on Windows with ffmpeg 6.1, marked "measured". One machine and one short test page, so they show direction and size, not exact limits.
- "Inferred" marks arithmetic or judgement of this document. Where a page could not be read directly, the text says so.

## 1. Canvases, safe areas and encoding

### Canvases

| Canvas | Pixels | Ratio | Source and limits |
|---|---|---|---|
| Video, landscape | 1920×1080, 2560×1440, 3840×2160, 7680×4320 | 16:9 | [YouTube resolutions](https://support.google.com/youtube/answer/6375112?hl=en); do not bake in black bars |
| Video thumbnail | 3840×2160 recommended, 640 wide at least | 16:9 | [YouTube thumbnails](https://support.google.com/youtube/answer/72431?hl=en); JPG or PNG |
| Shorts | 1080×1920; thumbnail 2160×3840 | square or taller | [up to three minutes](https://support.google.com/youtube/answer/15424877?hl=en); thumbnail page as above |
| Instagram feed | 1080×1440, 1080×1350, 1080×1080, 1080×566 | 3:4 to 1.91:1 | [Instagram help](https://help.instagram.com/1631821640426723/), read through a search extract; wider uploads shrink to 1080 |
| Instagram Reels | 1080×1920 | 9:16 | [Meta Reels ads](https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads) for the ratio; the pixel size is convention |
| TikTok | 1080×1920 (at least 540×960) | 9:16, 16:9, 1:1 | [TikTok ad specifications](https://ads.tiktok.com/help/article/video-ads-specifications?lang=en) give the minimum and ratios |
| X video | 1280×720, 720×1280, 720×720 recommended | 1:3 to 3:1 | [X media guide](https://docs.x.com/x-api/media/quickstart/best-practices.md); 60 fps at most, 4:2:0 only |
| LinkedIn video | 256×144 to 4096×2304 | 1:2.4 to 2.4:1 | [LinkedIn help](https://www.linkedin.com/help/linkedin/answer/a548372); 10 to 60 fps, 15 minutes |
| Link preview | 1200×630 | 1.91:1 | [Open Graph images](https://developers.facebook.com/docs/sharing/webmasters/images/), 8 MB; [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a521928) asks for 1200×627 |
| X link card | 2:1, up to 4096×4096 | 2:1 | [legacy card page](https://dev.twitter.com/cards/types/summary-large-image.html), read through a search extract; a 1200×630 image may lose a little at top and bottom |
| Slides | 13.333×7.5 in; also 10×7.5 in | 16:9, 4:3 | [PowerPoint slide sizes](https://support.microsoft.com/en-us/office/change-the-size-of-your-slides-040a811c-be43-40b9-8d04-0de5ed79987e) |
| Print | 300 ppi at final size, 3 mm bleed | any | [Adobe print design](https://helpx.adobe.com/bg/indesign/how-to/fundamentals-print-design.html), [bleed](https://helpx.adobe.com/si/indesign/how-to/set-print-bleed.html), read through search extracts; vector PDF avoids the ppi limit |
| App Store, iPhone | 1206×2622 or 1179×2556; large 1320×2868 | about 1:2.17 | [Apple screenshots](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/); no alpha channel |
| App Store, iPad and Mac | 2064×2752; 2880×1800 | 3:4; 16:10 | same page |
| App Store preview video | 886×1920, 1200×1600, 1920×1080 | per device | [Apple previews](https://developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications/); 15 to 30 s, 30 fps at most |
| Google Play | feature graphic 1024×500; screenshots 1080×1920, 1920×1080 | 2.05:1; 9:16; 16:9 | [Play assets](https://support.google.com/googleplay/android-developer/answer/9866151?hl=en) |
| Web embed | any width; DPR 1 to 3 | any | the page decides, so the live scene must reflow or crop by container width |

The distinct shapes are few (inferred): **16:9, 4:3, 1:1, 4:5, 3:4, 9:16, 1.91:1**, plus the tall phone and 16:10. 2.05:1 is only a store banner. A preset list of about nine canvases covers everything above. App store listings must show the app being sold, so those presets matter only to a kit user's own app.

### Safe areas

| Canvas | Keep clear | Rectangle left | Source |
|---|---|---|---|
| YouTube 1080×1920 | top 288, right 192, bottom 672, left 48 | 840×960 | Google safe zones sheet, not linked because its footer marks it confidential |
| YouTube 1080×1080 | top 48 (105 at the right corner), right 192, bottom 390, left 48 | 840×585 | same |
| YouTube 1920×1080 | a stepped shape: corners and lower left are covered | about 1730×577 at x 38, y 166 (inferred) | same |
| Reels 1080×1920 | bottom 35%; also top 14%, sides 6% | about 950×979 | [Meta](https://developers.facebook.com/documentation/ads-commerce/marketing-api/creative/reels-ads) for the 35%; the rest through [a third party](https://zeely.ai/blog/master-instagram-safe-zones/) quoting its guide |
| TikTok 1080×1920 | depends on caption length and format | no published number | [TikTok](https://ads.tiktok.com/help/article/tiktok-auction-in-feed-ads?lang=en) offers overlay files instead |

These are advertising zones, stricter than organic posts need. The two published vertical zones share a rectangle at **x 65 to 888, y 288 to 1248** (823×960, inferred). Content there survives both. A background may bleed to every edge.

### Encoding screen content

- YouTube asks for MP4 with the index first, H.264 High, progressive, two B-frames, closed GOP of half the frame rate, 4:2:0 and BT.709, at [8 Mbps for 1080p30, 12 for 1080p60, 35 to 45 for 4K30, 53 to 68 for 4K60](https://support.google.com/youtube/answer/1722171?hl=en). X [accepts only 4:2:0](https://docs.x.com/x-api/media/quickstart/best-practices.md).
- 4:2:0 keeps one colour sample for every 2×2 pixels. [RTINGS](https://www.rtings.com/tv/learn/chroma-subsampling) (third party) finds the damage most visible in text on flat colour.
- Measured: 15 px coloured text on a dark ground, x264 at CRF 16, mean RGB error on glyph pixels (0 is perfect):

| Device scale | Orange 4:2:0 | Blue 4:2:0 | Red 4:2:0 | White 4:2:0 | Coloured 4:4:4 |
|---|---|---|---|---|---|
| 1 | 38 | 39 | 45 | 2.4 | about 5 |
| 2 | 30 | 30 | 34 | 2.2 | about 5 |
| 3 | 23 | 22 | 24 | 2.3 | about 5 |
| 4 | 19 | 18 | 19 | 2.2 | about 4 |

- So the loss is chroma, not bit rate, and larger glyphs halve it. Neutral text barely suffers. Diffs, links, syntax colours and error text do.
- 4:4:4 H.264 is not a delivery format: [Firefox refuses the profile](https://bugzilla.mozilla.org/show_bug.cgi?id=1328038). It is a good master for editors.
- 4:2:0 delivery should therefore be large: 4K even when shown at 1080p, bold coloured text, and colour never the only signal.
- 30 fps is accepted by every platform above. 60 fps helps fast cursor and camera moves, but App Store previews stop at 30.
- HDR adds nothing to an sRGB interface (inferred). Tag SDR BT.709 and stop there.
- AV1 is [MDN's first choice for the web](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Video_codecs) with H.264 as fallback; Safari plays it only on newer Apple hardware.

## 2. One scene, many ratios

### Three ways to fit

| Way | What happens | Good for | Fails when |
|---|---|---|---|
| **Reflow** | the interface is laid out again at a new logical size, as the real app would be | 9:16, 3:4, narrow embeds | the scene depends on two panes side by side; a phone layout does not exist or is a different product; cursor targets move, so points fixed in data break |
| **Crop** | the camera shows one region at a larger scale | 1:1, 4:5, a single control, callouts | the region's shape does not match the canvas; the viewer has not seen where the region sits; cause and effect are in different corners |
| **Frame** | the whole interface sits on a larger canvas with background, title or caption | 16:9, slides, link previews | the canvas is much taller or wider than the interface, so text falls below the readable size |

Reflow has a familiar model. Android's [window size classes](https://developer.android.com/develop/ui/views/layout/use-window-size-classes) split width at 600 and 840 dp, and [Material](https://m3.material.io/foundations/layout/canonical-examples/list-detail) shows one pane when compact and two above that.

Today's scene is 480×360 with 15-unit body text and 13-unit hints. The arithmetic (inferred; phone width taken as 390 CSS px):

| Placement | Scale | Body text | Seen on the target | Verdict |
|---|---|---|---|---|
| framed in 1920×1080, full height | 3 | 45 px | 4.2% of height; 9 CSS px in an upright phone feed | good on desktop and slides, too small in a phone feed |
| framed in 1080×1080, full width | 2.25 | 34 px | 12.2 CSS px; hints 10.6 | body only just readable, hints not |
| framed in the YouTube vertical safe area, 840 wide | 1.75 | 26 px | 9.5 CSS px | fails |
| framed in 1200×630, full height | 1.75 | 26 px | 11 CSS px in a 500 px card | fails without a crop |
| reflowed to 360 wide in the 840 safe area | 2.33 | 35 px | 12.6 CSS px | passes |
| printed at the kit's 100 mm | – | 3.1 mm | 8.9 pt; hints 7.7 pt | body good, hints small |

A desktop screen framed in 9:16 fails by arithmetic, not taste. Vertical output needs reflow or a crop.

### Smallest text after scaling

| Medium | Floor for text that must be read | On the canvas | Basis |
|---|---|---|---|
| Web embed | 12 CSS px | – | the kit's own check; Apple's [minimum is 11 pt on iOS, default 17](https://developer.apple.com/tutorials/data/design/human-interface-guidelines/typography.json) |
| Phone feed, 1080 wide | 12 CSS px at 390 wide | 34 px | inferred |
| 16:9 on a computer or television | 2.5% of height | 27 px at 1080, 54 at 2160 | inferred, near Apple's 23 pt television minimum |
| 16:9 watched in an upright phone feed | 12 CSS px at 390 wide | 60 px at 1920 wide | inferred |
| Slides | [18 pt](https://support.microsoft.com/office/make-your-powerpoint-presentations-accessible-to-people-with-disabilities-6f7772b2-2f33-4bd2-8ca7-dae3b2b3ef25) on 7.5 in | 36 px at 1080 (3.3%) | Microsoft, converted |
| Link preview | 12 CSS px in a 500 px card | 29 px at 1200 wide | inferred |
| Print | 7 pt, better 8 | 29 to 33 px at 300 ppi | inferred |

The floor applies to text the step depends on: the target, typed text, the caption. Other interface text is context and may be smaller, or be drawn as plain bars.

### Focal points, safe areas and captions

- Every step needs a **focus**: the element, or box around elements, that must be visible. The camera can then be worked out for any canvas: fit the box plus padding into the safe rectangle, and clamp to the scene's edge.
- Today a view is a centre and a scale. That suits only a canvas of the scene's own shape. A box (`x, y, w, h`) suits all.
- Captions need their own reserved band inside the safe area and must never cover the focus. A subtitle line of about 8% of video height and 160 to 180 words a minute are commonly quoted from the BBC's guidelines ([third party](https://convertaudiototext.com/blog/subtitle-styling-best-practices); the BBC page was unreachable). 8% of a 1920 px height is too large on a vertical canvas; size by width there.
- The step labels already in scene data can be the captions. Korean needs line breaks between words, which `word-break: keep-all` already gives.

## 3. Staging

| Technique | Use | Rule for the kit (inferred unless linked) |
|---|---|---|
| Camera | establish, move in, hold, move out | show the whole screen first; one move at a time; end the move before the click; hold at least 0.5 s after |
| Window or device frame | says "desktop" or "phone" | draw a neutral one; no product's window buttons or handset outline |
| Depth | separate the window from the ground | one shadow and one background; tilt only on title cards, because it blurs text |
| Spotlight and dimming | one control in a busy screen | dim the rest to about 50%; keep the focus at full contrast; never dim a caption |
| Callouts | name a part | label and leader line in canvas units, so they do not grow with the camera; at most two at once |
| Cursor and touch | who acts, and where | arrow for desktop, soft dot for phone; the size should follow the canvas, not the zoom |
| Keyboard overlay | shortcuts | key caps in the caption band, held about 1 s |
| Split screen | before and after, or two services | two scenes on one clock; needs 16:9, and stacks in 9:16 |
| Title card | topic and chapter | 1.5 to 3 s; real text; also serves as the thumbnail |
| Transition | change of place | cut, or a fade of 6 to 10 frames; no spins or wipes |
| Loop | web and social | the last frame equals the first, or fade through the ground colour |

- Commercial screen recorders set the expectation: automatic zoom to clicks, a larger smoothed cursor, zooms adjusted for vertical export and a shortcut overlay ([Screen Studio](https://screen.studio/), [guide](https://www.screen.studio/help)). Its automatic zoom [follows clicks](https://screen.studio/guide/auto-zoom). The kit knows every target in advance, so it can do this exactly.
- Pacing: Material's durations run from 50 ms to 1000 ms, with [500 ms for a card growing to full screen](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) (read through a search extract). At 30 fps an interface change is 6 to 12 frames. A camera move covers more ground, so 18 to 30 frames.
- Reading time sets the hold: at 160 to 180 words a minute, a six-word caption needs about 2 s. Korean needs its own measure.

### Accessibility

From the [WCAG 2.2 quick reference](https://www.w3.org/WAI/WCAG22/quickref/):

- 2.2.2: motion that starts by itself, lasts over five seconds and sits beside other content needs pause, stop or hide. The kit never starts by itself; an autoplaying loop would bring this duty.
- 2.3.1: no more than three flashes a second. Check typing carets, click rings and cuts.
- 2.3.3 (AAA): motion set off by the user can be turned off. A change of position or size [counts as motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html); colour and opacity do not. Under reduced motion, camera moves can become fades.
- 1.4.3 and 1.4.11: 4.5:1 for text, 3:1 for large text and for parts needed to understand the picture, such as the highlight outline. Check them after dimming too.
- 1.2.1: silent video needs a text or audio alternative. The step list is that alternative, so export it as a text or WebVTT file beside the MP4. 1.2.2 adds captions once there is sound.
- 1.4.5: prefer the live scene to a picture of text on the web.

## 4. What CSS allows without scripts, and capture

[GitHub Pages](https://pages.github.com/versions/) has github-pages 232, Jekyll 3.10.0 and Liquid 4.0.4. The kit's stylesheets are plain CSS filled in by Liquid, so the old Sass converter does not limit new syntax.

| Feature | Support | Use here |
|---|---|---|
| Container size queries and `cqw`, `cqh` | [widely available since 2025-08](https://web-platform-dx.github.io/web-features-explorer/features/container-queries) | the base of all scaling. `cqh` needs `container-type: size`, so the box must have its own height |
| `aspect-ratio` | [widely available since 2024-03](https://web-platform-dx.github.io/web-features-explorer/features/aspect-ratio) | the canvas shape |
| Masks | [widely available since 2026-06](https://web-platform-dx.github.io/web-features-explorer/features/masks) | spotlight and faded edges; a large box shadow is the simpler spotlight |
| Typed `attr()` | [newly available since 2026-12-14](https://web-platform-dx.github.io/web-features-explorer/features/attr): Chrome 133, Firefox 155, Safari 27.3 | numbers from `data-*` attributes instead of a generated stylesheet |
| Style container queries | [Chrome 111, Safari 18, Firefox 151](https://caniuse.com/css-container-queries-style), some partial | optional variants only |
| `object-view-box` | [no Firefox; Safari from 27.3](https://caniuse.com/mdn-css_properties_object-view-box) | [replaced elements only](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/object-view-box), so it can crop an exported PNG or video, never a live scene |

- `style-src 'self'` blocks `<style>`, `style` attributes, `setAttribute("style")` and `cssText`; [setting single properties from script is allowed](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/style-src).
- Measured under the kit's own policy: typed `attr()`, `cqw`/`cqh`, masks and `object-view-box` all worked, and only a deliberate `style` attribute was blocked. Typed `attr()` could one day replace the generated numbers, but is nine days into broad support; older browsers would lose the layout.
- A live crop is an `overflow: hidden` box around a transformed camera, which the kit has. Fit to both sides with `min(100cqw / W, 100cqh / H)`.

### Capturing frames

- **Time.** Anything on the browser's clock (CSS animations, transitions, video) can differ between runs. The kit's rule that a frame depends only on its number avoids this; [Remotion](https://www.remotion.dev/docs/flickering) (third party) gives the same advice.
- **Loading.** Wait for fonts and images. `document.fonts.ready` waits only for fonts already requested, so ask for each weight and script used.
- **Fonts.** The kit uses the computer's fonts. Two machines give different line breaks, so byte-identical output holds only on one machine.
- **Text during zoom.** Chrome [redraws text at each new scale](https://developer.chrome.com/blog/re-rastering-composite) unless `will-change: transform` is set, which keeps a blurry bitmap. Chrome also [snaps text to whole pixels](https://www.remotion.dev/docs/troubleshooting/subpixel-rendering), so slow moves can tremble; a higher device scale makes the steps smaller.
- **`HeadlessExperimental.beginFrame`** gives control of the compositor's frames but needs a target [created for it](https://raw.githubusercontent.com/ChromeDevTools/devtools-protocol/master/pdl/domains/HeadlessExperimental.pdl). The old headless mode is now [a separate program](https://developer.chrome.com/docs/chromium/headless). The kit does not need either while it uses no browser clock.
- **Size.** Measured, per PNG frame of a simple page: 1920×1080 about 56 ms, 3840×2160 about 120 ms, 7680×4320 about 400 ms. All three came out at the exact size. 60 s at 4K30 is then about 4 minutes, and at 8K about 12, before encoding.
- **Layout size against device scale.** Setting 1920×1080 with scale 2 keeps one layout for 1080p and 4K. Setting a 3840 px viewport would move borders fixed at 1 px and any container breakpoint.

## 5. Gaps in the kit

| Need | Today | Missing |
|---|---|---|
| Canvas | output is always the scene's 4:3; at most 1920×1440 | canvas presets, a canvas separate from the scene, 4K and 8K |
| Fit | camera views as centre and scale, for one shape | focus boxes; reflow, crop and frame as named choices |
| Reflow | one layout, 480×360, scaled as a whole | a compact layout; targets measured from the layout, not typed as numbers |
| Safe areas | none | insets per canvas, and an overlay for authors |
| Small text | web check at three widths, on one sidebar row | floors per canvas, on the text that matters |
| Staging | cursor, ring, outline, zoom | background, window or phone frame, spotlight, callouts, captions, key caps, touch, title card, split, fade |
| Still and playback | same pixels, checked | the same guarantee for each canvas and staging layer |
| Encoding | H.264 4:2:0, CRF 16, BT.709 tags, index first | GOP and B-frame settings, 60 fps, 4:4:4 or PNG master, caption file |
| Sampling | whole frames only | fractional frames, so 60 fps does not mean writing scenes twice |
| Crop on screen | zoom at 400 px or less | crop by canvas and focus |
| Print | fixed 100 mm wide, no zoom | width as a choice; crop for small columns |

### Measurable criteria for showcase quality

1. **Exact size.** Every preset's PNG and MP4 has exactly the listed pixels, with no odd size rounded away.
2. **Focus visible.** On every step's last frame, the focus box lies fully inside the safe rectangle.
3. **Readable.** The computed size of focus and caption text is at or above the medium's floor.
4. **Focus large enough.** The focus box fills at least 25% of the safe rectangle's width or height (a starting value to tune).
5. **No collisions.** Captions, callouts, the cursor's tip and the focus text do not overlap, except the cursor on its own target.
6. **Nothing cut.** No text box crosses the canvas edge unless marked as context.
7. **Contrast.** 4.5:1 for text and 3:1 for outlines and key shapes, measured on pixels after dimming.
8. **Deterministic.** Forward and backward runs give the same hashes for every preset, on one machine with the kit's font.
9. **Still equals playback.** The still without JavaScript matches the playback frame for every preset shown on the web.
10. **Colour.** After decoding, the neutral text error stays under 5 and coloured focus text under 25 in the measure of section 1; stream tags are BT.709, limited range.
11. **Calm motion.** The camera moves for no more than 40% of a step; each move is at least 15 frames; no more than three large brightness changes a second.
12. **Loop closes.** For looping output, the first and last frames have the same hash.
13. **CSP and size.** No violation for any staging layer, and the gzip caps hold.

Criteria 1 to 10, 12 and 13 fit the present headless Chrome and ffmpeg tools without a new dependency. The numbers in 4, 10 and 11 are proposals and need tuning on real scenes. Passing them shows that nothing is wrong; it does not show that a scene is beautiful, so a person still reviews each preset.

## Recommendations

1. **Separate canvas, stage and scene.** The scene is the interface at a logical size, the stage holds camera and overlays, the canvas is the output shape. *Alternative:* one scene file per ratio; simpler code, but each lesson is then written several times.
2. **Keep canvases as data**: name, width, height, safe insets, text floor, default fit. Start with `wide` 16:9, `classic` 4:3, `square` 1:1, `portrait` 4:5, `tall` 3:4, `vertical` 9:16 and `card` 1.91:1. *Alternative:* free width and height, allowed as an override but without checked quality.
3. **Replace centre-and-scale views with focus boxes** and work out the camera by one rule in both Liquid and JavaScript. *Alternative:* hand-written views per canvas, as an override. Liquid 4 has the arithmetic, but rounding must match the engine exactly.
4. **Give each screen a wide and a compact layout**, chosen by the canvas. Compact is about 360 to 390 units wide. Prefer reflow for 9:16, crop for 1:1 and 4:5, frame for 16:9 and cards. *Alternative:* crop only; cheaper, and enough for single controls, but weak for conversations.
5. **Draw staging in canvas units outside the camera**, so captions, callouts and the cursor keep their size while the interface zooms. *Alternative:* inside the camera, as the cursor is now; it grows with the zoom.
6. **Build staging in this order**: background and window frame, captions, spotlight, touch, title card, callouts, key caps, split. The first four serve nearly every canvas.
7. **Export by layout size times device scale**, with 4K as the default for 16:9 video. Offer a 4:4:4 or PNG master beside the 4:2:0 file. *Alternative:* 1080p only; faster, but coloured text suffers.
8. **Allow fractional frames in `stateAt`**, so one scene written at 30 fps renders at 60. *Alternative:* 30 fps only, which every platform accepts; a sound first release.
9. **Ship or pin one open font for export**, by a licence check of its own. *Alternative:* the computer's fonts, accepting different line breaks.
10. **Stay with the generated stylesheet** and look at typed `attr()` again when it is widely available, due [2029-06](https://web-platform-dx.github.io/web-features-explorer/features/attr).

Recommendations 1 to 5 change the scene format, so they belong in one decision before any of the new screens are drawn.

## Gaps

- Unconfirmed: Instagram's current Reels size, frame rate and cover crop; its help page did not return its values.
- Unconfirmed: TikTok's safe margins in pixels, and Meta's 14% and 6% from Meta itself.
- Unconfirmed: X's current link-card ratio, and whether its feed crops tall images. X's guide also recommends 720p sizes while accepting larger files, so what 1080p gains there is unknown.
- Unconfirmed: current BBC caption sizes, and a sound reading speed for Korean captions.
- Unconfirmed: playback of 4:4:4 video in current Chrome and Safari.
- Not measured: how each platform's own re-encoding treats coloured text, tremble in slow zooms, capture time for a full scene, and Firefox or Safari rendering of the features in section 4.
- The phone width of 390, the card width of 500 and the text floors marked inferred are working assumptions. Check them on real devices before a test enforces them.
