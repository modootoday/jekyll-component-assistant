# Releasing

A release is a `vX.Y.Z` tag and a GitHub Release. Nothing is published to RubyGems or npm: sites copy `_data/jca`, `_includes/jca` and `assets/jca` from the zip on the release (adr:jca/20261223091628), which also holds the measuring tool (adr:jca/20261223105304). Versions follow [SemVer](https://semver.org/); what sites rely on is listed under "Decisions" in [CONTRIBUTING.md](CONTRIBUTING.md).

1. On a branch from an up-to-date `main`, set the version in `package.json` and in the `/*!` line of every file in `assets/jca/`. `npm run test:project` fails while they differ.
2. Write the changelog: `npm run changelog -- --tag vX.Y.Z`. It runs the pinned git-cliff through `npx`, which downloads it on first use. A line that reads badly comes from a commit already on `main`; correct it in the GitHub Release notes.
3. Commit with the subject `chore(release): X.Y.Z` and the footer `Changelog: none`, and open a pull request as a draft.
4. Play every scene in light and dark, at phone and desktop widths, and print one page. Then mark the pull request ready; it merges when CI passes.
5. Tag the merged commit on `main`: `git tag vX.Y.Z && git push origin vX.Y.Z`.
   A `v*` tag cannot be moved or deleted afterwards.
6. Make the zip from the tag: `git archive --format=zip --prefix=jca-X.Y.Z/ -o dist/jca-X.Y.Z.zip vX.Y.Z _data/jca _includes/jca assets/jca script/measure.mjs script/browser.mjs LICENSE`.
7. Create the GitHub Release from the tag, with the version's entry of `CHANGELOG.md` as its notes, and attach the zip: `gh release create vX.Y.Z dist/jca-X.Y.Z.zip --verify-tag --title vX.Y.Z --notes-file <file>`.

## Dependency updates

Dependabot proposes updates weekly, only for releases at least two weeks old. `github-pages` is ignored: its pin is the version GitHub Pages runs. Minor and patch updates merge themselves once CI passes. The maintainer merges major updates and those that change a workflow file.
