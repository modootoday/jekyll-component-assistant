---
id: adr:jca/20261222234021
title: Every change reaches main through a pull request that merges itself when CI passes
status: active
created: 2026-12-22T23:40:21Z
updated: 2026-12-22T23:40:22Z
rel:
  governs: [.github]
---

# Every change reaches main through a pull request that merges itself when CI passes

## Context

Sites copy the kit from `main` or a tag, so `main` has to work at every commit. One person maintains the repository, often through several coding agents at once; nobody else is there to approve, and a direct push is checked only after it has landed.

## Decision

- `main` takes changes only through pull requests, for administrators too: the ruleset has no bypass. It also refuses deletion, force pushes and merge commits. Release tags (`v*`) cannot be moved or deleted.
- No approval is required, because the only maintainer cannot approve their own pull request. The gate is the check named `required`, which passes when every job of `ci.yml` has passed, and every review conversation must be resolved.
- Pull requests land by rebase, the only merge method: the changelog is made from the commits, and a squash would lose their footers.
- `auto-merge.yml` turns on GitHub's auto-merge for each pull request from a branch of this repository. A draft is how work is held back. Dependabot's major updates and pull requests from forks wait for the maintainer.
- A branch need not be up to date with `main` before it merges. Auto-merge does not update branches, so requiring it would stall every second pull request.
- The rulesets are kept in `.github/rulesets/` and applied with `gh api`; GitHub does not read the files by itself.

## Consequences

- Two pull requests that pass apart can break together. The weekly run of CI on `main` or the next pull request shows it.
- A merge made with the workflow's token starts no workflow, so CI does not run again on `main` after an automatic merge.
- GitHub does not delete the branch after such a merge either, although the repository asks for it. `prune-branches.yml` does, while the branch still points at the merged commit.
- That token cannot merge a pull request that changes `.github/workflows/`. The maintainer turns on auto-merge for those with their own account: `gh pr merge --auto --rebase`.
- When CI itself is broken, the fix goes through a pull request like any other. Only a change to the ruleset gets around it, and that leaves a trace in the repository's settings history.
