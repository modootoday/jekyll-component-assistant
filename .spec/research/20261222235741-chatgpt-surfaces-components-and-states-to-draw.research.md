---
id: research:jca/20261222235741
title: "ChatGPT: surfaces, components and states to draw"
status: active
created: 2026-12-22T23:57:41Z
updated: 2026-12-22T23:57:41Z
---

# ChatGPT: surfaces, components and states to draw

## Question

What does ChatGPT show on screen in December 2026, on web, desktop and mobile, and which parts and states must the kit be able to draw to stage teaching and showcase material about it? Codex has its own document; only the meeting points are noted here.

## Method

- Read on 2026-12-23: OpenAI's [release notes][rn], help centre, [ChatGPT Learn][app] documentation and announcement posts. Dates in the text are the dates of the release note entries. Release notes were read back to late 2024 through an extraction tool that summarises pages, so exact labels should be checked once more before they are drawn.
- Observed, signed out: the structure and box sizes of [chatgpt.com][home] at widths from 390 to 1440 px, and the interface mock-up on the [ChatGPT on the web][web] page. Sizes from these are marked "approx.".
- Not reached: any signed-in screen, the native apps, and rendered pictures (the browser pane could not take screenshots). Colours, motion timing and exact placement inside signed-in screens are therefore not observed.
- Third-party sources fill gaps and are marked "third party". Statements marked "inferred" are ours.

## Findings

### 1. What changed in 2026

A scene that shows the wrong period looks wrong. These changes decide what "current" means:

| Date | Change | Source |
|---|---|---|
| 2026-05-28 | Canvas is gone from the GPT-5.5 models; writing blocks and code blocks inside the answer replace it | [release notes][rn] |
| 2026-06-17 | A Scheduled page appears in the sidebar; Pulse is being wound down | [release notes][rn] |
| 2026-07-09 | ChatGPT Work launches; the Plugin Directory replaces the App Directory; one desktop app holds Chat, Work and Codex; new group chats stop | [release notes][rn] |
| 2026-08-09 | The Atlas browser stops working | [release notes][rn] |
| 2026-09-29 | Dots (always-on agents), Space (replaces Library), Pages and plugin panels launch | [release notes][rn] |
| 2026-10-07 | Intelligent UI: answers contain live interactive components | [release notes][rn], [announcement][iui] |
| 2026-10-16 | Slides, edited inside Space | [release notes][rn] |
| 2026-11-19 | New mobile design with a bottom tab bar, rolling out in stages | [release notes][rn] |
| 2026-12-11 | Advanced and Standard Voice retire; GPT-Live is the voice model | [release notes][rn] |
| 2026-12-14 | The Chat and Work tabs merge into one conversation with a reasoning slider; Codex stays separate; Skydive arrives on Mac | [release notes][rn] |

Agent mode is also retired; the same work is now described in the message box and uses the cloud browser ([agentic tools][agentic]). ChatGPT Classic, the older desktop app, is planned to end on 2027-01-30 ([desktop move][move]). Custom GPTs are due to move to plugins, with dates still open ([release notes][rn], 2026-09-11).

The merge is still rolling out: several help pages say some accounts see separate Chat and Work controls ([unified chat][unified], [agentic tools][agentic]).

### 2. Surfaces

| Surface | Regions | Notes |
|---|---|---|
| Web | Left sidebar, conversation column, composer; a side panel for generated files | The Learn mock-up shows New chat, Projects and Recents in the sidebar, a greeting and a composer in the main area ([web][web]) |
| Desktop app (macOS, Windows; Linux preview) | Sidebar with a ChatGPT/Codex switch; chat; tabs or panes beside it for files, browser and sites | Has commands for cycling the workspace layout, full view, and switching between chat and tabs ([commands][cmd]). The bottom panel, terminal, file tree and review tab are Codex only |
| iOS and Android, new design | Bottom tab bar with Home and More, a Dot tab for eligible users, pinned shortcuts; sidebar behind a menu icon | Rolling out to paid plans; not on iPad ([mobile][mobile]) |
| iOS and Android, classic design | Menu icon opens the sidebar; Home and Explore | Still current on iPad ([classic][classic]) |
| Dot | A conversation with one persistent agent, plus its profile and Activity view | Desktop web, desktop app and mobile apps; not mobile web ([dots][dot]) |
| Space | Its own sidebar; pages, slides, sheets, files; an editor with ChatGPT beside it | [Space][space], [pages][pages] |
| Built-in browser | Tabbed browser inside the desktop app, beside the chat | [help][browser] |
| Cloud browser | A remote browser whose progress appears in the conversation | Web and mobile ([help][cloud]) |
| Browser extension | Side chat docked in Chrome, Edge, Brave or Vivaldi, tied to its tab | [docs][ext] |
| Skydive | Floating window at the top centre of the screen, with its own pointer over other apps | Limited plans and regions ([help][sky]) |
| Voice | Runs inside the chat; answers also appear as text | Camera and screen sharing only in the mobile apps ([help][voice]) |

**Width, observed signed out on [chatgpt.com][home], all approx.:**

| Viewport | Sidebar | Composer |
|---|---|---|
| 1440 | 260 px, fixed, full height | 768 px wide, 52 px high, centred in the remaining space |
| 1024 | 260 px, fixed | fills the main area with 12 px at each side (740 px) |
| 900 | 260 px, fixed | 616 px |
| 780 and 768 | leaves the layout and becomes a 330 px drawer over a screen-wide close area | 720 px |
| 390 | drawer of 310 px, leaving about 80 px of the page | 366 px, 12 px at each side |

- The switch from fixed sidebar to drawer falls between 780 and 900 px in this view; the exact point is unconfirmed.
- Round controls in the composer are 44 px targets; desktop sidebar rows are about 36 px high and drawer rows about 44 px.
- On an empty chat the greeting and composer sit together near the middle of the page, not at the bottom. The composer's place once a conversation exists (at the bottom, inferred) was not observed.
- Between the closed and the open sidebar there is a narrow strip of icon shortcuts in the page structure.
- In the Learn mock-up the sidebar takes about 24% of the frame, close to 260 px of a 1080 px window ([web][web]).

The kit's current `app` screen gives the sidebar 252 of 480 units, more than half. That suits a close crop but is not a whole-window proportion (inferred).

### 3. Components

| Component | Where | Parts | States |
|---|---|---|---|
| Sidebar | Web, desktop | New chat, search, destinations (Images, Plugins, Scheduled, Sites, Space, Health and others by plan), Projects, Recents, profile at the bottom ([web][web], [projects][proj], [release notes][rn]) | open, narrow strip, drawer |
| Tab bar | Mobile | Home, Dot, pinned tools, More | selected; pinning by touch and hold; full, so one is replaced ([mobile][mobile]) |
| Conversation list | Sidebar | Title rows, pinned group, row menu | selected, unread, pinned, renamed, archived, locked behind a PIN ([commands][cmd], [release notes][rn]) |
| Composer | All | + menu, text, model name with level, speed (lightning bolt), dictate, voice or send | empty, typing, expanded, tool chip attached, running (Stop), signed out |
| + menu | Composer | Add photos & files, recent files, Add from library, Web search, Deep research, image creation | item locked behind sign-in; tool chosen becomes a removable chip (observed on [chatgpt.com][home]; [uploads][upload]) |
| Mentions and attachments | Composer, message | @ opens plugins and saved references, / opens commands; file chips and thumbnails; long pastes become an attachment | filtering, chosen as a tag; uploading (inferred), ready ([visualizations][viz], [release notes][rn]) |
| Model slider and speed | From the model name | Level steps from Instant through Medium and High to the plan's top level, model name above, older models; a lightning bolt for Standard, Fast or Ultrafast | default or one model; automatic rise from Instant; limit reached ([models][models], [unified chat][unified]) |
| Predicted message | Composer | Faint suggested next message | shown, accepted with Tab or Space, ignored ([release notes][rn], 2026-12-04) |
| User message | Conversation | Text, attachments; edit (pencil) on hover | normal, editing ([editing][edit]) |
| Answer | Conversation | Rich text, images, tables, components, action row | streaming, complete, stopped, failed, versions |
| Action row | Under an answer | Copy, good, bad, share, retry, more; more holds View sources, Branch in new chat, Read aloud | appears after completion; version count such as 2/3 (third party: [teardown][tear]) |
| Thinking row | Above an answer | Running label, then a duration | running, done and collapsed, opened in an Activity panel (third party: [teardown][tear]). User reports show search counts and "Thought for" with a time ([report][report]) |
| Tool activity | Transcript | Search and other tool calls in order; a row with the elapsed work time, such as 2 min 30 s | running, done ([search docs][websearch], [web][web]) |
| Parallel agents | GPT-6 Pro answers | One row per agent, each opening its output | running, complete ([release notes][rn], 2026-10-16) |
| Citations and sources | In and under an answer | Inline source marks with a preview on hover on desktop web; a Sources button or menu entry that lists cited and related links | normal, hovered, list open ([search][search]) |
| Code block | In an answer | Language label, Copy, edit, full screen, Code/Preview switch, Run | code, preview, running (Stop), console output, error ([blocks][blocks]) |
| Writing block | In an answer | Bordered editable text, formatting tools, Copy, Undo, Redo, Open editor; email variant | reading, text selected with Ask for changes, full screen, saved ([blocks][blocks]) |
| Diff and terminal | Codex | Changed files with line counts ([Codex mobile][cmob]); bottom panel ([commands][cmd]) | terminal not present in ChatGPT chats; diff there unconfirmed; see the Codex document |
| Interactive answer | In an answer | Charts, sliders, buttons, forms, comparisons, step trackers, calculators | arriving piece by piece, usable before the answer ends, keeps its value ([Intelligent UI][iuib]) |
| Cards from plugins | In an answer | Inline card, carousel of 3 to 8 items, full screen with composer on top, picture in picture | default, expanded, pinned, closed ([UI guidelines][sdk]) |
| Plan | Deep research; long tasks | Proposed steps before the start | proposed, edited, running, done ([deep research][dr]) |
| Task summary and goal row | Desktop, beside the task and above the composer | Plan, sources, files made, summary; goal text with pause, resume, edit, clear | filling up, running, paused, resting ([files][art], [long tasks][long]) |
| Approval card | Conversation | App name, proposed action; Deny, Allow once, Allow low-risk actions, Always allow when offered | waiting, allowed, denied ([app permissions][perm]) |
| Site prompt | Browser tasks | Site name; allow once, allow this site, allow all, decline | waiting, remembered ([extension][ext]) |
| Permission mode | Desktop, below the composer | Ask for approval, Approve for me, Full access, Custom | selected; limited by the workspace ([permissions][modes]) |
| Sign-in request | Cloud browser | Site address, secure form or password manager | waiting, filled, taken over by the user ([cloud browser][cloud]) |
| Browser view | Desktop panel; preview in the chat | Tabs, address bar, page, comment mode | used by ChatGPT, taken over, returned ([browser][browser], [dots][dot]) |
| File card and viewer | Answer, then side panel | Name, Open; page thumbnails, page count, zoom, download | closed, open, commented ([files][art], [web][web]) |
| Pages editor | Space | Page tree, title, blocks, floating toolbar, / menu, comments | editing, selection, comment thread, shared editing ([pages][pages]) |
| Slides editor | Space | Slide, element toolbar with Ask for changes, prompt bar, comments | editing, presenting ([slides][slides]) |
| Sites | Chat, Sites page | Private preview, versions, share dialog, Publish | draft, private, published, editing ([sites][sites]) |
| Deep research report | Full screen | Contents list, text, sources used, activity history, export | running, complete ([deep research][dr]) |
| Images | Images page, chat | Prompt, ratio picker, templates, gallery; editor with Comment, Resize, brush on mobile | generating, ready, commented, retouched ([images][img]) |
| Voice | Chat, mobile | Microphone, end, add, camera, share screen; live text | listening, speaking, muted, sharing, in the background ([voice][voice]) |
| Dictation | Composer | Waveform, live text shown or hidden | recording, retry, inserted ([release notes][rn], 2026-11-18) |
| Dot profile | Dot | Avatar, name, Plugins, Memory, Behavior, Computers, contact methods | active, paused, needs input ([dots][dot]) |
| Activity view | Dot, desktop | List of tasks, each with a timeline | working, finished, watching, needs you ([dots][dot], [release notes][rn]) |
| Scheduled | Sidebar page, chat card | Task rows, next run, menu; confirmation card in chat | active, paused, deleted ([scheduled][sched]) |
| Project | Sidebar, page, dialog | Name, icon, colour, memory choice; Chats and Sources; instructions; Share | private, shared, pinned ([projects help][projh]) |
| Memory and temporary chat | Settings, under answers, new chat | Summary, memory sources; Personalized or Unpersonalized choice | on, off, project only, temporary, saved ([memory][mem], [temporary chat][temp]) |
| Sharing | Dialog | Preview, Create, Copy or Update link; roles for projects | no link, link made, outdated snapshot ([sharing][share]) |
| Settings | Dialog or page | General, Personalization, Plugins, Voice, Data controls, Usage and others | by plan ([desktop settings][set], [release notes][rn]) |
| Errors | Conversation | Message with Retry or Regenerate | network, generation, chat too long, context full, stopped unexpectedly ([errors][err], [context full][ctx], [chatgpt.com][home]) |
| Limits | Near the composer or in the chat | What ran out, what can be used, when it resets | near, reached ([models][models]); position unconfirmed |

### 4. Motion and states over time

**Answers.** Text streams in small chunks, and a component appears as soon as its opening part is known, before its contents finish. Images fill their place when the search returns. A control keeps the reader's value while the rest arrives ([Intelligent UI][iuib]).

**Thinking.** Since October 2026 an answer may begin while the model still thinks, and later findings are added to it ([release notes][rn], 2026-10-07). A fixed order of thinking, then answer, no longer covers every case. The scene data needs thinking and answer as separate tracks that may overlap (inferred). The older sequence, a running label that collapses to a duration, is still reported ([report][report]).

**Long tasks.** The usual order, assembled from the sources above (inferred): request, optional plan, running row with elapsed time, tool and source rows, a pause for approval, sign-in or an answer, file card, preview opened beside the chat. Desktop can open a generated file by itself when the task ends ([files][art]). Work goes on in the cloud after the page is closed ([cloud browser][cloud]).

**While it runs.** The user can stop, answer a request, or send another message. A desktop setting decides whether that message steers the run or waits for the next one ([desktop settings][set]). Web support for waiting messages is unconfirmed.

**Full screen plugin views.** The composer stays on top and shimmers while an answer streams; a short snippet then appears above it and opens the chat when tapped. Picture in picture stays at the top while the chat scrolls ([UI guidelines][sdk]).

**Voice.** Speech and text appear together, both sides can talk at once, and the transcript may differ from what was said ([voice][voice], [release notes][rn], 2026-07-08).

**Not documented:** durations, easing, the caret, the shimmer on thinking text, how the sidebar and side panel move. The kit should choose its own and not claim a match.

### 5. Distinctive and shared

**Distinctive of ChatGPT**

- One conversation from a quick reply to a long task, set by a slider on the model name.
- Answers built from working interface parts, not only text.
- Dots: a named agent with an avatar, its own computer, an activity list and other contact channels.
- Space with Pages and Slides beside the chat, and Sites that can be published.
- Writing blocks: a document inside an answer, instead of a permanent canvas.
- A phone design with a tab bar and pinned tools.

**Likely common kit** (inferred; to be checked against the other five documents)

- Shells: window, browser window, phone, side panel, floating window.
- Sidebar with sections and rows; conversation column; right panel with tabs.
- Composer with slots at the left, right and above; chips; menus; model and effort picker.
- User message, streamed answer, thinking row, tool row, source mark, code block, table, chart.
- Plan or checklist, task progress, approval card, file card, preview, browser view.
- Dialog, menu, tooltip, notice, error with retry, limit notice, comment pin, avatar, second cursor.

### 6. Scenes worth staging

The kit today has `move`, `highlight`, `click`, `open`, `zoom` and `type`, and one fixed screen.

| # | Scene | Surface | Needs |
|---|---|---|---|
| 1 | Ask, think, answer with sources, open the sources | Web | conversation screen, `send`, `stream`, thinking row, citation, side panel, `scroll` |
| 2 | Move the slider from Instant to High and compare two answers | Web, phone | popover, slider drag, answer versions or a split view |
| 3 | An answer that becomes a working calculator | Web | component slots, staged arrival, `set` a value, chart redraw |
| 4 | Turn files into a slide deck | Desktop | attachments, elapsed time, tool rows, file card, panel opening, page thumbnails |
| 5 | An agent asks before it acts: approval, sign-in, take over | Web | browser view, second cursor, approval card, `wait`, `resolve` |
| 6 | Deep research from plan to report | Web | editable plan, progress, full-screen report with contents list |
| 7 | Set up a project: dialog, memory choice, sources, sharing | Web | extends today's scene; choice list, tabs, file rows |
| 8 | A dot works overnight and reports in the morning | Phone and desktop | phone shell, tab bar, avatar, activity timeline, notification, time jump |
| 9 | Write and run code in the answer, fix an error, preview | Web | code block with highlighting, console, Code/Preview switch, error state |
| 10 | Speak, share the camera, read the transcript | Phone | voice bar, level meter from a fixed table, camera frame, live captions |

What these ask of the kit's design (inferred):

- **Layout by region, not by fixed coordinates.** The same scene must work as a whole window, a phone and a crop of one component, so targets should follow named elements.
- **Overlapping tracks.** Thinking, tools and answer run at the same time; panels stay open across steps.
- **Component states as data.** Each part takes a named state so a still can show any moment, including waiting and failure.
- **Reproducible streaming.** Chunk sizes, elapsed time and level meters come from the frame number and the scene data, never from a clock.
- **Dated variants.** Product screens changed about monthly in 2026. A scene should record the date it depicts, and labels should live in data.

### 7. Gaps

- Unconfirmed: the exact sidebar order for signed-in users after 2026-12-14; where the slider opens; the side panel's width and how panels resize; the width at which the sidebar becomes a drawer; where limit notices sit.
- Unconfirmed: the current official look of the thinking row and Activity panel. The best description is a third-party page from June 2026, before Intelligent UI.
- Sources disagree on whether the web app opens generated files in a side panel: its [overview][web] mock-up shows one, the [file viewer page][art] documents previews beside the chat for desktop only.
- Sources also disagree on whether video in Voice still uses the older voice model for some users ([voice][voice] against the [release notes][rn], 2026-12-11), and on whether Space has a commenter role. Neither changes what is drawn.
- Canvas: removal is documented for the GPT-5.5 models; no source found says that it is gone from every model.
- OpenAI's [brand page][brand], in its section on plugins, says that showing the ChatGPT interface in promotional material, including simulated interfaces, needs permission. It does not address teaching or editorial use. The brand document must settle this before any showcase use.

[app]: https://learn.chatgpt.com/docs/app
[home]: https://chatgpt.com/
[web]: https://learn.chatgpt.com/docs/web
[rn]: https://help.openai.com/en/articles/6825453-chatgpt-release-notes
[iui]: https://openai.com/index/gpt-6-for-everyone/
[iuib]: https://openai.com/index/how-we-built-intelligent-ui/
[agentic]: https://help.openai.com/en/articles/20001275-agentic-tools-in-chatgpt
[move]: https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app
[unified]: https://help.openai.com/en/articles/20001733-bringing-chat-and-work-together-in-chatgpt
[cmd]: https://learn.chatgpt.com/docs/reference/commands
[mobile]: https://help.openai.com/en/articles/20001723-using-the-new-experience-in-the-chatgpt-mobile-app
[classic]: https://help.openai.com/en/articles/8142208-using-the-chatgpt-mobile-app-classic-experience
[dot]: https://help.openai.com/en/articles/20001530-getting-started-with-your-dot
[space]: https://learn.chatgpt.com/docs/space
[pages]: https://learn.chatgpt.com/docs/space/pages
[slides]: https://help.openai.com/en/articles/20001605-creating-and-collaborating-on-slides-in-chatgpt
[sites]: https://help.openai.com/en/articles/20001339-creating-and-using-chatgpt-sites
[browser]: https://help.openai.com/en/articles/20001277-using-the-built-in-browser-in-the-chatgpt-desktop-app
[cloud]: https://help.openai.com/en/articles/20001280-using-cloud-browser-in-chatgpt
[ext]: https://learn.chatgpt.com/docs/chrome-extension
[sky]: https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows
[voice]: https://help.openai.com/en/articles/20001274-chatgpt-voice
[proj]: https://learn.chatgpt.com/docs/projects
[projh]: https://help.openai.com/en/articles/10169521-projects-in-chatgpt
[upload]: https://help.openai.com/en/articles/8555545-file-uploads-faq
[viz]: https://learn.chatgpt.com/docs/visualizations
[dr]: https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt
[models]: https://help.openai.com/en/articles/20001354-choosing-a-model-in-chatgpt
[edit]: https://help.openai.com/en/articles/11909943-gpt-5-5-in-chatgpt
[tear]: https://aiuxplayground.com/teardowns/chatgpt/output
[report]: https://community.openai.com/t/high-extra-high-ends-after-thinking-search-progress-with-no-final-answer-or-error/1411296
[websearch]: https://learn.chatgpt.com/docs/web-search
[search]: https://help.openai.com/en/articles/9237897-chatgpt-search
[blocks]: https://help.openai.com/en/articles/20001246-working-with-writing-blocks-and-code-blocks-in-chatgpt
[cmob]: https://learn.chatgpt.com/docs/mobile
[sdk]: https://developers.openai.com/apps-sdk/concepts/ui-guidelines
[art]: https://learn.chatgpt.com/docs/artifacts-viewer
[long]: https://learn.chatgpt.com/docs/long-running-work
[perm]: https://help.openai.com/en/articles/20001495-managing-app-permissions-in-chatgpt
[modes]: https://learn.chatgpt.com/docs/permission-modes
[img]: https://help.openai.com/en/articles/11084440-images-in-chatgpt
[sched]: https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt
[mem]: https://help.openai.com/en/articles/8590148-memory-in-chatgpt
[temp]: https://help.openai.com/en/articles/8914046-temporary-chat-faq
[share]: https://help.openai.com/en/articles/7925741-sharing-conversations-and-scheduled-tasks-in-chatgpt
[set]: https://learn.chatgpt.com/docs/reference/settings
[err]: https://help.openai.com/en/articles/7996703-troubleshooting-chatgpt-error-messages
[ctx]: https://help.openai.com/en/articles/20001639-why-does-chatgpt-say-context-window-full-or-chat-memory-full
[brand]: https://openai.com/brand/
