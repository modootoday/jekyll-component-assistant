---
id: adr:jca/20261222234527
title: CI refuses a feature or a breaking change that names no decision
status: active
created: 2026-12-22T23:45:27Z
updated: 2026-12-22T23:45:28Z
rel:
  governs: [CONTRIBUTING.md, script/commit-check.mjs]
---

# CI refuses a feature or a breaking change that names no decision

## Context

Decisions are settled before the code (CONTRIBUTING, Decisions), and pull requests merge themselves with no reviewer to ask whether that happened. A rule nobody checks would be skipped first by the agents that write most of the changes.

## Decision

- `script/commit-check.mjs` requires a `Refs: adr:jca/<id>` footer on every `feat`, every breaking change (`type!`), and every commit that changes `.github/rulesets/`.
- The decision must exist in `.spec/adr/` in the tree of that commit, so it was written in the same commit or an earlier one. This holds for every id a commit cites, whatever its type.
- One decision can cover many commits. A new scene that follows an existing format cites the decision that set the format, or the one that chose the scene.
- Other types need no reference. Whether a `fix` or a `refactor` hides a decision is a judgement the check cannot make; CONTRIBUTING still asks for one.

## Consequences

- The commit check covers a pull request's commits before it can merge, because the `required` check waits for it. The pre-push hook gives the same answer locally.
- The first commit of the repository, a `feat` from before this rule, is not checked again: CI looks only at new commits.
