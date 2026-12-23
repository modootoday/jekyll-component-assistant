---
id: research:jca/20261222235747
title: "Grok: surfaces, components and states to draw"
status: active
created: 2026-12-22T23:57:47Z
updated: 2026-12-22T23:57:47Z
---

# Grok: surfaces, components and states to draw

## Question

Which Grok surfaces exist in December 2026, what are they made of, which states do they pass through, and what must the kit gain to stage them?

## Method

- Read on 2026-12-23. Official pages first: the [Grok changelog](https://grok.com/product/grok/changelog) (entries up to 3 October 2026), the [product changelog](https://grok.com/product/changelog), the [Grok Build changelog](https://grok.com/product/build/changelog), the [documentation index](https://docs.grok.com/llms.txt) and the product pages for [Grok](https://grok.com/product/grok), [Grok Build](https://grok.com/product/build) and [Grok Bot](https://grok.com/product/bot).
- Seen directly: the signed-out [grok.com](https://grok.com) at about 1024, 1440 and 375 px, and the animated mockups on the three product pages. Mockups are the maker's own simplified drawings, not the live app. Statements from them say "mockup".
- Third-party pages only fill gaps and are marked "(third party)".
- Not reached: anything behind sign-in; X's [help page on Grok](https://help.x.com/en/using-x/about-grok), which refused the request; the text of the Google Play listing.
- Items marked "Inference" are conclusions of this document, not statements of a source.

### Names, because they moved in 2026

| Name today | What it is | Note |
|---|---|---|
| SpaceXSI | the company; `x.ai` now redirects to `spacexsi.com` | the company's news page records xAI [joining SpaceX](https://spacexsi.com/news) on 2 February 2026 |
| Grok | the chat assistant: web, iOS, Android | documented at `docs.grok.com`, formerly `docs.x.ai` |
| Grok Build | the coding product: desktop, terminal, web, mobile | the Cursor desktop app [took this name](https://grok.com/news/cursor-is-now-grok-build) on 30 November 2026 |
| Grok Bot | persistent agents with their own cloud computer | [separate from the Grok chat](https://docs.grok.com/grok/faq.md); beta from [August 2026](https://en.wikipedia.org/wiki/Grok_(chatbot)) (third party) |
| Grok Imagine | image and video, inside Grok | shares the [main sidebar](https://grok.com/product/grok/changelog) since 29 August 2026 |

Retired: Grok Studio, replaced by Grok Build, and the companions Ani, Valentine, Rudi and Mika ([FAQ](https://docs.grok.com/grok/faq.md)). The separate Grok CLI and `agent` CLI were [merged into one](https://docs.grok.com/build/whats-new.md), version 2. The DeepSearch name is folded into Expert mode according to [one guide](https://learn.techwithdarin.com/guides/grok/) (third party).

## Findings

### 1. Surfaces

| Surface | Regions | How width changes it |
|---|---|---|
| Grok web, signed out | top bar (mark left; settings, sign in, sign up right); centred greeting; one-line pill composer; three suggestion rows under it; legal line at the bottom ([seen](https://grok.com)) | at 375 px: settings icon goes, an "open the app" banner appears on top, the placeholder gets shorter, the composer fills the width less approx. 24 px each side |
| Grok web, signed in | left sidebar, conversation column, composer fixed at the bottom ([mockup](https://grok.com/product/grok)); a side or file panel on the right ([changelog](https://grok.com/product/grok/changelog), 18 April and 19 September) | the sidebar collapses to a narrow strip with tooltips (log); in the mockup at 375 px the sidebar is gone and only the mark stays above the conversation |
| Grok for iOS and Android | chat, voice, Imagine ([App Store](https://apps.apple.com/us/app/grok/id6670324846); iPhone, iPad, Vision) | exact mobile layout unconfirmed |
| Grok inside X | a Grok entry in X's navigation, a button on posts, replies to `@grok`, a chat panel ([guide](https://learn.techwithdarin.com/guides/grok/), third party) | unconfirmed. Chats begun there are labelled as coming from X in the Grok history ([guide](https://www.ai-toolbox.co/grok-management-and-productivity/how-to-use-grok-2026), November 2026, third party) |
| Imagine | gallery, prompt bar, search, and a canvas with an agent chat ([changelog](https://grok.com/product/grok/changelog), 30 April on) | the prompt bar folds to a compact bar on scroll ([release list](https://releasebot.io/updates/xai/grok), 12 September, third party) |
| Office side panel | Excel, Word, PowerPoint, Outlook, Google Workspace: the host document at left, a narrow Grok column at right, opened from a button in the host's title row ([mockup](https://grok.com/product/grok)) | the panel is approx. a quarter of the window |
| Grok Build desktop, agents view | sidebar (new chat, automations, customize, projects, repositories with their agents), one agent thread, optional right panel ([mockup](https://grok.com/product/build), [docs](https://docs.grok.com/build/agents-window/agent/agents-window.md)) | in narrow windows the side panel opens [full screen](https://grok.com/product/build/changelog) (3.35, 16 December) |
| Grok Build desktop, editor view | thread at left (approx. 38% in the mockup), file tabs and code at right | same window, switched by a control or the command palette |
| Grok Build terminal | one header line, transcript, boxed prompt, key hints ([mockup](https://grok.com/product/build)); full-screen or [minimal](https://docs.grok.com/build/settings/reference.md) mode | approval prompts [adapt](https://grok.com/product/build/changelog) to narrow or short windows (1.0.95) |
| Grok Build terminal, dashboard | all sessions in rows grouped by state, input bar below ([docs](https://docs.grok.com/build/features/dashboard.md)) | not stated |
| Grok Build web, iOS, Android | agents and projects in the browser; review, merge and remote control on the phone ([changelog](https://grok.com/product/build/changelog)); Android in beta since 16 December | not stated |
| Grok Bot desktop | sidebar of Bots (large pinned faces, then rows with a last-message line), one messenger-like thread, details panel ([mockup](https://grok.com/product/bot)) | under 640 px the settings navigation becomes an icon rail ([release list](https://releasebot.io/updates/xai/grok-bot), 8 December, third party) |
| Grok Bot elsewhere | grok.com sidebar, iPhone, Android, Apple Watch, Slack, Teams, meetings, `@bot` on X ([overview](https://docs.grok.com/grok-bot/overview.md), [changelog](https://grok.com/product/changelog)) | on X only a short reply appears; the work shows [in the Bot app](https://docs.grok.com/grok-bot/tag-on-x.md) |

A native Mac or Windows app for the Grok chat was not found; [a November 2026 guide](https://www.ai-toolbox.co/grok-management-and-productivity/grok-desktop-app-windows-mac-2026) (third party) says there is none. The official desktop apps are Grok Build and Grok Bot.

### 2. Components

"Log" is the [Grok changelog](https://grok.com/product/grok/changelog), "Build log" the [Grok Build changelog](https://grok.com/product/build/changelog), "mockup" the product page of the surface named.

| Component | Where | Parts | States and source |
|---|---|---|---|
| Navigation | web | mark, collapse button, raised "New chat" row, sections Bots, Projects, Chats, account at the bottom | open, collapsed, resized; unread dot and presence dot on Bots (mockup) |
| Conversation list | web | title rows under Chats; history page; search dialog with Chats and Media tabs | selected (filled row), new and live, deleted with undo (log, 29 August and 19 September) |
| Greeting | web | one line above the composer | text changes by itself; characters animate (seen) |
| Suggestions | web, signed out | three rows, icon and label: create images, check mail and calendar, search the web | plain rows, not cards (seen) |
| Composer, empty chat | web | pill: plus, placeholder, round send | send is dim until there is text (seen) |
| Composer, in a chat | web | rounded box in two rows: text above; plus at left; mode name, microphone and a round button at right | the round button is a waveform (voice) when empty and an arrow (send) when text is typed (mockup); send also replaces voice when files are attached (log) |
| Mode picker | web | text button with a chevron, "Auto" in the mockup | Auto, Fast, Expert, Heavy, chosen next to the box ([guide](https://learn.techwithdarin.com/guides/grok/), third party); [another](https://www.ai-toolbox.co/grok-management-and-productivity/how-to-use-grok-2026) also lists Build. Opens with Cmd+/, cycles with Shift+Tab (log) |
| Attachments and tools | web | plus opens files, skills and connectors (button label, seen) | file chips; drag and drop; up to [150 MB a file](https://docs.grok.com/grok/faq.md); a pasted table becomes a table (log, 22 August) |
| User message | web | right-aligned bubble; answers have no bubble | editing keeps attachments and quotes (log); spoken messages carry a small microphone (mockup) |
| Answer actions | web | copy, regenerate, thumbs up, thumbs down, left-aligned under the answer | shown after the answer ends (mockup) |
| Thinking | web | outlined box, bulb icon, label, chevron, step lines with a rule at left | "Thinking…" open with steps; then one line, "Thought for 4s", closed (mockup). Separate steps, grouped tool calls and an option to hide it (log) |
| Multi-agent | web | the same box: a count, then a row per agent with role, task, progress bar and figure | "3 agents working" open; row done turns green; "3 agents finished" closed (mockup) |
| Search | web | line with a magnifier, "Searched the web and X" and a source count; row of three source cards | cards hold origin with an outward arrow, a title and a short extract; X posts get a card of their own (mockup) |
| Citations | web | source cards; a source count with overlapping site icons; a sources panel | the panel exists (log, 22 August), its layout is unconfirmed. The API returns [numbered inline links](https://docs.grok.com/developers/tools/citations.md); how the app draws them is unconfirmed |
| Connector card | web, Bot | app name, connect, skip, continue; one card can list several | not connected, connected, expired with "Reconnect" (log, 12 September and 3 October) |
| Question card | web, terminal, Build | options, multi-select, free text | the answer above stays scrollable; [skip](https://grok.com/product/build/changelog) sends what was answered |
| Code block | all | header with file name and actions | [wrap lines](https://releasebot.io/updates/xai/grok-bot) on Bot, 16 December (third party) |
| Files and preview | web | card in the thread, panel with Preview/Source toggle for HTML; Mermaid, CSV, Office, PDF, 3D and KiCad files | loading skeletons, rendered, source (log, July to September) |
| Library | web | page with grid and table views, sorting, filters | log, 5 September |
| Artifact or canvas | Build | card at the end of the reply opens a [canvas](https://docs.grok.com/build/agents-window/agent/tools/canvas.md) beside the chat; source view; publish | in Grok chat, a separate canvas like the old Studio is not present; the file panel does this work |
| Tool call | Build desktop | one plain line: a verb in stronger text, its object in weaker text, such as "Read" and a path | appears line by line (mockup) |
| Tool call | terminal | diamond, verb, summary, added and removed counts | five [density levels](https://docs.grok.com/build/modes-and-commands.md); most compact by default |
| Tool call | Office panel | green tick, action, cell range as a chip | done rows, then an analysis card (mockup) |
| Diff | Build | file name, count, added line on a green band with a plus | [review](https://docs.grok.com/build/agents-window/agent/agent-review.md) puts comments under lines, with a fix action; changed lines get coloured bars in the editor (Build log, 3.34) |
| Terminal output | Build | tabs in the desktop app; a live code and output viewer in the terminal product | running, background, stopped (Build log) |
| Plan | Build desktop, terminal | plan as Markdown; terminal has a review screen with approve, request changes, comment on a line, quit | "plan", then "plan approval"; it is [never skipped](https://docs.grok.com/build/features/plan-mode.md), even in automatic modes |
| Todo, tasks, queue | terminal | three separate panes: [plan steps, running processes, waiting prompts](https://docs.grok.com/build/features/background-tasks.md) | toggled with keys; queue rows can be edited, reordered, sent, deleted |
| Background tray | web | running tasks and scheduled loops, with stop and delete | log, 15 and 22 August |
| Subagents, messages | terminal | row per subagent with time and task; row per message; several fold into one | [steered, queued, not delivered, unconfirmed](https://docs.grok.com/build/features/agent-messaging.md) |
| Workflow run | terminal | phases in order, agents under each | [completed, failed, cancelled](https://docs.grok.com/build/features/workflows.md) |
| Dashboard | terminal | groups: needs input, working, idle, inactive, completed, failed; peek panel | answer prompts [with number keys](https://docs.grok.com/build/features/dashboard.md) |
| Permission modes | terminal | agent, plan, ask, auto, always-approve | [cycled with Shift+Tab](https://docs.grok.com/build/modes-and-commands.md), shown in the status line |
| Run modes | Build desktop | Auto-review, Allowlist, Run Everything | [set in settings](https://docs.grok.com/build/agents-window/agent/security/run-modes.md) |
| Approval card | Bot | small label, title, one line of detail, filled main button and outlined second button (mockup); real cards offer [Allow once, Always allow, Deny](https://docs.grok.com/grok-bot/approvals-security-and-privacy.md) | waiting, answered, saved as a rule, closed, expired after 30 minutes for background work; warning line for risky actions |
| Draft card | Bot | recipients, body, send, discard | [waiting, save error with retry](https://docs.grok.com/grok-bot/chat-and-collaboration.md) |
| Computer view | Bot | preview in the right panel | watching, [taken over](https://docs.grok.com/grok-bot/computer-and-apps.md) by the user, handed back |
| Pull request card | Bot, Build | title, status, repository, branches, line counts; phone view with check list and merge button | [release list](https://releasebot.io/updates/xai/grok-bot), 16 December (third party); [mockup](https://grok.com/product/build) |
| Image | web | picture card with a foot: kind and time taken; regenerate, download, share | generating, done, edited by a follow-up message, blocked by moderation with a reason (mockup, log) |
| Video | web | first frame, last frame, loop or reference; sound switch; resolution; extend with a timeline | falls back to [480p](https://docs.grok.com/grok/faq.md) past the 720p allowance |
| Imagine canvas | web | nodes for images, videos and text, prompt bar, agent chat, edit tools | log, from 30 April |
| Voice | web | stays in the thread: orb and dotted level line per answer, transcript text, composer reads "Listening…" | listening, speaking, finished (mockup). Mobile also has [push to talk](https://docs.grok.com/grok/faq.md) and screen sharing (log, 10 June) |
| Bot call | Bot | mute, hang up, transcript, voice, speed and language settings | [connecting, in call, failed, ended](https://docs.grok.com/grok-bot/chat-and-collaboration.md); then a pill that opens the transcript |
| Errors and limits | web | retry card in the thread; rate-limit card; wait card at full capacity; usage card with reset time | log, July to September |
| Usage | web, mobile | progress bar, breakdown per product, weekly reset | [FAQ](https://docs.grok.com/grok/faq.md) |
| Settings | web, Build | dialog with a grouped sidebar | log, 1 August; Build log, 3.34 |
| Projects | web | icon, pinned chats, files, instructions and automations; canvas | log, July to September |
| Projects | Build | a chat with a [coordinator](https://docs.grok.com/build/agents-window/agent/projects.md), list of agents, task board, shared context, invite row | listening, working, input needed |
| Memory, skills | web | editable memory summary; skills added from the plus menu | log, 15 August and 18 May |
| Automations | web | triggers by time, mail or transaction; templates | completed, reconnect needed (log, July and August) |
| Sharing | web | share button at top, dialog, link; view-only cards in shared chats | log, May to October; [team workspaces](https://docs.grok.com/grok/user-guide.md) have a "Shared with me" tab |
| Private chat | web | the log speaks of an incognito mode (March) | its look is unconfirmed; signed-out chats are not saved, says a line on the page (seen) |

The terminal frame, read from top to bottom in the [mockup](https://grok.com/product/build): branch and folder at left with tokens used and a dashboard link at right; user prompts on a lighter band with a chevron and the time at right; thought, explore and edit rows with diamonds; answers in brighter text; a boxed prompt with the model name set into its lower border; key hints. An optional [status line](https://docs.grok.com/build/features/status-line.md) sits above the hints. The default theme is dark, with a light one and [three more](https://docs.grok.com/build/features/theming.md).

The Build thread's composer in the same mockup has a plus, the model name and a round microphone button, and below the box a line with the branch, the place it runs (local or cloud) and a ring showing how much context is used.

### 3. Motion and states over time

Observed in the product-page mockups unless a source is given. Times are approx. and belong to the mockups.

1. **Send.** Text types into the composer and the round button turns from waveform to arrow. On sending, the text becomes a bubble at right, the thread scrolls up and the button returns to the waveform.
2. **Think.** A box opens under the bubble. Its title reads "Thinking…" and its step lines fade in one by one. When the answer starts, the timer stops ([log](https://grok.com/product/grok/changelog), 25 July) and the box closes to one line with the seconds taken.
3. **Several agents.** The box opens with one row per agent. The bars fill at different speeds, a finished bar turns green, then the box closes to a count, and only then the merged answer streams.
4. **Search.** The search line and its count come first, then the three cards, then the answer.
5. **Stream.** Text grows in word-sized steps. The log confirms a word-by-word animation (3 October) that is dropped once the text is finished (5 September). Reopened chats must not replay it.
6. **Voice.** The dotted line beside the current orb is brighter than those of earlier turns while the transcript grows below it.
7. **Long runs.** The terminal shows seconds per thought, "Worked for" per turn, and a time per subagent. Consecutive reads fold into one summary row, by [default](https://docs.grok.com/build/settings/reference.md).
8. **Approval.** In the Bot mockup the user answers a card by writing in the chat as well as by its buttons.
9. **Panels.** The sidebar animates open and closed ([log](https://grok.com/product/grok/changelog)). In Build an image grows from its place when opened (Build log, 3.35).

### 4. What is distinctive

- X as a source of its own: posts get a separate card and a separate count beside web pages.
- Several agents drawn as named roles with progress bars inside the thinking box. The API documentation describes [4 or 16 agents](https://docs.grok.com/developers/model-capabilities/text/multi-agent.md) with a leader who writes the answer; the mockup draws three.
- One round button that changes between voice and send.
- Voice that stays inside the thread instead of covering the screen (web mockup).
- Bots as persistent contacts with coloured faces, in the same sidebar as chats and projects.
- A dark, almost colourless look with blue only for actions and unread marks (mockup). A light mode exists (log, spring 2026).
- Image cards that state the kind and the seconds taken.
- One brand across chat, coding and agents: Grok Build is the former Cursor app, so its screens belong to both subjects.

### 5. What it shares with the others: the common kit

Inference: comparison with the other five products is for their own documents. These parts are generic enough to be neutral components.

- Sidebar with sections, selected row, account row, collapsed form.
- Greeting, suggestion rows, composer with plus, mode name, microphone and send.
- User bubble at right, plain answer at left, action row.
- One disclosure block with a live and a settled state: thinking, search, agents and tool groups all use it.
- Tool-call row: mark, verb, object, result or count.
- Source card and source count.
- Card with label, title, detail and two buttons: approval, connector, question, draft, error, limit.
- Code block, diff, terminal frame, file tabs, right panel with a view toggle.
- Media card, progress bar, orb or level line, status dot, count badge.

### 6. Scenes worth staging

| # | Scene | Surfaces | Components the kit lacks | Actions the kit lacks |
|---|---|---|---|---|
| 1 | Ask, think, answer | web | bubble, answer, thinking box, action row | send, stream, collapse, scroll |
| 2 | Check today's facts with web and X | web | search line, source cards | reveal in sequence, stream |
| 3 | Several agents on one hard question | web | agent rows with bars | progress, state change, collapse |
| 4 | Make a picture, then change it | web | media card with our own artwork | generate (placeholder to picture), stream |
| 5 | Talk instead of typing | web, phone | orb, level line, spoken bubble | level movement from the frame number, stream |
| 6 | Connect an app in the middle of an answer | web | connector card, tool row | state change after click |
| 7 | Approve before it sends | Bot | contact sidebar, approval card | state change: waiting, approved, expired |
| 8 | Plan, approve, build in the terminal | terminal | terminal frame, plan review, tool rows, permission mode | type a key, print lines, fold |
| 9 | Ask for the change, see it land | Build editor view | split window, file tabs, diff | insert lines, open panel |
| 10 | Ask about the sheet that is open | Office side panel | table host, side panel, chart | fill cells, tick steps |

Inference for the kit's design:

- The present actions are `move`, `highlight`, `click`, `open`, `zoom` and `type`. The scenes above need at least `stream`, `scroll`, `set` (switch a named state) and `progress`. All can be functions of the frame number.
- Scenes 1 to 3 are one block in different states, so a disclosure component with rows is worth more than three separate ones.
- The composer needs an "empty" and a "filled" state, because the button changes with them.
- Every timed label ("Thought for 4s") should be scene text, not a clock.
- For crops, the useful areas are the thinking box, the source cards, the composer's right end, the approval card and the terminal's prompt line. Each should be a named view.
- A phone layout is a separate screen, not a narrower one: the sidebar goes and the placeholder changes.

## Gaps

- The signed-in web app was not seen. Sidebar, thread and composer rest on the maker's mockups and the changelog.
- No Grok chat changelog entry was found after 3 October 2026, though the iOS app shows [releases through December](https://apps.apple.com/us/app/grok/id6670324846) with general notes only. Later changes may be missing.
- The exact list of modes and which plan has which. Third-party guides disagree, and official pages read here do not list them.
- How many agents Heavy uses in the app and whether they carry fixed names. [Press reports](https://www.eweek.com/news/grok-4-20-multi-agent-ai-debate-architecture/) from early 2026 could not be opened.
- How inline citations and the sources panel look.
- Everything about Grok inside X: position, labels and panel size.
- Mobile layouts of Grok, including full-screen voice, and the look of incognito mode.
- The layout and wording of the permission prompt in the terminal. Its [documentation](https://docs.grok.com/build/features/permissions.md) covers modes, not the prompt.
- Plan names are in transition: the log says SuperGrok, SuperGrok Plus and SuperGrok Heavy; the [new subscription](https://docs.grok.com/x-subscription/usage-limits.md) says Plus, Premium, Super and Ultra. Scenes should avoid plan names.
- One [third-party article](https://www.productcompass.pm/p/grok-build-desktop) uses "Grok Build Desktop" for an unrelated community app. It is not the official one.
