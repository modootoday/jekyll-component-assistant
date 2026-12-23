---
id: research:jca/20261222235744
title: "Gemini: surfaces, components and states to draw"
status: active
created: 2026-12-22T23:57:44Z
updated: 2026-12-22T23:57:44Z
---

# Gemini: surfaces, components and states to draw

## Question

Which Gemini surfaces, components and states must the kit be able to draw, as of 2026-12-23, and which of them can be shared with the other assistants? Antigravity has its own document; here only the places where the two meet are noted.

## Method

- Read on 2026-12-22 and 23: Google's release notes, help centre, product pages and blog, and the Gemini CLI documentation. 9to5Google and Android Authority fill gaps and are marked **(press)**.
- **Observed** marks what was seen at [gemini.google.com](https://gemini.google.com/app?hl=en), signed out, in English. The layout was measured at viewport widths of 1440, 960, 768 and 375 px. Menus were opened; no prompt was sent. All sizes are approximate.
- Pages were mostly read through a summarising tool, so labels come from a reading of each page and not from a full transcript. Help pages carry no visible date; they are cited as read in December 2026.
- Not reached: anything behind sign-in (a streaming answer, an open Canvas, a task thread, a Live session), the installed desktop and mobile apps, and any official screenshot at full size.
- **Inferred** marks our own conclusions.

## Findings

### 1. What changed in 2026

| Date | Change | Source |
|---|---|---|
| 04-15 | Mac app launched, opened with Option + Space | [release notes](https://gemini.google/release-notes/?hl=en) |
| 05-19 | "Neural Expressive" redesign for web, Android and iOS; Spark agent, Daily Brief and Omni video announced | [release notes](https://gemini.google/release-notes/?hl=en), [Google blog](https://blog.google/innovation-and-ai/products/gemini-app/next-evolution-gemini-app/) |
| 06-18 | Gemini CLI stopped serving free, Pro and Ultra personal accounts; Antigravity CLI succeeds it | [Google Developers blog](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/) |
| 07-21 | The redesign reached the Mac app | [9to5Google (press)](https://9to5google.com/2026/07/21/gemini-mac-neural-expressive-redesign/) |
| 09-10 | Windows app launched, opened with Alt + Space | [release notes](https://gemini.google/release-notes/?hl=en) |
| 09-30 | Skills arrived in chat, to replace Gems | [release notes](https://gemini.google/release-notes/?hl=en) |
| 10-13 | Customize page; Antigravity button in the Mac app | [release notes](https://gemini.google/release-notes/?hl=en) |
| 11-17 | Tasks opened to free users in some countries; Gems became read-only for adult personal accounts | [release notes](https://gemini.google/release-notes/?hl=en), [Gems transition](https://support.google.com/gemini/answer/18560919?hl=en) |
| 12-14 | Agent, one continuous conversation; Live can hand off background tasks | [release notes](https://gemini.google/release-notes/?hl=en) |
| 12-15 | Mac: free computer use, tabbed file workspace. Windows: mini chat | [release notes](https://gemini.google/release-notes/?hl=en) |
| 12-17 | Scheduled removal of Gems for adult personal accounts; Workspace business follows in March 2027 and education in June 2027 | [Gems transition](https://support.google.com/gemini/answer/18560919?hl=en) |

Names to get right:

- **Spark became Task.** The help centre says so directly ([tasks help](https://support.google.com/gemini/answer/17094507?hl=en&co=GENIE.Platform%3DDesktop)). **Agent** is a separate sidebar entry, and Google plans to merge Chat and Task into it ([Google blog](https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/)). A scene that shows the Chat/Task switch will therefore date.
- **Model names disagree between sources.** The live menu (observed) and the [plans page](https://support.google.com/googleone/answer/18648722?hl=en) say Auto, Helium, Neon and Carbon. The release notes name "Gemini 4 Argon" and the [agent help](https://support.google.com/gemini/answer/19051148?hl=en) "Gemini 4 Hydrogen". Model names must be scene data, never part of a component.

### 2. Surfaces

#### Web app: layout by width (observed, signed out)

| Viewport | Sidebar | Model picker | Composer | Chat/Task switch |
|---|---|---|---|---|
| 1440 | 288 px, open | in the composer, right side | 660 × 64, centred in the main area at mid-height | below the composer |
| 960 | 288 px, open | in the composer | 648 × 64, mid-height, 12 px side margins | below the composer |
| 768 | hidden behind a menu button | in the top bar, beside the menu button | 660 × 64, near the bottom edge | above the composer |
| 375 | hidden behind a menu button | in the top bar | 343 × 64, 16 px side margins, near the bottom | above the composer |

The narrow layout is a different arrangement, not a scaled one: three parts move. The switch happens somewhere between 768 and 960 px; the exact width is unconfirmed.

Regions, from the outside in (observed):

- **Sidebar**: name and collapse button on top; rows about 32 px high with an outline icon and a label; the current row has a full pill behind it. Signed out it lists New chat, Agent, Scheduled, Videos (with a lock) and Images. Settings sits at the bottom.
- **Signed-in sidebar**: New chat and Library first, at most five entries before More, search at the top right. Seen in full: Images, Scheduled, Daily brief, Customize, Students, Videos ([9to5Google, 2026-10-23 (press)](https://9to5google.com/2026/10/23/gemini-settings-redesign-android/)). Notebooks and recent chats follow ([notebooks help](https://support.google.com/gemini/answer/16972047?hl=en&co=GENIE.Platform%3DDesktop), [chats help](https://support.google.com/gemini/answer/13666746?hl=en&co=GENIE.Platform%3DDesktop)).
- **Main area, empty state**: a large light greeting, one suggestion chip, the composer, the switch, and a small legal line at the bottom. A soft blue glow sits behind the composer in the dark scheme.
- **Right side**: one region with several uses. It holds [Canvas](https://support.google.com/gemini/answer/16047321?hl=en&co=GENIE.Platform%3DDesktop), the [Deep Research report](https://support.google.com/gemini/answer/15719111?hl=en&co=GENIE.Platform%3DDesktop) or the [list of sources](https://support.google.com/gemini/answer/14143489?hl=en).

#### Other surfaces

| Surface | Layout | Status |
|---|---|---|
| Android and iOS app | Centred greeting, pill composer near the bottom with plus, dictation and Live; model menu at the top left; full-height drawer; the plus menu is a bottom sheet with a row of recent photos ([9to5Google, 2026-05-03 (press)](https://9to5google.com/2026/05/03/gemini-full-redesign/)). On Android, New chat has moved to the bottom right of the drawer ([2026-12-09 (press)](https://9to5google.com/2026/12/09/gemini-side-panel-chat/)) | current |
| Android overlay | A floating pill over another app, with the full tools menu ([2026-03-12 (press)](https://9to5google.com/2026/03/12/gemini-overlay-tools-redesign/)); it can shrink to a bubble ([2026-09-04 (press)](https://9to5google.com/2026/09/04/gemini-minimize-bubble/)) | current |
| Mac app | Mini chat and full chat; a tabbed file workspace beside the chat, which stays pinned on the left; window sharing; an Antigravity button ([desktop page](https://gemini.google/desktop/?hl=en), [release notes](https://gemini.google/release-notes/?hl=en)) | current, Apple silicon and macOS 15 or later |
| Windows app | Full window (Alt + Space), floating mini chat (Alt + G), window sharing, local folders in Task mode ([desktop page](https://gemini.google/desktop/?hl=en)) | current, fewer features than Mac |
| Live | Since December it uses the same pill container as the composer: plus, camera, mute and close, with a centre control to type while talking ([9to5Google, 2026-12-12 (press)](https://9to5google.com/2026/12/12/gemini-live-redesign-type-talk/)). Started from the Android overlay it keeps the older floating pill | rolling out |
| Gemini in Chrome | A side panel per tab, or a floating window; the user switches between them ([9to5Google, 2026-01-28 (press)](https://9to5google.com/2026/01/28/gemini-chrome-side-panel-more/), [Chrome help](https://support.google.com/chrome/answer/16283624?hl=en&co=GENIE.Platform%3DDesktop)). In July it still had the older look ([press](https://9to5google.com/2026/07/21/gemini-mac-neural-expressive-redesign/)) | current |
| Workspace side panel | Opened by Ask Gemini at the top right; suggestions, then a prompt box at the bottom. Docs also has a bottom bar and a floating Refine bar on selected text ([Docs help](https://support.google.com/docs/answer/14206696?hl=en)). It exists in Gmail, Docs, Sheets, Slides, Drive, Chat, Calendar and the Apps Script editor ([Workspace help](https://knowledge.workspace.google.com/admin/generative-ai/workspace-with-gemini/google-workspace-with-gemini)) | current |
| Messages and email | A task can start from a text message or a forwarded email ([release notes, 2026-11-17](https://gemini.google/release-notes/?hl=en)) | current, limited by country |
| Gemini CLI | A scrolling terminal session with banner, context summary, input box and footer ([settings](https://geminicli.com/docs/cli/settings/)) | retired for personal accounts; still open to paid API keys and enterprise licences ([Google Developers blog](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/)) and still [actively released](https://github.com/google-gemini/gemini-cli/releases) (v0.74.1, 12-17) |
| Gemini Code Assist in IDEs | Personal use ended with the CLI on 06-18 | enterprise only |

**Where Antigravity meets Gemini**: the CLI's successor, and the Mac app's Antigravity button. From there the user approves a plan, the work runs in the background, and Gemini reports when it is ready ([release notes, 2026-10-13](https://gemini.google/release-notes/?hl=en)).

### 3. Components

| Component | Where | Parts | States |
|---|---|---|---|
| Navigation | web, desktop, mobile | collapse button, icon rows, More, search, settings, account | open, collapsed, drawer; row current, locked (observed) |
| Conversation list | sidebar | Pinned chats first in Recent; More menu with Pin, Rename, Delete, Add to notebook ([chats](https://support.google.com/gemini/answer/13666746?hl=en&co=GENIE.Platform%3DDesktop), [notebooks](https://support.google.com/gemini/answer/16972047?hl=en&co=GENIE.Platform%3DDesktop)) | hover shows More, pinned, renaming, searching |
| Composer | everywhere | plus button, text, model menu (wide only), microphone (observed) | empty (observed), running with Stop ([tasks help](https://support.google.com/gemini/answer/17094507?hl=en&co=GENIE.Platform%3DDesktop)); focused, filled and disabled are inferred |
| Plus menu | composer | Upload files, Add from Drive, Google Photos, a divider, then Search Google, Canvas, Deep research, Guided learning (observed); images, video and music when signed in ([press](https://9to5google.com/2026/12/09/gemini-side-panel-chat/)) | the plus turns into a cross while open; items dimmed when signed out (observed) |
| Model menu | composer or top bar | a two-line row: purpose on top, model name below; check mark on the current one, lock on the unavailable (observed); thinking level Low, Medium, High ([plans page](https://support.google.com/googleone/answer/18648722?hl=en)) | open, selected, locked |
| Mode switch | next to the composer | Chat, Task (observed) | the selected one has a pill behind it |
| Attachments and mentions | composer | files, photos, Drive, notebooks; `@` calls a skill, app or plugin ([Customize help](https://support.google.com/gemini/answer/18736938?hl=en)) | menu open; uploading and failed states unconfirmed |
| User message | thread | text, Edit; editing ends with Update and regenerates the answer ([web app help](https://support.google.com/gemini/answer/13275745?hl=en&co=GENIE.Platform%3DDesktop)) | normal, editing |
| Answer | thread | the key point first, in bold, then headings, inline images, timelines, video and interactive graphics ([press](https://9to5google.com/2026/05/19/gemini-app-google-io-2026/)); below it Share, feedback and an overflow menu with Branch in a new chat ([chats help](https://support.google.com/gemini/answer/13666746?hl=en&co=GENIE.Platform%3DDesktop)) | waiting, done; streaming and stopped are inferred, not seen |
| Thinking | thread | a glow while waiting; the steps open from the overflow menu, as a bottom sheet on iOS ([press](https://9to5google.com/2026/05/03/gemini-full-redesign/)); Answer now skips long thinking ([2026-01-18 (press)](https://9to5google.com/2026/01/18/gemini-answer-now/)) | running, skipped, finished, steps open. Whether Answer now survived the redesign is unconfirmed |
| Tool use | thread, Agent | an animated mark that changes with the tool in use and opens Activity ([agent help](https://support.google.com/gemini/answer/19051148?hl=en)); rich cards with action buttons ([web app help](https://support.google.com/gemini/answer/13275745?hl=en&co=GENIE.Platform%3DDesktop)) | listening, thinking, working, needs input ([Google blog](https://blog.google/innovation-and-ai/products/gemini-app/new-gemini-agent/)) |
| Citations | answer | a Sources button, inline or at the end, that opens a list on the right ([sources help](https://support.google.com/gemini/answer/14143489?hl=en)) | closed, open, absent |
| Code block | answer, Canvas | code, Copy below it ([web app help](https://support.google.com/gemini/answer/13275745?hl=en&co=GENIE.Platform%3DDesktop)) | copied state unconfirmed |
| Diff | Canvas, CLI, Docs | Canvas: Show recent changes ([Canvas help](https://support.google.com/gemini/answer/16047321?hl=en&co=GENIE.Platform%3DDesktop)). CLI: diff before a file is changed ([tools](https://geminicli.com/docs/reference/tools/)). Docs: suggestions with Accept all, Reject all ([Docs help](https://support.google.com/docs/answer/14206696?hl=en)) | proposed, accepted, rejected |
| Terminal | CLI; Canvas has a console | footer with folder, sandbox, model; foldable output; background shell list; to-do list ([shortcuts](https://geminicli.com/docs/reference/keyboard-shortcuts/), [settings](https://geminicli.com/docs/cli/settings/)) | default, auto-edit, plan and automatic approval modes |
| Research plan | Deep Research | plan, Edit plan, Start research, then Open ([Deep Research help](https://support.google.com/gemini/answer/15719111?hl=en&co=GENIE.Platform%3DDesktop)) | proposed, editing, running, ready |
| Task thread | Task mode | a progress chip at the top opens a work panel with steps and Files; a scheduled-task chip ([tasks help](https://support.google.com/gemini/answer/17094507?hl=en&co=GENIE.Platform%3DDesktop)) | step planned, current, completed |
| Task list | Task on Android | tabs All, Scheduled, Needs input, In progress, Completed ([2026-07-27 (press)](https://9to5google.com/2026/07/27/gemini-app-thinking-notifications/)) | as the tabs |
| Activity | Agent, Live | live steps, Stop, resume, approvals; in Live, Tasks with History, and Scheduled ([Live tasks help](https://support.google.com/gemini/answer/19051762?hl=en)) | active, waiting for approval, stopped, done |
| Schedules | sidebar page | Active, Paused, Completed; pause, resume, run now, delete ([agent help](https://support.google.com/gemini/answer/19051148?hl=en)) | as the groups |
| Approval prompt | Task, Agent, Chrome | Don't allow, Allow once, Always allow ([agent help](https://support.google.com/gemini/answer/19051148?hl=en)); sensitive steps pause even under Always allow ([tasks help](https://support.google.com/gemini/answer/17094507?hl=en&co=GENIE.Platform%3DDesktop)) | asked, allowed, denied (that attempt ends) |
| Browser takeover | Task, Agent, Chrome | small live preview, View live, Take over task, Go back to Gemini ([agent help](https://support.google.com/gemini/answer/19051148?hl=en)). In Chrome: Start task, a mark on the tab, a notice at the top, Resume or Give back task ([Chrome help](https://support.google.com/chrome/answer/16821166?hl=en)) | Gemini in control, waiting, user in control |
| Computer use | Mac app | live preview inside the chat, choice of apps, pause or stop, approvals ([Google blog, 2026-11-19](https://blog.google/innovation-and-ai/products/gemini-app/computer-use-mac/)) | as above |
| Canvas | right panel | Code and preview, Show console, Previous and Next version, Create, Share & export; Select & ask, Suggest edits, Change length, Change tone ([Canvas help](https://support.google.com/gemini/answer/16047321?hl=en&co=GENIE.Platform%3DDesktop)) | code, preview, console open, text selected |
| Files | thread, Library, Mac tabs | preview, Open, Download, export to Drive; Markdown opens in Canvas ([tasks help](https://support.google.com/gemini/answer/17094507?hl=en&co=GENIE.Platform%3DDesktop)) | listed, open, pinned |
| Images | thread, Images page | templates; an editor with Describe, Restyle, Select, Resize, Erase; Undo, Redo, Download ([images help](https://support.google.com/gemini/answer/14286560?hl=en&co=GENIE.Platform%3DDesktop)) | generating, ready, editing |
| Video | Videos page, thread | templates, Add image, Add video; a clip of 3 to 10 s, 15 s on Ultra ([video help](https://support.google.com/gemini/answer/16126339?hl=en&co=GENIE.Platform%3DDesktop)) | takes minutes and blocks that chat meanwhile |
| Voice | composer, Live | dictation; Live with captions, transcript, mute, camera and screen ([Live help](https://support.google.com/gemini/answer/15274899?hl=en)) | listening, speaking, muted, on hold |
| Errors and limits | composer, settings | five-hour and weekly limits; a notice near the limit and at refresh; subscribers continue on a lighter model ([limits help](https://support.google.com/gemini/answer/16275805?hl=en)) | near, reached, refreshed; exact wording unconfirmed |
| Settings | page | account and usage first, then Preferences, Data & privacy, Get support ([press](https://9to5google.com/2026/10/23/gemini-settings-redesign-android/)) | none special |
| Projects and memory | sidebar | Notebooks: chats, sources, instructions, memory ([notebooks help](https://support.google.com/gemini/answer/16972047?hl=en&co=GENIE.Platform%3DDesktop)); past-chat memory is called Memory ([release notes, 2026-03-26](https://gemini.google/release-notes/?hl=en)) | pinned, settings open |
| Skills and apps | Customize | tabs Discover, Connectors, Skills ([Customize help](https://support.google.com/gemini/answer/18736938?hl=en)) | available, added |
| Temporary chat | beside New chat | an icon at the top; absent from Recent ([web app help](https://support.google.com/gemini/answer/13275745?hl=en&co=GENIE.Platform%3DDesktop)) | on, off |
| Sharing | below an answer | Share, Share conversation, a copied link; a frozen public page with Continue this chat ([sharing help](https://support.google.com/gemini/answer/13743730?hl=en&co=GENIE.Platform%3DDesktop)) | link made, deleted; not present for Agent |
| IDE agent manager | not present | that is Antigravity's job | |

### 4. Motion and states over time

- **Waiting**: on Android the top half of the screen glows and cycles through colours while the prompt is processed, where the older app had a small spinning mark ([Android Authority (press)](https://www.androidauthority.com/gemini-neural-expressive-android-app-hands-on-3668985/)). On iOS the background gradient strengthens on submit ([press](https://9to5google.com/2026/05/03/gemini-full-redesign/)). On the Mac a gradient surrounds the prompt bar briefly at launch ([press](https://9to5google.com/2026/07/21/gemini-mac-neural-expressive-redesign/)).
- **Streaming**: Google speaks only of fluid animation ([Google blog](https://blog.google/innovation-and-ai/products/gemini-app/next-evolution-gemini-app/)). Whether text arrives by word, line or block is unconfirmed.
- **Thinking**: it does not stay in the thread as a folded block, at least on iOS; the steps move to the overflow menu. This differs from a reasoning row that collapses above the answer.
- **Menus**: the plus rotates into a cross and the menu drops from the button; the model chevron flips (observed end states; the duration was not measured).
- **Deep Research**: plan, optional edit, start, then usually 5 to 10 minutes in which the user may leave; the report opens beside the chat ([help](https://support.google.com/gemini/answer/15719111?hl=en&co=GENIE.Platform%3DDesktop)).
- **Tasks**: up to 15 run at once; new instructions can be sent while one runs and progress is kept ([help](https://support.google.com/gemini/answer/17094507?hl=en&co=GENIE.Platform%3DDesktop)). Steps go planned, current, completed.
- **Live**: background tasks survive the end of the call, and the thread updates when they finish ([help](https://support.google.com/gemini/answer/19051762?hl=en)).
- **Android overlay**: a circle widens into a pill on launch ([2025-08-25 (press)](https://9to5google.com/2025/08/25/gemini-overlay-pill/)).

Inferred for the kit: long runs need cut time (a time label or a jump between steps). Every glow, wave and spinner must be computed from the frame number, and each needs a still that reads without motion.

### 5. Distinctive and shared

**Distinctive to Gemini**

1. One pill container that serves as composer, Live control and Android overlay.
2. Colour and light as the progress signal: a glow behind the content instead of a status line.
3. The Chat/Task switch beside the composer, and the Agent as one endless conversation.
4. The model menu names the purpose first and the model second.
5. The composer moves from the middle (wide) to the bottom edge (narrow), and the model menu leaves it for the top bar.
6. Answers laid out like an article, with images, timelines and interactive graphics.
7. The assistant appears inside host apps: Chrome, Docs, Android, a messages thread.

**Shared with the others (candidates for the common kit)**. This is inferred; the sibling documents must confirm it.

- Sidebar with rows, sections, pinned items and a collapsed form; drawer when narrow.
- Composer with slots: left tools, chips, text, right controls, send or stop.
- Popover menu with groups, dividers, two-line rows, check and lock; bottom sheet when narrow.
- User message, answer blocks, action row, sources list.
- Side panel with a header, tabs and a body: canvas, report, sources, files, work steps.
- Step list with planned, current, completed, waiting and failed.
- Approval card with two or three choices.
- Live preview card with a take-over control.
- Code, diff and terminal blocks.
- Usage meter, notice, toast.
- Frames: browser window, desktop window, phone, floating panel over a dimmed host app.

### 6. Scenes worth staging

Today the kit has one screen (`app`), one dialog and the actions `move`, `highlight`, `click`, `open`, `zoom` and `type`. Action names below are proposals.

| # | Scene | Surfaces and components needed | Actions the kit lacks |
|---|---|---|---|
| 1 | First question: type, send, read the answer | web app; thread, answer blocks, action row | `send`, `stream`, `glow`, `scroll` |
| 2 | Choose a model for the job | composer menu with check and lock | menus in `open`, `close`, `select` |
| 3 | Deep Research from plan to report | plan card, progress, right panel with a report, Sources | `progress`, `panel`, `advance` (time jump) |
| 4 | Build a small app in Canvas and revise it | split view, code and preview tabs, versions | `panel`, `tab`, `stream` for code, `select` for a region |
| 5 | Hand off a task and approve one step | mode switch, progress chip, work panel, approval card | `toggle`, `step`, `approve` |
| 6 | Take over the browser and give it back | browser frame, side panel, live preview, notice | `handoff` (two cursors or an owner mark), `notify` |
| 7 | Turn a repeated prompt into a skill | Customize tabs, form, `@` menu | `tab`, `mention`, `close` |
| 8 | Talk, type and share the camera in Live | phone frame, pill, waveform, captions, Activity | `wave`, `caption`, `toggle` |
| 9 | Refine a paragraph in a document | host document, selection, floating bar, suggestion | `select`, `suggest`, `accept` |
| 10 | The same question at four widths | wide, laptop, tablet, phone and a composer-only crop | none; needs layouts per width and named crops |

Scene 10 is the test of the layout system: the placement table in section 2 shows that scaling one 480 × 360 drawing cannot produce it.

A CLI scene should use Antigravity CLI for personal readers. Gemini CLI fits only material about API keys or enterprise licences.

### 7. Gaps

- Signed-in screens were not seen: thread spacing, answer typography, the running composer, the exact panel widths, the collapsed sidebar's width.
- Streaming granularity, easing and durations.
- The web form of the thinking steps, and whether Answer now still exists.
- Wording of limit, network, upload, refusal and generation errors.
- The breakpoint between 768 and 960 px, and whether signed-in layouts switch at the same width.
- Model names: Helium, Neon and Carbon in the menu against Argon and Hydrogen elsewhere.
- Whether Gems actually disappeared on 12-17, or only on paper; the sharing help still described Gems when read.
- Whether the Chrome side panel has received the new look since July.
- Computer use: the release notes call it free from 12-15, while the November post limits it to paid plans; countries differ between sources.
- The holiday greeting and suggestion chip seen on the web are seasonal and should not be copied into a scene.
