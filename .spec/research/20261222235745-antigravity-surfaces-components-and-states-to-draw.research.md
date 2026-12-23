---
id: research:jca/20261222235745
title: "Antigravity: surfaces, components and states to draw"
status: active
created: 2026-12-22T23:57:45Z
updated: 2026-12-22T23:57:45Z
---

# Antigravity: surfaces, components and states to draw

## Question

Which screens, components, states and motions must the kit be able to draw to explain Google Antigravity as it is in December 2026, and which of them are shared with the other services?

## Method

Read on 2026-12-23: the official [changelog][log], the [documentation][docs] (about 50 pages), and the product and blog pages. The documentation pages carry no date, so an undated claim below means "as documented on 2026-12-23". A version in brackets is dated in the changelog.

- Pages were read through a text extraction tool, not on screen. Labels are reported as extracted; check one against the live page before a scene depends on its exact wording.
- Official screenshots could not be viewed. For four of them, region edges were measured from the pixels. Those sizes are marked "approx. (measured)". Colours, corner radii, type sizes and spacing were not studied.
- Nothing was observed in a running, signed-in product. Animation claims come from text only.
- The changelog extraction covered the App (2.x and 1.x), the IDE, and the CLI back to about 1.1.14; older CLI entries were only skimmed.
- "Inference" marks our own reading.

## Findings

### 1. The product changed shape in 2026

The 2025 picture, one editor with an "Agent Manager" window, is out of date.

- 2025-11-18: launch as one application with an editor and an Agent Manager view, Chrome integration and artifacts ([1.11.2][log]).
- 2026-05-19: Antigravity 2.0 became a separate desktop app without an editor. The IDE stayed as its own product, and Google said it planned to remove the Agent Manager from it ([announcement][v2]). The docs now say the App evolved from the Agent Manager ([overview][ov]).
- 2026-11-09: the App gained a second layout, Knowledge Work, for non-developers (2.30.0, [changelog][log]).
- 2026-12-21: native Android and iOS apps were announced ([blog][mob]).
- Newest App release seen: 2.43.0, 2026-12-22 ([changelog][log]).

Whether the current IDE still opens an Agent Manager is unconfirmed: the [IDE product page][idep] still mentions one, the [IDE panel page][idepanel] does not.

### 2. Surfaces

| Surface | What it is | Regions |
|---|---|---|
| App (desktop) | the main surface: run, watch and review several agents ([overview][ov]) | left sidebar, conversation, message box, floating Overview panel, tabbed side panel |
| Web (antigravity.google.com) | cloud runs in a browser ([remote agents][remote]) | close to the App; an instance switcher sits under Settings in the sidebar |
| Mobile (Android, iOS, iPadOS) | start, watch and approve runs ([workflows][mwork]) | dashboard, conversation, bottom sheets; two panes on wide devices |
| CLI (`agy`) | terminal interface ([prompting][cprompt], [Agent View][aview]) | scrollback, prompt box, status line, full-screen viewers |
| Antigravity IDE | standalone editor ([panel][idepanel], [Tab][tab]) | editor plus a docked Agent panel |
| IDE extensions | VS Code, Visual Studio, JetBrains, Android Studio, Zed, Xcode, Eclipse ([list][ext]) | host editor plus an Agent panel; Zed, Android Studio and others connect through the Agent Client Protocol |
| Chrome | driven by the CLI, the IDE and business accounts through remote debugging ([browser][br]) | the user's own browser window |
| SDK (Python) | no screen ([overview][ov]) | draw only as code |

**App, in detail** ([side panel][side], [settings][set])

- The conversation is one centred column. In the official Overview screenshot, with the sidebar closed, it takes about half the window, and the user's message is a bubble against the right edge of that column: approx. (measured).
- The **Overview panel** is a card floating at the top right: approx. 20% of the width and 30% of the height in that shot (measured). Top rows: Review (with added and deleted totals), Files, Terminal, Plugins. Below: Subagents, Background Tasks, Goals, Documents, Artifacts, Links, Pull Requests, Modified Files, Uploads. Empty sections are hidden, and each shows at most four items.
- The **side panel** holds tabs: artifacts, files, diffs, terminals, subagent conversations, web pages. Splits seen: 50/50 with the sidebar closed; about 16% sidebar, 42% conversation, 42% panel with it open: approx. (measured).
- **Maximize Pane** slides the panel over the conversation and leaves a floating composer pill with live status (2.36.0, 2026-11-27).
- **Split view** puts conversations side by side or one above the other.
- **Settings** is a page with its own navigation (Preferences, Agent, System; sectioned in 2.42.0, 2026-12-17). Navigation is approx. 22% of the width (measured).

**Change with width**

- App: the Overview panel hides when there is no room and then opens as an overlay; in narrow split panes the toolbar shows only on hover or focus ([side panel][side]). Exact breakpoints are not published.
- Mobile: single column on phones; two panes with a draggable divider from 600dp on Android, and split views on iPad and an unfolded iPhone Duo ([overview][mover]).
- CLI Agent View: list and chat side by side from 110 columns, list at 30% (48 to 60 columns); stacked below that ([Agent View][aview]).

**Two layouts of the same App** ([settings][set]). Software Engineering shows Git, worktrees, terminal, inline diffs and "Worked for" groups. Knowledge Work hides Git, terminal and raw rules, uses a live progress line and plain-language permission summaries, calls Files "Folders", and keeps the Overview panel hidden until there is output. Business accounts always get Software Engineering.

### 3. Components

| Component | Where | Parts | States |
|---|---|---|---|
| Navigation | App, Web | conversations and projects, Automations, Plugins, Settings; sidebar redesigned in 2.39.0 (2026-12-08); command palette with Conversations, Files, Projects, Commands ([search][search]) | open, closed; folders folded |
| Conversation list | App | grouped by project; right-click or ⋮ for Fork and Split ([fork][fork]) | unread, archived, automation ([search][search]) |
| | Mobile | grouped by Pinned, Unread, Running, Idle or by project; a "Needs you" filter with a badge ([workflows][mwork]) | connected, reconnecting, offline |
| | CLI Agent View | Pinned, Needs you, Working, Unread, Recent, Older; a digest of the selected run ([Agent View][aview]) | ◆ waiting, ● working or unread, ○ open elsewhere |
| Composer | all | text, + for context, `@` mentions, `/` commands, model selector, permissions picker, dictation, send or stop ([mentions][at], [permissions][perm]) | empty, typing, running, queued |
| Runtime choice | App | This Computer, Remote, SSH Host; project; local folder or new worktree ([remote agents][remote], [projects][proj]) | menu open |
| Chips | composer | file, line range (`file.js #L13-17`), conversation, quote, terminal; a "2 Comments" chip that previews on hover ([mentions][at], [plan][iplan]) | staged, sent |
| Model picker | all | Gemini 4 family (Neon, Carbon, Helium, Hydrogen), Claude 5.5 models, Orchestrator (planner plus executor); level Low to Extra ([models][models]) | unavailable models greyed out; a change mid-run applies after the turn |
| Messages | all | user bubble, agent answer, toolbar with Copy, feedback and Fork ([fork][fork]) | running, complete |
| Work steps | App | file edits, commands and reads grouped in one collapsible row (2.21.1, 2026-10-07); a "Worked for" summary with a duration ([workflows][dyn], [side question][btw]) | running, collapsed, expanded; a setting picks summaries or verbose |
| Thinking | App, CLI | a "Thinking…" status in the browser pill ([browser][br]); collapsed thought blocks and a `/thinking` live stream in the CLI (1.4.5, 1.5.14, [changelog][log]) | App rendering unconfirmed |
| Tool calls | App, CLI | one line per step; expands to arguments, result, thumbnail ([screenshots][shots]) | CLI side questions use ✓ ⋯ ✗ ([side question][btw]) |
| Citations | – | no source-citation component found in the pages read; walkthroughs link files and line ranges ([walkthrough][walk]) | – |
| Code blocks | all | highlighted; Markdown blocks can show rendered or raw (2.27.0, [changelog][log]) | – |
| Diffs | App | scope menu (Uncommitted, Branch, Agent Edits), file list with M A U D R, split or stacked, folded lines, stage and discard, Commit dialog ([review][rev]) | for one turn, committing, nothing to push |
| | IDE | inline diff with Accept and Reject over each change, and a bar above the prompt with Reject all and Accept all ([editor review][iderev]) | pending, accepted, rejected |
| | CLI | full-screen All Changes, Per Turn, Commit Tree ([diff][cdiff]) | unsent comments |
| Terminal | App, IDE | a tab per terminal, side-by-side splits (2.11.0); selected output becomes a chip ([mentions][at]) | not documented in the pages read |
| Plan | App, IDE, Mobile | card in the conversation with a blue Proceed button and shortcut; document opens beside it ([plan][iplan]) | awaiting review, commented, "Proceeded", revised |
| Task list | Mobile, CLI | checklist above the composer, "4/5 steps" ([workflows][mwork]); CLI 1.5.16 | per-step progress |
| Walkthrough | App, IDE | card without Proceed; summary, changes, tests, results, embedded screenshots or recordings ([walkthrough][walk]) | written once, updated by follow-ups |
| Permission prompt | App | docked above the message box so typing can go on (2.26.0); choices such as allow once, for this conversation, always, no ([workflows][dyn], [permissions][perm]) | waiting, answered; target can be widened |
| | Mobile | card or notification: Allow once, for this conversation, always, Deny, Deny with instructions ([permissions][perm]) | redacted on a locked screen |
| | CLI | numbered choices, reason line, full-screen diff on `f` ([modes][modes]) | pending |
| Question card | App | choices, "Other" free text, Skip and Submit ([automation][auto]) | waiting |
| Permission presets | App | Request Review, Auto, Turbo ([permissions][perm]) | from settings, or this conversation only |
| Artifacts | App | cards in the conversation, tabs in the panel: plans, diffs, diagrams, images, recordings, PDFs, HTML ([artifacts][art]) | refreshed, commented |
| Generated widget | App | inline in the answer up to 500 px high, or full height in the panel ([generative UI][gen]) | interactive |
| Comments | App, IDE | select text, a line or an image region, then Comment or Quote; box with Cancel and Add Comment ([plan][iplan], [screenshots][shots]) | pending until the next message |
| Built-in browser | App, personal accounts | toolbar, address box, page ([browser][br]) | agent driving: cursor icon on the tab, animated cursor on the page, status pill, red Stop; then "you took over" |
| Recordings | App, CLI, IDE | video as an artifact; MP4 in the CLI (1.5.9), WebM in the IDE ([recordings][rec]) | not made for every session |
| Subagents | App, Mobile, CLI | live card with Stop; own conversation in a tab ([subagents][sub]) | running, idle, killed; needs approval |
| Workflow | App, CLI | one step with phase and count (`Review · 3/4 agents`), script, logs, agent cards ([workflows][dyn]) | running, needs approval, finished |
| Swarm | App, CLI | Board feed, Members, Graph with replay ([swarm][swarm]) | live, working, waiting, killed |
| Goals, automations | App | goal indicator above the composer ([goal][goal]); automation list with Run Now ([automation][auto]) | active, completed, cancelled; paused |
| Voice | App, CLI | call bar with time, mute, speed, End; floating dock; transcript card ([voice][voice]) | connecting, listening, speaking, muted, disconnected |
| Files, media | App | file tree, PDF and notebook viewers, full-screen image and video (2.23.0 to 2.29.0, [changelog][log]) | preview tabs have italic names |
| Errors and limits | App | "Model unavailable, retrying" with a countdown; run ended by error with an ID ([troubleshooting][trouble]); quota cards, credit overage switch ([plans][plans]) | exact limit message unconfirmed |
| Context and quota | App, CLI | optional ring beside send, warning colour from 80%, popover with a breakdown ([settings][set]); `ctx 42%` in the CLI ([status line][sline]) | off by default |
| Projects, rules | all | project = folders + settings; rules, skills, plugins, Marketplace ([projects][proj], [marketplace][market]) | installed, setup or sign-in required |
| Memory | – | knowledge items existed at launch (1.11.2); a current memory screen is unconfirmed | – |
| Sharing | – | artifacts export as PDF or HTML ([artifacts][art], [generative UI][gen]); a public link to a conversation was not found | – |

### 4. Motion and states over time

What the sources state:

1. **A run**: prompt, live steps, then steps collapse into a "Worked for" summary above the answer ([side question][btw], [IDE panel][idepanel]). A changed-files card such as "3 files changed +38 -0" with Review follows ([plan][iplan]).
2. **A planned run**: plan card, pause, comments collected as a chip, Proceed, a "Proceeded" line, work, walkthrough card ([plan][iplan], [walkthrough][walk]). A plan asked for with `/plan` always stops for approval, whatever the policy ([artifact review][arev]).
3. **While it runs**: new messages queue, or are sent now (2.3.0, 2026-07-13). Prompts dock above the message box.
4. **Many agents**: counts and phases change in place; finished items leave the Overview panel for "See all" ([side panel][side]).
5. **Browser control**: the drawn cursor glides between targets and changes for scrolling and typing; the pill text changes with each step ([browser][br]).
6. **CLI**: a working row blinks between ● and ○ ([Agent View][aview]); streaming tables stay in the live area until complete (1.4.12); animation speed can be fast, medium, slow or off ([settings][set]).

Not documented: how answer text streams (per word or block), easing and duration of panels, and reduced-motion behaviour in the App. The kit must choose its own timing and not present it as measured.

### 5. Distinctive, and shared

**Distinctive**

- Review by document: plan before, walkthrough after, with comments on text, lines and image regions that travel together with the next message.
- An Overview panel that indexes everything a conversation has produced.
- The agent's own cursor and status pill inside a built-in browser, with take-over.
- One app with two layouts, for engineering and for knowledge work.
- A swarm board: agents posting to a shared feed, with a replayable graph.
- One idea, "Needs you", from phone to terminal.

**Shared with the other services (inference; to be checked against their documents): the common kit**

- Sidebar with grouped conversations and status marks; command palette.
- Composer with chips, slash and mention menus, model and permission pickers, send, stop and queue.
- User and agent messages, streamed text, collapsible work steps, tool rows with a status.
- Code block, diff (unified, split, inline), terminal, file tree, tab strip, resizable panes.
- Plan and checklist, approval prompt, question card, artifact card with a side preview.
- Subagent card, background task row, usage meter, error and retry notice, settings page.
- Phone frame with bottom sheet and notification; terminal frame with prompt box and status line.

**Where Gemini meets it**: Gemini 4 models, Google AI plans and quota ([plans][plans]), and Gemini Live for voice ([voice][voice]). The Gemini app's own screens belong to the Gemini document. Google's [migration guide][gcli] moves Gemini CLI users to the Antigravity CLI but does not say Gemini CLI is retired; a search summary of a third-party page says it stopped serving individual users in June 2026, which is unconfirmed here.

### 6. Scenes worth staging

The kit today has one screen (`app`: sidebar, greeting, composer, one dialog) and the actions `move`, `highlight`, `click`, `open`, `zoom`, `type`.

| # | Scene | Surface | Missing components | Missing actions |
|---|---|---|---|---|
| 1 | Plan, comment, proceed | App | messages, plan card, side panel, document, comment box, chip | stream, select text, add or remove, open pane |
| 2 | The run collapses to "Worked for" and a changes card | App | step rows, timer, changes card | set status, collapse, count |
| 3 | Review a diff, comment on a line, commit | App | file list, split diff, fold rows, commit dialog | scroll, switch tab, expand |
| 4 | The agent tests a page in the browser, then you take over | App | browser frame, page mock, agent cursor, status pill, Stop | a second cursor, change text |
| 5 | A permission prompt while you keep typing | App | docked prompt, options, preset picker | choose, type during a wait |
| 6 | One plan, several agents | App | workflow step, agent cards, Overview panel | parallel progress, count |
| 7 | Approve from the phone | Mobile + App | phone frame, notification, card, two devices in one canvas | notify, tap, state shared by two screens |
| 8 | Accept and reject inline changes | IDE | editor, gutter, inline diff, docked panel | accept, reject, scroll |
| 9 | The same task in the terminal | CLI | terminal frame, prompt box, numbered choice, status line | key press, append lines, replace a line |
| 10 | Knowledge Work: a brief from messy files | App | folders, document preview, progress line, question card | attach, choose, stream |

Scenes 1, 2 and 4 show best what is particular to Antigravity. Scenes 3, 5, 8 and 9 reuse almost entirely shared parts.

**What this asks of the kit (inference)**

- Three regions do not fit legibly in 480×360. Desktop scenes need a larger logical canvas, and each region must also stand alone as a crop (conversation only, panel only, prompt only).
- Regions should be composed from data (which panes, what split, which tab), not one fixed screen file per product.
- Status is data over time: one `set` style action on a named part would cover running, done, waiting and counts, and keeps a frame a function of its number.
- Several things move at once, so actions need overlap across parts, and cursors need identities (person, agent).
- A step's still must show the wait itself (plan card, permission prompt), because that is the teaching moment.
- Labels move quickly: "Scheduled Tasks" became "Automations" on 2026-10-07 and "Default" merged into "Request Review" on 2026-12-08. Keep labels in scene data and record the date and version a scene depicts.

### 7. Gaps

- Whether the Agent Manager is still in the current IDE.
- How the App shows thinking, and how text streams.
- Durations, easing and reduced motion in the App.
- Window widths at which App panels collapse; default pane widths.
- Exact text of limit messages; a memory screen; public sharing of conversations.
- Home, the 2.39.0 sidebar, and mobile screens were read as text only: their proportions need a look at the official images before drawing.
- The themes page names CLI 1.6.1, while the newest CLI entry extracted from the changelog was 1.5.30 (2026-12-12). The current CLI version is unconfirmed.
- Availability differs by plan, region and account; for example the mobile apps are not offered in the EEA, the UK or Switzerland ([blog][mob]).

[log]: https://antigravity.google/changelog
[docs]: https://antigravity.google/docs/
[v2]: https://antigravity.google/blog/introducing-google-antigravity-2-0
[mob]: https://antigravity.google/blog/antigravity-mobile/
[ov]: https://antigravity.google/docs/overview/
[idep]: https://antigravity.google/product/antigravity-ide/
[idepanel]: https://antigravity.google/docs/ide/agent-side-panel/
[iderev]: https://antigravity.google/docs/ide/review-changes-editor/
[tab]: https://antigravity.google/docs/ide/tab/
[ext]: https://antigravity.google/docs/ide/extensions/
[rec]: https://antigravity.google/docs/ide/browser-recordings/
[remote]: https://antigravity.google/docs/remote-agents/
[mwork]: https://antigravity.google/docs/mobile/workflows/
[mover]: https://antigravity.google/docs/mobile/overview/
[cprompt]: https://antigravity.google/docs/cli/prompting/
[aview]: https://antigravity.google/docs/cli/agent-view/
[cdiff]: https://antigravity.google/docs/cli/commands/diff/
[modes]: https://antigravity.google/docs/cli/modes/
[sline]: https://antigravity.google/docs/cli/statusline/
[gcli]: https://antigravity.google/docs/cli/gcli-migration/
[side]: https://antigravity.google/docs/side-panel/
[set]: https://antigravity.google/docs/settings/
[search]: https://antigravity.google/docs/search/
[fork]: https://antigravity.google/docs/fork/
[at]: https://antigravity.google/docs/at-mentions/
[proj]: https://antigravity.google/docs/projects/
[perm]: https://antigravity.google/docs/permissions/
[models]: https://antigravity.google/docs/models/
[plans]: https://antigravity.google/docs/plans/
[iplan]: https://antigravity.google/docs/implementation-plan/
[walk]: https://antigravity.google/docs/walkthrough/
[art]: https://antigravity.google/docs/artifacts/
[arev]: https://antigravity.google/docs/artifact-review/
[shots]: https://antigravity.google/docs/screenshots/
[rev]: https://antigravity.google/docs/review-changes/
[br]: https://antigravity.google/docs/browser/
[sub]: https://antigravity.google/docs/subagents/
[dyn]: https://antigravity.google/docs/dynamic-workflows/
[swarm]: https://antigravity.google/docs/swarm/
[goal]: https://antigravity.google/docs/commands/goal/
[auto]: https://antigravity.google/docs/commands/automation/
[gen]: https://antigravity.google/docs/commands/generative-ui/
[btw]: https://antigravity.google/docs/commands/btw/
[voice]: https://antigravity.google/docs/voice-mode/
[market]: https://antigravity.google/docs/marketplace/
[trouble]: https://antigravity.google/docs/troubleshooting/
