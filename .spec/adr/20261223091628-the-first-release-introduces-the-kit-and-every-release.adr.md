---
id: adr:jca/20261223091628
title: "The first release introduces the kit, and every release carries a zip of what sites copy"
status: active
created: 2026-12-23T09:16:28Z
updated: 2026-12-23T09:16:38Z
rel:
  governs: [cliff.toml, RELEASING.md]
---

# The first release introduces the kit, and every release carries a zip of what sites copy

## Context

The whole changelog is generated from the commits (adr:jca/20261222233348). For 0.1.0 that gives entries marked "Breaking" and upgrade steps for a kit nobody could have used before, one of them for a file that no longer exists. Commits on `main` cannot be reworded.

Sites copy three folders. The archive GitHub adds to a release holds the whole repository: decisions, tests, scripts and the showcase site as well.

## Decision

- **The entry of 0.1.0 is an introduction**, written once in the template in `cliff.toml`: what the kit holds and what it does not promise. From the next version on, entries are generated from the commits as before. `CHANGELOG.md` is still never edited by hand, and generating it again gives the same text.
- **Every release carries `jca-X.Y.Z.zip`**: `_data/jca`, `_includes/jca`, `assets/jca` and `LICENSE`, in one folder named after the version, so that unpacking it cannot replace a site's own `LICENSE`. `git archive` makes it from the tag, so it needs no script and holds only committed files.
- GitHub Releases stays the only place the kit is released. The showcase site is published on its own (adr:jca/20261223062019), and a release does not wait for it.
- Below 1.0.0 the scene format may change in a minor version. Such a change is marked "Breaking" and carries upgrade steps.

Rejected:

- **Correcting the text only in the GitHub Release notes**: `CHANGELOG.md` would keep the misleading entries.
- **Skipping the older commits by hash in `cliff.toml`**: a list of hashes explains nothing, and the entry would then be empty.
- **RubyGems or npm**: a gem does not pass on `_data`, and GitHub Pages does not load other gems.

## Consequences

- The history before 0.1.0 is read in the commits and the pull requests.
- The zip is attached by hand, as the tag is. Both are steps in `RELEASING.md`.
