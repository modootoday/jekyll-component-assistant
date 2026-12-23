---
id: research:jca/20261222235748
title: "Cursor: surfaces, components and states to draw"
status: active
created: 2026-12-22T23:57:48Z
updated: 2026-12-22T23:57:48Z
---

# Cursor: surfaces, components and states to draw

## Question

Which screens, parts and states must the kit draw to stage teaching and showcase material about Cursor as it is in December 2026, and which of them are common to other AI products?

## Method

- Read on 2026-12-23: the official changelog, news page, product page and documentation. Third-party pages are used only where marked.
- Looked at the animated figures on the [product page](https://grok.com/product/build) and in the docs. They are the maker's illustrations, not captures of the running app. Proportions below come from them and are approximate. **[seen]** marks what was observed there; everything else was read.
- Not reached: the signed-in app, the web agent page, the phone apps, and most changelog videos, which did not load.

## Findings

1. **Cursor was renamed Grok Build on 2026-11-30.** The desktop app, the terminal app and the docs now carry that name, and cursor.com pages show a banner saying so ([news](https://grok.com/news/cursor-is-now-grok-build), [changelog](https://cursor.com/changelog)). Material about "Cursor" is now either historical or needs the new name.
2. **The main screen is an agent manager, not an editor.** The Agents Window arrived with 3.0 on 2026-04-02 ([3.0](https://cursor.com/changelog/3-0)) and its rewrite entered open beta on 2026-11-30 ([news](https://grok.com/news/cursor-is-now-grok-build)). The classic IDE remains beside it.
3. **Inline edit (Cmd/Ctrl+K) is gone.** The docs say sending the selection to the agent replaced it ([Agent](https://docs.grok.com/build/agents-window/help/ai-features/agent)). A forum reply that appears to come from staff dates the retirement to 2026-10-26 ([forum](https://forum.cursor.com/t/cmd-k-has-been-retired-from-terminal/176251)).
4. **A run reads as one-line activity rows,** then a short answer, then a changed-files card. The present tense turns into the past tense when a row finishes **[seen]**.
5. **One composer appears at several widths,** with a strip below it for branch, place of execution and context use **[seen]**.

### Names to use

| Before | Now | Source |
|---|---|---|
| Cursor desktop app, Cursor IDE | Grok Build desktop app: Agents Window plus the IDE | [news](https://grok.com/news/cursor-is-now-grok-build) |
| Cursor CLI (`agent`) | Grok Build Terminal UI (`grok`); automations that call `agent` keep working | [news](https://grok.com/news/cursor-is-now-grok-build) |
| `@Cursor` in chat and issue tools | `@Build` from 2026-12-07 | [changelog](https://cursor.com/changelog/multiplayer-slack) |
| Voice Mode | Dictation; Voice chat is a separate two-way call (2026-11-06) | [voice chat](https://cursor.com/changelog/voice-chat) |

The rename is not complete. Bugbot's GitHub check is still `Cursor Bugbot` ([Bugbot](https://docs.grok.com/build/agents-window/bugbot)), project settings still live in `.cursor/` ([run modes](https://docs.grok.com/build/agents-window/agent/security/run-modes)), and the cloud agent page still gives `@cursor` for GitHub ([cloud agents](https://docs.grok.com/build/agents-window/cloud-agent)).

## Surfaces

| Surface | Regions | Status and notes |
|---|---|---|
| Agents Window (desktop) | sidebar, agent thread, right panel with tabs | Current main surface; local, worktree, cloud and SSH agents ([docs](https://docs.grok.com/build/agents-window/agent/agents-window)) |
| IDE (desktop) | file tree, editor tabs, agent side pane, terminal, status bar | Kept; VS Code extensions and flexible splits ([docs](https://docs.grok.com/build/agents-window/agent/agents-window)); side pane opens with Cmd/Ctrl+I ([Agent](https://docs.grok.com/build/agents-window/agent/overview)) |
| Web agents | sidebar of agents with progress rings, thread, results | cursor.com/agents; installable as a web app on Android ([cloud agents](https://docs.grok.com/build/agents-window/cloud-agent)) |
| iPhone, iPad | inbox, chat, review, voice call, Lock Screen activity | iPhone since 2026-06-29 ([iOS](https://cursor.com/changelog/ios-mobile-app)), iPad since 2026-07-29 ([iPad](https://cursor.com/changelog/ipad)); no editor, terminal or file browser ([mobile](https://docs.grok.com/build/agents-window/cloud-agent/mobile)) |
| Android app | phones, tablets, foldables | First beta 2026-12-16 ([changelog](https://grok.com/product/build/changelog)) |
| Terminal UI | header, scrollback, side or bottom panes, prompt box, key hints | Unified 2.0 release 2026-11-30 ([changelog](https://grok.com/product/build/changelog)) |
| Agent Dashboard (terminal) | full-screen session list, peek panel, dispatch input | Rows grouped by state ([dashboard](https://docs.grok.com/build/features/dashboard)) |
| Origin (web) | repository, pull request with Activity, Commits, Checks, Changes tabs | Git hosting, early beta from 2026-08-17 ([changelog](https://cursor.com/changelog/origin-code-hosting), [pull requests](https://docs.grok.com/build/agents-window/origin/pull-requests)) |
| Slack, Teams, Linear, Jira, GitHub | thread message, status line, completion message | [Slack](https://docs.grok.com/build/agents-window/integrations/slack), [multiplayer](https://cursor.com/changelog/multiplayer-slack) |
| Web dashboard | settings, usage, environments, automations, shared items | [cloud agents](https://docs.grok.com/build/agents-window/cloud-agent), [automations](https://docs.grok.com/build/agents-window/cloud-agent/automations) |

### Agents Window layout **[seen]**

- Sidebar, approx. a fifth of the window. Top: window buttons, panel toggle, search, back and forward. Then New Chat, Automations, Customize. Then Projects (coloured icon, name, age). Then Repositories: folders with agents under them. Bottom: account and settings.
- Agent rows carry a state mark on the left and a cloud mark on the right when the agent runs remotely.
- Thread: a title tab at the top left, more menu and right-panel toggle at the top right. Messages sit in a centred column, approx. three quarters of the thread width, and are anchored to the bottom near the composer.
- With the right panel open, the sidebar gives way and the chat takes approx. 38 to 43% of the window.
- Right-panel tabs can hold files, changes, canvases, PRs, browsers and terminals ([3.4](https://cursor.com/changelog/3-4)).

### How layouts change with width

- Full-screen tab: the right panel fills the working area and the chat becomes a floating prompt bar, since 3.4 on 2026-05-13 ([3.4](https://cursor.com/changelog/3-4)).
- Tiled layout: the view splits into panes, one agent each; a pane can be expanded, and the layout persists, since 3.1 on 2026-04-13 ([3.1](https://cursor.com/changelog/3-1)).
- iPad: the chat sidebar stays pinned and a review opens beside the chat ([iPad](https://cursor.com/changelog/ipad)).
- At a 390 px viewport the maker's figure drops the sidebar and keeps thread, composer and bottom strip. The composer changes from one row to two: text above, controls below **[seen]**. This is the figure's behaviour; the app's own breakpoints are unconfirmed.

## Components

| Component | Where | Parts | States |
|---|---|---|---|
| Navigation | Agents Window sidebar | action rows, Projects, Repositories, account menu, status filters | layout and folds sync across computers since 3.34 ([changelog](https://grok.com/product/build/changelog)) |
| Conversation list | sidebar, phone inbox, terminal dashboard | title, state mark, cloud mark, age | sidebar: ring while working, dot when not **[seen]**; dashboard: Needs input, Working, Idle, Inactive, Completed, Failed ([dashboard](https://docs.grok.com/build/features/dashboard)) |
| Composer | every chat surface | add button, text, model picker, round action button | the action button is voice chat when idle and empty, and Stop while running ([voice chat](https://docs.grok.com/build/agents-window/agent/voice-chat)) |
| Composer strip | below the composer | branch menu, Local or Cloud, context ring with percent **[seen]** | the ring opens a breakdown by category ([prompting](https://docs.grok.com/build/agents-window/agent/prompting)) |
| Attachments and mentions | composer | `@` for files, folders, terminals, chats, diffs, browser; images by drop or paste ([prompting](https://docs.grok.com/build/agents-window/agent/prompting)) | pasted links become chips with PR title and state, 3.34 ([changelog](https://grok.com/product/build/changelog)) |
| Commands and modes | composer | `/` menu for skills and commands; mode picker: Agent, Ask, Plan, Debug ([Agent](https://docs.grok.com/build/agents-window/help/ai-features/agent)) | a skill applies to one message or stays as a mode badge ([prompting](https://docs.grok.com/build/agents-window/agent/prompting)) |
| Model picker | composer menu | Auto first, then the house model, then others with the provider at the right **[seen]** | Auto has Intelligence, Balance and Cost ([router](https://cursor.com/changelog/router)) |
| User message | thread | outlined box as wide as the column, not a right-hand bubble **[seen]** | hover shows Restore Checkpoint ([overview](https://docs.grok.com/build/agents-window/agent/overview)) |
| Agent message | thread | plain text without box or avatar **[seen]** | emoji reactions, 3.34; reply to one block, 3.35 ([changelog](https://grok.com/product/build/changelog)) |
| Thinking | thread | one row, "Thinking", then "Thought" and seconds **[seen]** | can be opened or closed while streaming ([3.0](https://cursor.com/changelog/3-0)) |
| Tool activity | thread | verb and object: Read, Grepped, Edited, Ran, with a short result such as a pass count **[seen]** | density Compact, Balanced or Detailed ([3.4](https://cursor.com/changelog/3-4)) |
| Queue and steering | above the composer | queued messages, drag to reorder, Send now ([overview](https://docs.grok.com/build/agents-window/agent/overview)) | waiting, sent at the next tool call ([08-19-26](https://cursor.com/changelog/08-19-26)) |
| Citations | search answers | presentation not documented ([search](https://docs.grok.com/build/agents-window/agent/tools/search)) | unconfirmed |
| Code blocks and editor | thread, right panel, IDE | file tabs, line numbers, syntax colours **[seen]** | coloured bars for changed lines, 3.34 ([changelog](https://grok.com/product/build/changelog)) |
| Tab completion | editor | grey text ahead of the cursor; a portal at the bottom for jumps to another file; status item at the bottom right | offered, accepted, accepted by word, rejected, snoozed, off ([Tab](https://docs.grok.com/build/agents-window/help/ai-features/tab)) |
| Diff | right panel, PR | tinted rows, plus and minus signs, struck-through removals **[seen]** | tabs Reviews, Commits, Changes in the PR view ([05-07-26](https://cursor.com/changelog/05-07-26)) |
| Changed-files card | end of a run | file count, Review, per-file plus and minus counts **[seen]** | appears after the closing message **[seen]** |
| Terminal | right-panel tab, IDE, activity rows | command output | sandboxed or not, according to the run mode ([terminal](https://docs.grok.com/build/agents-window/agent/tools/terminal)) |
| Questions | thread | clarifying questions, answered while work continues ([overview](https://docs.grok.com/build/agents-window/agent/overview)) | Skip answers only what is unanswered, 3.31 ([changelog](https://grok.com/product/build/changelog)) |
| Plan | right side as an editable file; terminal approval screen | Build, Save to workspace ([plan help](https://docs.grok.com/build/agents-window/help/ai-features/plan-mode)); Build in Parallel ([05-07-26](https://cursor.com/changelog/05-07-26)) | terminal: plan, plan approval; keys approve, request changes, comment, quit ([plan mode](https://docs.grok.com/build/features/plan-mode)) |
| To-dos | thread card, terminal pane | list of steps | the card stays after all are done ([3.0](https://cursor.com/changelog/3-0)) |
| Approvals | thread card, chat tools | Allow on the card for reads outside the workspace | run modes Auto-review, Allowlist, Run Everything; a blocked call makes the agent try another way or ask ([run modes](https://docs.grok.com/build/agents-window/agent/security/run-modes)) |
| Subagents | card in the thread, terminal pane | name, model, current step, time | foreground, background, finished, failed ([subagents](https://docs.grok.com/build/agents-window/subagents)) |
| Canvas | tab beside the chat | sections, stats, tables, charts; source view; Publish | card in chat, open, published snapshot ([canvas](https://docs.grok.com/build/agents-window/agent/tools/canvas)) |
| Browser and Design Mode | right-panel tab | address row, Annotate, hint row, element outline with a tag label, note card with Edit CSS properties and Send note **[seen]** | selecting, noting, batched pins with a count, sent ([design mode](https://docs.grok.com/build/agents-window/agent/design-mode)) |
| Cloud desktop | cloud agent page | remote desktop, Take control, Release control ([cloud agents](https://docs.grok.com/build/agents-window/cloud-agent)) | agent in control, person in control |
| Images, video | thread, media viewer | generated images inline ([overview](https://docs.grok.com/build/agents-window/agent/overview)); run screenshots and videos ([capabilities](https://docs.grok.com/build/agents-window/cloud-agent/capabilities)) | viewer has a message box and drawing, 3.34 ([changelog](https://grok.com/product/build/changelog)) |
| Voice | composer, phone | dictation: waveform, timer, cancel, confirm ([3.1](https://cursor.com/changelog/3-1)); call: mute, hang up | listening, agent working, blocked microphone, daily limit ([voice chat](https://docs.grok.com/build/agents-window/agent/voice-chat)) |
| Review findings | PR line comments | title, severity, explanation, Fix buttons | check result success, neutral or failure ([Bugbot](https://docs.grok.com/build/agents-window/bugbot)) |
| Code tour | PR Changes tab | sections of prose beside diffs, checkbox per section | generating, updating, too large, failed with Retry ([code tours](https://docs.grok.com/build/agents-window/origin/code-tours)) |
| Projects | sidebar, thread, right panel | coordinator chat, agents list above the input, task board, context, member faces ([projects](https://docs.grok.com/build/agents-window/agent/projects)) | phone pill: working dots or Input Needed ([changelog](https://grok.com/product/build/changelog)) |
| Automations | own page | trigger, prompt, tools, repository ([automations](https://docs.grok.com/build/agents-window/cloud-agent/automations)) | on, off, private, shared |
| Sharing | chat header | dialog with Team or Public and copy link ([shared transcripts](https://docs.grok.com/build/agents-window/help/ai-features/shared-transcripts)) | recipient can open or fork a copy |
| Publishing an app | tray in cloud chat | preview, address, publish ([apps](https://docs.grok.com/build/agents-window/cloud-agent/apps)) | checking, live, blocked with a list of issues |
| Settings | dialog since 3.34 ([changelog](https://grok.com/product/build/changelog)) | sections such as Agents, Models, Source Control, Tab | app and editor themes are separate since 3.35 ([changelog](https://grok.com/product/build/changelog)) |
| Errors and limits | editor notification, usage page | usage used, reset date, credit ([usage limits](https://docs.grok.com/build/agents-window/help/models-and-usage/usage-limits)) | timeout, file too large ([agent issues](https://docs.grok.com/build/agents-window/help/troubleshooting/agent-issues)) |

### Terminal UI **[seen]**

- Header: branch and folder at the left, tokens used and a Dashboard link at the right.
- Prompts are full-width shaded bands with a chevron and a clock time. Activity lines start with a small diamond. A turn ends with a "Worked for" line.
- Prompt box: thin outline, with the model and current mode set into its lower border. One line of key hints below changes with the state.
- While running: a spinner, the current step, step time, total time, received tokens and a stop control.
- Other parts: a plan panel with one-key actions, and a Subagents pane with name, current step, model and time.

## Motion and states over time

- **Thinking [seen]:** a "Thinking" row is replaced in place by "Thought" plus seconds. The figure shows no thinking text.
- **Activity [seen]:** each row appears in the present tense ("Reading"), changes to the past tense ("Read") and stays. In the terminal, grouped rows count up ("Exploring" with a file count, then "Explored" with files and searches).
- **Text [seen]:** the closing answer grows in chunks of a few words, not letter by letter. Prompts are typed by character.
- **Editing [seen]:** a new file opens as a tab in the right panel, and tinted added lines grow downward with a caret at the end.
- **Finish [seen]:** the changed-files card appears after the answer. The open agent's sidebar ring becomes a grey dot; another agent's ring became a blue dot. Inferred: blue means finished and not yet opened.
- **Scrolling [seen]:** new rows push older ones up behind the fixed composer.
- **Design Mode [seen]:** pointer moves to an element, an outline and tag label appear, a note card opens, text is typed, Send note is pressed. The page then updates by hot reload ([design mode](https://docs.grok.com/build/agents-window/agent/design-mode)).
- **Plan in the terminal [seen]:** mode switch notice, exploring, writing the plan, waiting for approval, approved notice, editing, subagents, answer.
- **Long cloud runs:** web sidebar rings fill as agents work ([cloud agents](https://docs.grok.com/build/agents-window/cloud-agent)). An iPhone Live Activity tracks up to eight agents ([mobile](https://docs.grok.com/build/agents-window/cloud-agent/mobile)). Slack shows a status line, then a completion message with the PR ([Slack](https://docs.grok.com/build/agents-window/integrations/slack)).
- **Media:** images animate from their place into the viewer since 3.35 ([changelog](https://grok.com/product/build/changelog)).

## What is distinctive and what is shared

Based on this product alone; the shared list is inferred and needs checking against the other five documents.

**Distinctive**
- Repositories as folders of agents, with local and cloud agents in one list.
- Branch, place of execution and context use always visible under the composer.
- Tiled agents, and a full-screen tab with a floating prompt bar.
- Design Mode: pointing, drawing and speaking on the running app.
- Tab completion with jumps inside and between files.
- Projects with a coordinator, worker agents, a task board and several people.
- Review built in: line findings, fixes and code tours.

**Shared, candidates for the common kit**
- Shell: sidebar, thread, optional right panel, each able to collapse.
- Composer with add, model menu, action button and a slot for a strip below.
- Message, thinking row, activity row, grouped activity, streaming answer.
- Changed-files card, diff, code view with tabs, terminal, file tree.
- Plan, to-do list, question card, approval card.
- Menu, dialog, chip, badge, progress ring, state dot, tabs, toast.
- Browser frame, phone frame, terminal frame, chat-tool thread.

## Scenes worth staging

The kit today has one 480 by 360 `app` screen with a sidebar, greeting, composer and dialog, and the actions `move`, `highlight`, `click`, `open`, `zoom` and `type`. Every scene below also needs a thread and scrolling.

| # | Scene | Surfaces and components needed | Actions needed |
|---|---|---|---|
| 1 | Hand a task to an agent and read the result | Agents Window; activity rows, answer, changed-files card | `stream`, `status` (row changes state), `scroll` |
| 2 | Watch an edit land | chat and editor split; file tabs, diff | `stream` by line, `show` a tab, `resize` a panel |
| 3 | Plan before building | question card, plan document, Build, to-do list | `select`, `check`, `status` |
| 4 | Run several agents at once | sidebar states, tiled panes | parallel actions on several targets, `status` |
| 5 | Point at the page and ask for a change | browser frame, outline, note card | `outline`, `type` in a second field, `swap` content |
| 6 | Approve or block a command | approval card, run mode menu, terminal output | `open` a menu, `select`, `status` |
| 7 | Complete code with Tab | editor, ghost text, key cap, cross-file portal | `ghost`, `press` a key, caret `move` |
| 8 | Start in Slack, merge on the phone | chat-tool thread, phone frame, PR checks | `swap` between devices, `status` |
| 9 | The same task in the terminal | terminal frame, plan panel, subagent pane | `stream`, `spin`, `press` |
| 10 | Review a pull request | line comment, severity, Fix, check list | `scroll`, `open`, `status` |

Action names are suggestions. Durations and counters must come from the frame number, as `stateAt` requires. Crops that work alone: composer with strip, activity rows with the changed-files card, sidebar states, diff with one comment, and the note card on a page.

## Gaps

- **Theme name.** Whether the kit should say Cursor, Grok Build or both needs a decision. The Grok document will overlap with this one.
- **Editor retirement of Cmd+K.** The docs replace inline edit in general; the forum reply spoke of Cmd+K and the terminal. No official changelog entry was found.
- **Keep and Undo.** The shortcut list still has accept all and reject all ([shortcuts](https://docs.grok.com/build/agents-window/reference/keyboard-shortcuts)). A forum report says 3.5 applied edits directly, and a reply points to an Inline Diffs setting ([forum](https://forum.cursor.com/t/cursor-3-5-17-removed-keep-undo-and-applies-agent-changes-directly/161325)). The current default is unconfirmed.
- **Cmd+/.** One page says it cycles models ([prompting](https://docs.grok.com/build/agents-window/agent/prompting)); the 3.33 notes say it opens a switcher ([changelog](https://grok.com/product/build/changelog)).
- **Not seen:** approval and question cards, citations, the agent's error rows, the web agent page, phone and Android screens, light theme, exact breakpoints.
- **Tiled layout** in the rewritten Agents Window: documented for 3.1, not mentioned in the current Agents Window page, so unconfirmed there.
- The rewritten Agents Window is an open beta and may change soon.
