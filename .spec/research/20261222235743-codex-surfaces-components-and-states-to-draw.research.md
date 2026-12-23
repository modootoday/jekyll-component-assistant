---
id: research:jca/20261222235743
title: "Codex: surfaces, components and states to draw"
status: active
created: 2026-12-22T23:57:43Z
updated: 2026-12-22T23:57:43Z
---

# Codex: surfaces, components and states to draw

## Question

Which Codex screens exist in December 2026, what parts and states do they have, and what must the kit add to stage them? ChatGPT itself has its own document. The terminal interface (TUI) gets the same depth here as the graphical surfaces, because the kit has no terminal screen.

## Method

Read on 2026-12-23. Each claim links to its source.

- **Documentation**: the official docs, which moved from `developers.openai.com/codex` to `learn.chatgpt.com/docs`, with the [changelog](https://learn.chatgpt.com/docs/changelog) and [What's new](https://learn.chatgpt.com/docs/whats-new).
- **Observed**: the interface illustrations on the official docs pages, which are drawn mock-ups and not captures of a running app. Statements marked *(seen)* come from them. They carry model names of different dates.
- **TUI source**: the public repository [openai/codex](https://github.com/openai/codex) at commit [`7012841`](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui), mainly its rendered-screen test snapshots and its [style guide](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/styles.md). This is newer than the last stable release read, [CLI 0.179.0 of 2026-12-17](https://learn.chatgpt.com/docs/changelog), so small details may not have shipped. Snapshots use test data and some use older model names.
- **Not reached**: no signed-in product, no running CLI, no video. Two third-party articles on the app merger refused the request. The changelog was read back to early December 2026 in detail, and by search for earlier months.

Example text in this document is our own. "Approx." marks sizes estimated by eye.

## Findings

### 1. Surfaces

| Surface | State in December 2026 | Regions |
| --- | --- | --- |
| Desktop app | Codex is a view inside the **ChatGPT desktop app** (macOS, Windows, [Linux](https://learn.chatgpt.com/docs/linux/linux-app)), [chosen from the app menu](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app), with its own history | icon rail, sidebar, chat, tabbed work pane, bottom panel |
| CLI / TUI | Active; the fastest-changing surface | transcript, status row, composer, footer; optional side pane; full-screen Agent command center |
| IDE extension | Active in [VS Code, Cursor and Windsurf](https://learn.chatgpt.com/docs/codex/ide); Xcode and JetBrains ship their own integrations | one side panel in the editor |
| Cloud | Active; [started from web, desktop or mobile](https://learn.chatgpt.com/docs/cloud) with **Work in > Cloud** | chat with an environment picker; a side panel with **Desktop** |
| Mobile | [**Codex** in the ChatGPT mobile app](https://learn.chatgpt.com/docs/mobile); some versions still say **Remote** | task list, chat, approval, changes, new task |
| Code review | A [Code Review plugin](https://learn.chatgpt.com/docs/code-review) in the desktop app and web, `/review` locally, and [comments on GitHub](https://learn.chatgpt.com/docs/third-party/github) | pull request list, Summary, Changes, chat |
| Non-interactive | [`codex exec`](https://learn.chatgpt.com/docs/developer-commands?surface=cli), plus an SDK and a GitHub Action | plain or JSON output, no interface |

**Renamed, merged or retired**

- The standalone Codex app (announced as its own app, [extended in April 2026](https://openai.com/index/codex-for-almost-everything/)) [became the ChatGPT desktop app from 2026-07-09](https://openai.com/index/chatgpt-for-your-most-ambitious-work/). The older ChatGPT app is now ChatGPT Classic, [planned for retirement on 2027-01-30](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app). A scene should not show a separate "Codex app" as current.
- On 2026-12-14 the Chat and Work tabs were joined, while [Codex stays a separate experience](https://openai.com/index/chatgpt-for-your-most-ambitious-work/).
- **Codex Cloud (Legacy)** remains for code review, Linear and GitHub, and [is due to be deprecated](https://learn.chatgpt.com/docs/environments/cloud-environments).
- The CLI commands `codex cloud` and `codex apply` were [removed in 0.175.0](https://learn.chatgpt.com/docs/changelog); `codex --cloud` and `codex exec --cloud` take their place.

**Desktop layout.** *(seen, [app page](https://learn.chatgpt.com/docs/app))* From left to right: a narrow icon rail; a sidebar with a title, search, New chat, Projects and Recents with ages at the right; the chat with its title in the top bar and the composer at the bottom; and a work pane whose tabs hold a document, with add, expand and split controls. In that illustration the columns take approx. 5%, 23%, 36% and 36% of the window. The illustration shows the ChatGPT view, not the Codex view.

- The work pane [cycles through full view, split view and hidden tabs](https://learn.chatgpt.com/docs/reference/commands). The sidebar, the file tree, the bottom panel and the terminal each toggle on their own.
- Tabs can hold a [review, a terminal](https://learn.chatgpt.com/docs/reference/commands), a [browser](https://learn.chatgpt.com/docs/browser), or a [file preview](https://learn.chatgpt.com/docs/artifacts-viewer).
- The terminal illustration *(seen, [terminal page](https://learn.chatgpt.com/docs/integrated-terminal))* puts the drawer below the composer, across the full width of the chat, with its own title row and close button.

**IDE layout.** *(seen, [IDE page](https://learn.chatgpt.com/docs/codex/ide))* The panel is on the right, at approx. 40% of the window. It has a back arrow, the chat title, and four small header buttons; then the chat; then a composer. The editor around it (file tree, tabs, code, status bar) is part of the picture and belongs to the editor.

**Mobile layout.** *(seen, [mobile page](https://learn.chatgpt.com/docs/mobile))* A header with a menu button, a centred "Codex" title with a chevron, and search. Below it is a row of host chips (All, Cloud, and named computers with a green dot when online), then Pinned and Today lists, and a rounded composer fixed at the bottom. A row ends in a pin, a branch mark, a spinner while running, or a blue dot when unread.

**Width.** The docs give no breakpoints for the graphical surfaces. The three layouts above are three compositions, not one that reflows (inference). The TUI does have documented width behaviour, in section 2.

### 2. The terminal interface

**Regions, top to bottom** ([snapshots](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/snapshots))

1. **Session header**: a prompt mark, the product name with its version, and the folder. Current source draws it without a box. The [docs illustration](https://learn.chatgpt.com/docs/codex/cli) still shows an older boxed card with model and folder rows.
2. **Transcript**: a list of cells separated by one blank row.
3. **Status row**: only while a turn runs.
4. **Waiting messages**: only when there are any.
5. **Composer**: one row that starts with a chevron and grows with the text. A known terminal background gets a slightly different fill; there is [no box unless the background is unknown](https://learn.chatgpt.com/docs/changelog).
6. **Footer**: up to two quiet rows, with settings on the first and a hint at the left and the mode at the right of the second.

The whole screen hangs on a [two-column left gutter](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/ui_consts.rs): the mark sits in column 1 and text starts in column 3. Results hang from a corner sign, and continuation rows align with the text.

Our own example of the grammar:

```text
› Fix the date test

• I will read the test and the helper first.

• Explored
  └ Read date.js, date.test.js

• Edited date.js (+1 -1)
    4 -  return d.getDay()
    4 +  return d.getDate()

• Ran npm test
  └ 12 passed

• Working (18s • esc to interrupt)

› Ask Codex to do anything

  GPT-6.3-Astra medium · ~/work/dates
  ? for shortcuts                          Plan mode (⇧tab to cycle)
```

**Two modes.** `/tui` picks [scrollback or full screen](https://learn.chatgpt.com/docs/developer-commands?surface=cli) for the next launch. In scrollback mode, finished cells [become ordinary terminal history](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/insert_history.rs) and only the bottom part is redrawn. Full screen keeps its own scrolling transcript, and can [fold finished activity under each prompt](https://learn.chatgpt.com/docs/developer-settings). For a still they differ little; for playback, scrollback mode pushes content up and never edits it afterwards (inference).

**Cells and states** ([snapshots](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/snapshots), [history cells](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/history_cell/snapshots), [chat snapshots](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/chatwidget/snapshots))

| Cell | Running | Finished | Failed or stopped |
| --- | --- | --- | --- |
| User prompt | – | chevron, text on a filled band across the width | – |
| Answer | lines arrive behind one bullet | Markdown with headings, lists, tables and code | "interrupted" notice with a square mark |
| Reading files | Exploring | Explored, with List, Search and Read rows; file names join on one row | – |
| Command | Running + command | Ran + command, then a short output preview and a "+N lines" row | same layout; full transcript shows a cross, exit code and time |
| Background command | Started / Waited / Interacted | same, with the command | `/stop` ends them |
| Edit | – | Edited + file + counts, then the diff; several files nest under one heading | failure details |
| Tool (MCP) | Calling | Called + name and arguments, then the result | "Error:" row |
| Web search | searching | Searched the web for … | – |
| Computer use | live row | Used computer + number of actions, collapsed to a tree | failed count and reason |
| Plan update | – | Updated Plan, check mark for done, empty square for open; compact form shows "1/4 complete" | – |
| Proposed plan | streaming | Proposed Plan, Markdown on a tinted block | – |
| Subagent | Spawned, Waiting for | Finished waiting, with one result row per agent | Error row per agent |
| Automatic review | status row | an approved command adds nothing to history | warning with risk level, then "Request denied" |
| Context | compacting | Context compacted + time | – |
| End of turn | – | "Worked for" + duration and clock time | usage limit, budget or rate-limit notice |

Command output is cut by [rows after wrapping, not by source lines](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/exec_cell/render.rs): at most five for a tool call and fifty for a command the user typed. The kit needs the same rule, or a long line will flood a narrow frame.

**Diff.** Right-aligned line number, then plus, minus or space, then code. Colour comes from [a muted row fill, adapted to a light or dark terminal](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/diff_render.rs), plus syntax colours. In 16-colour terminals only the text is coloured. The signs carry the meaning without colour, which suits print.

**Panels that replace the composer.** Approvals, pickers and questions all share [one list pattern](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/bottom_pane/snapshots): a bold title, an optional reason, numbered choices with a chevron and highlight on the current one, an optional description column, and a hint row.

*Command approval*: the command after a dollar sign, then yes once, yes for commands with the same start, or no with other instructions. Single-letter shortcuts are in brackets. *Edit approval*: the diff stays visible above, with the target files listed. *Network approval*: just this once, for this conversation, always for this host, or no. *Permission presets*: Ask for approval, Approve for me where available, Full Access. Full Access opens a second confirmation. *Plan end*: implement, clear context and implement, or stay in Plan mode. *Model*: a list of models, then a list of reasoning levels. *First run*: [sign-in choices, then a question about trusting the folder](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/onboarding/snapshots).

**Composer states**: placeholder; draft; large paste shown as a short token with its character count; image tokens; `/` command list; `@` mention list with filter tabs; `$` skills; `!` for a shell command; history search; Vim mode; a second press asked for before quitting ([snapshots](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/bottom_pane/snapshots), [shortcuts](https://learn.chatgpt.com/docs/developer-commands?surface=cli)).

**Footer items** are chosen with `/statusline`: [model, reasoning, context, limits, branch, tokens, folder and more](https://learn.chatgpt.com/docs/developer-commands?surface=cli). The right side shows Plan mode, a goal with its progress, or Persistent mode with its time or "Sleeping" ([snapshots](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/chatwidget/snapshots)).

**Status card.** `/status` prints aligned label and value rows, then [limit bars drawn from filled and empty blocks](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/status/snapshots) with percent left and reset time.

**Agent command center.** `/agents` opens a full screen with [counted filters (All, Needs you, Working, Ready, Inactive), a task list grouped by project, a detail column and a key hint row](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/snapshots). A narrow terminal loses the detail column and clips the filters behind an arrow. Since 0.174.0 it [lists local and Cloud tasks and can sit beside the chat](https://learn.chatgpt.com/docs/changelog).

**Side pane.** Side chats, files and diffs open [as tabs to the right of a vertical rule](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/snapshots). Each side then has its own transcript, composer and footer. A pane can be zoomed to the full width.

**Width.** Text wraps inside the gutter. Tables [turn into stacked records](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/snapshots) when columns become too narrow; option descriptions wrap in their own column; footer items drop in order; long names are cut with an ellipsis. Users can [cap the conversation width](https://learn.chatgpt.com/docs/cli-customization), for example at 80 columns. Snapshots at 80×24 and 120×40 give two sensible frame sizes for the kit.

**Colour roles.** The [style guide](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/styles.md) uses the terminal's own foreground for most text, bold for headings, a muted tone for secondary text, one accent for active controls, green for success and additions, red for errors and deletions, and magenta for Codex itself. This is a small role set that the kit can fill with its own colours.

### 3. Components

| Component | Where | Parts | States |
| --- | --- | --- | --- |
| Navigation | desktop, mobile | rail or header menu, sidebar, [command menu](https://learn.chatgpt.com/docs/reference/commands) | shown, hidden |
| Conversation list | desktop, mobile, TUI | [title, age, pin, project groups](https://learn.chatgpt.com/docs/projects); TUI resume list adds folder and branch | running, unread, needs input, pinned, archived |
| [Activity view](https://learn.chatgpt.com/docs/notifications) | desktop | bell, list of chats; an optional [floating pet](https://learn.chatgpt.com/docs/pets) shows the same states | unread, running, waiting |
| Composer | all | add button, permission control, model and effort, microphone, send; [context row above with project, place and Worktree](https://learn.chatgpt.com/docs/environments/modes) *(seen)* | empty, draft, running, waiting messages, dictating |
| Place picker | desktop, web, mobile | [This computer or Cloud; environment; branch](https://learn.chatgpt.com/docs/environments/modes); dialogs to [Create branch, Hand off](https://learn.chatgpt.com/docs/environments/git-worktrees) *(seen)* | selected, unavailable |
| Model picker | all | [effort slider, Advanced list, speed bolt](https://learn.chatgpt.com/docs/models); Persistent button beside the slider | default, Fast, Ultrafast, Ultra, [Persistent](https://learn.chatgpt.com/docs/long-running-work) |
| Attachments | all | [files, images, IDE selection, appshots](https://learn.chatgpt.com/docs/prompting), `@` and `$` mentions | attached, uploading, failed |
| Messages | all | user bubble at the right (desktop, IDE) or filled band (TUI); answer without a bubble, with highlighted code blocks | streaming, done, stopped |
| Reasoning | all | "Thought" + time *(seen, [app](https://learn.chatgpt.com/docs/app))*; TUI shows [a summary as the status heading](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/chatwidget/snapshots) | live, collapsed, hidden by setting |
| Tool activity | all | one quiet line per action: Explored, Read, Edited + counts *(seen, [app](https://learn.chatgpt.com/docs/app))* | running, done, failed, grouped |
| Turn summary | IDE, TUI | "Worked for" + time, with a chevron to open the work *(seen, [IDE](https://learn.chatgpt.com/docs/codex/ide))* | closed, open |
| Citations | all | web search activity [stays visible](https://learn.chatgpt.com/docs/codex/cli); TUI has [highlighted citation ranges](https://learn.chatgpt.com/docs/changelog) | form in the desktop app unconfirmed |
| Change card | IDE | [file count, plus and minus counts, Undo, Review](https://learn.chatgpt.com/docs/codex/ide) *(seen)* | applied, undone |
| Review pane | desktop | [scope (Unstaged, Staged, Commit, Branch, Last turn), files, hunks, stage, revert, inline comment](https://learn.chatgpt.com/docs/code-review) | collapsed, viewed, commented, staged |
| Review finding | desktop, GitHub | *(seen)* card between diff rows: priority badge, title, explanation, Dismiss | open, dismissed |
| Pull request | desktop, web | [Summary, Changes, Checks, Threads, Submit review](https://learn.chatgpt.com/docs/code-review) | checks failing, approved, changes requested |
| Terminal | desktop | [tab or drawer per chat](https://learn.chatgpt.com/docs/integrated-terminal); Codex can read its output | idle, running, closed |
| Plan and goal | desktop, TUI, IDE | plan list; [goal row above the composer with pause, edit, clear](https://learn.chatgpt.com/docs/reference/slash-commands) | active, paused, done, over budget |
| Subagents | all | [desktop: threads to open](https://learn.chatgpt.com/docs/agent-configuration/subagents); IDE: panel above the composer; TUI: cells and picker | running, done, failed, stopped |
| Approval | desktop, mobile, TUI, IDE | question, command, choices; mobile *(seen)* has [Approve, Always approve, Tell Codex what to do, Deny](https://learn.chatgpt.com/docs/mobile) | asking, allowed, denied, [auto-review approved or denied](https://learn.chatgpt.com/docs/sandboxing/auto-review) |
| Permission mode | desktop, IDE, TUI | *(seen)* [Ask for approval, Approve for me, Full access, Custom](https://learn.chatgpt.com/docs/permission-modes); Full access is in a warning colour | selected, disabled by admin |
| Browser and preview | desktop, cloud | [address bar, page, Annotate, comment pins, style controls](https://learn.chatgpt.com/docs/browser) | browsing, commenting, Codex in control, taken over |
| Files, artifacts | desktop | [documents, slides, sheets, PDF, HTML beside the chat; no separate "canvas" found](https://learn.chatgpt.com/docs/artifacts-viewer) | preview, source, annotated |
| Images, video | all; video on desktop | input images; generated image [named with its path in the TUI](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/chatwidget/snapshots); demo recording with the [Capture plugin](https://learn.chatgpt.com/docs/code-review) | generating, failed, draft |
| Voice | desktop, mobile, TUI | [dictation](https://learn.chatgpt.com/docs/prompting); [`/voice`](https://learn.chatgpt.com/docs/developer-commands?surface=cli) where available | listening, off |
| Errors and limits | all | one-line notice, or a banner with choices in place of a dialog ([TUI](https://github.com/openai/codex/tree/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/bottom_pane/snapshots)) | limit reached, reset available, retry |
| Settings, memory | desktop, IDE, TUI | [settings pages](https://learn.chatgpt.com/docs/reference/settings); `/config` and pickers; memory [on or off per chat](https://learn.chatgpt.com/docs/reference/slash-commands) | – |
| Projects | desktop | [ChatGPT projects and local folders in one view](https://learn.chatgpt.com/docs/projects); the CLI uses its folder | pinned |
| Sharing | desktop, TUI | [copy a deep link](https://learn.chatgpt.com/docs/reference/commands); [export as Markdown](https://learn.chatgpt.com/docs/developer-commands?surface=cli) | a public share page for Codex chats is unconfirmed |

### 4. Motion and states over time

- **Streaming in the TUI** is by line, not by letter. [One finished line is released per tick; when lines pile up, all waiting lines appear at once](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/streaming/chunking.rs). A scene can state this as "line n appears at frame f".
- **Working** has a soft light band that [crosses the heading in about two seconds](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/shimmer.rs). Beside it a clock counts up. With animations off, a [fixed bullet](https://github.com/openai/codex/blob/701284193c0e59dc5006adec215f11ea48d5fa13/codex-rs/tui/src/motion.rs) replaces moving marks, which is a ready model for reduced motion and print.
- **Cells change tense**: Exploring becomes Explored, Running becomes Ran, in the same place. Consecutive reads join the existing cell instead of adding rows.
- **Thinking**: the TUI shows the current reasoning heading in the status row. The desktop illustration leaves one "Thought 7s" line. How the desktop line opens and closes is unconfirmed.
- **After the turn**, the work folds to "Worked for …" in the IDE *(seen)*; the TUI writes a closing row with the duration.
- **Messages during a run** either [steer the current turn or wait](https://learn.chatgpt.com/docs/prompting). The TUI lists them in groups above the composer; the desktop app lets the user edit, reorder, send or delete them.
- **Long runs**: a [Persistent chat shows Resting](https://learn.chatgpt.com/docs/long-running-work) in the desktop app between checks, and Sleeping in the TUI. The command center moves a task between Working, Needs you and Ready.
- **Panels**: the docs describe toggles and layouts, not durations or easing. Timing is ours to choose.

### 5. Distinctive and shared

**Distinctive**

- The same agent in a terminal, an editor, a desktop app, the cloud and a phone, with handover between them: [`/app`](https://learn.chatgpt.com/docs/developer-commands?surface=cli), [Hand off](https://learn.chatgpt.com/docs/environments/git-worktrees), [shared chats with the IDE](https://learn.chatgpt.com/docs/developer-settings).
- A choice of *where* work runs (this computer, worktree, cloud) at the same level as the model.
- **Approve for me**: a second AI answers permission requests, and its denials are visible.
- Review as a place of its own: scopes, staging per hunk, findings inside the diff.
- A text-only visual language that is complete in one colour.

**Shared with the other services** (inference, to be checked against the other research documents; the common kit)

- Sidebar with projects and dated chats; composer with add, model and send; user message at the right; answer without a bubble.
- Quiet activity lines with a verb, an object and a count; collapsed reasoning with a duration.
- Diff rows with line number and sign; change counts; file tabs.
- Permission question with one-time, lasting and refusal choices; permission modes.
- Plan list; background tasks with running, needs input, ready and failed; split pane for a preview.

### 6. Scenes worth staging

"Lacks" lists what the kit does not have today. Its one screen has a sidebar, a composer and a dialog, and its actions are `move`, `highlight`, `click`, `open`, `zoom` and `type`.

| # | Scene | Surface | Lacks: components | Lacks: actions |
| --- | --- | --- | --- | --- |
| 1 | First run: start `codex`, trust the folder, ask about the project | TUI | terminal window, header, composer, choice list, answer cell | show lines, choose, replace panel |
| 2 | Fix a failing test from start to finish | TUI | explored, command, edit and diff cells, status row, closing row | change a cell's state, running clock |
| 3 | What a permission question means: once, always, no | TUI and phone, side by side | approval panel, mobile frame, approval sheet | choose, two screens on one timeline |
| 4 | Plan first, then build | TUI | plan block, plan list, mode in footer | tick an item |
| 5 | Steer or queue while it works | TUI or desktop | waiting-message list | submit, move a message |
| 6 | Three tasks at once | TUI command center | counted filters, list with detail column | change a row's state, switch view |
| 7 | Review a change: read a finding, comment, stage | desktop | review pane, diff, finding card, scope menu | scroll, expand, insert between rows |
| 8 | Choose where to work: this computer, worktree, cloud | desktop | context row, menu with check mark | open a menu, select |
| 9 | Point at a bug on the page and have it fixed | desktop | browser tab, comment pin, split pane | open a pane, place a pin, swap content |
| 10 | Start at the desk, approve on the phone | desktop, mobile | mobile task list, host chips, unread and running marks | cut between screens |

Scenes 1, 2 and 3 cover most of the terminal kit and should come first.

**What this asks of the kit** (inference, input for the ADRs)

- **A terminal screen measured in columns and rows.** 80×24 is the base, 120×40 the wide form, and approx. 40 columns the narrow crop. Everything sits on a character grid, so Korean and other wide characters must take exactly two cells; the source tests this case too. Fonts come from the reader's computer, so the grid must be set by the layout and not trusted to the font.
- **A transcript as data**: a list of typed cells (prompt, answer, explored, command, edit, plan, approval, notice), each with a state. The desktop, IDE and phone screens can draw the same list as activity lines and cards. One scene could then be shown on several surfaces.
- **New actions that fold from the frame number**: append a cell, change its state, reveal *n* lines, count seconds, choose an option, scroll. The clock and the light band must be computed from the frame, never from real time.
- **Cropping by region**: one cell, the diff, the approval panel and the composer are each readable alone. Rows, not pixels, are the natural crop unit in the terminal.
- **Brand**: the welcome screen draws a logo in characters. The kit must leave it out, as it leaves out official icons.

## Gaps

- **Codex on the web and phone**: the [help centre](https://help.openai.com/en/articles/20001276-moving-to-the-new-chatgpt-desktop-app) says Codex cannot be selected there, while the [product docs](https://learn.chatgpt.com/docs/cloud) describe both. The docs look newer, but the web entry point was not seen.
- The exact look of the **Codex view** in the desktop app today: the illustrations show parts, or the ChatGPT view.
- Desktop: breakpoints, minimum widths, panel timing, the open state of the reasoning line, and how citations look.
- The desktop approval prompt: only its keys ([Enter approves, Esc declines](https://learn.chatgpt.com/docs/reference/commands)) and its modes were confirmed.
- The IDE panel in its current version, including its plan and approval states. The changelog pages read had no IDE entries.
- Whether each TUI detail in the source is in stable 0.179.0. The boxed header in the docs and the open header in the source disagree; the source is taken as current.
- Tablet and Android layouts, and the light appearance: every illustration seen was dark.
