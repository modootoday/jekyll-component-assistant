# Changelog

Generated from the commits by git-cliff (`npm run changelog`); do not edit by hand. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [SemVer](https://semver.org/).


## [0.2.0] - 2026-12-23

### Added

- `controls` puts the bar under the picture or leaves only a Play button, `from` and `to` play a part of a scene, and `--jca-print-width` and `--jca-print-height` set the size in print. (adr:jca/20261223105303)
- `measure.mjs --scenes <folder> --out <folder>` measures scenes kept outside the kit, and the zip of a release holds the tool. (adr:jca/20261223105304)
- `common.css` and `data.css` with `scenes` let a page load only the numbers of the scenes it shows; `jca.css` still holds everything. (adr:jca/20261223110919)
- New parts `files` and `setting`; menus open at the top, at the left, in a dialog or at a button of a menu row; `nav` items have buttons; the composer colours `names`; page fields have a `value` and fit long names. Two scenes, `attach-files` and `change-setting`. (adr:jca/20261223124827)

### Changed

- **Breaking:** Exports are WebM films and WebP images instead of MP4 and PNG, and a film comes with a poster. (adr:jca/20261223103608)

### Fixed

- The button of a dialog stays on one line in the narrow layouts, and `measure.mjs` names an option beside it that is too long.

## [0.1.0] - 2026-12-23

The first release (adr:jca/20261223091628). From the next version on, entries come from the commits.

### Added

- Eleven scenes that explain what AI assistants do, in a design of the kit's own: ask with sources, approve a plan, allow or deny, take over a page, split a task, fix a test, review a change and more.
- One scene file gives a still, playback on a page, a printed page, an MP4 and PNGs.
- Seven canvases from `wide` to `vertical`, five shells, light and dark, and one camera rule that fits a scene to each of them.
- Playback with a bar like the one of a browser's video player.
- Captions, a spotlight, keys, title cards and a film that joins scenes.
- An optional notice for a scene that explains a real service.
- Stills that are complete without JavaScript, and a kit that runs under `script-src 'self'; style-src 'self'`.
- Labels and notices in English and Korean.

### Limits

- Checked in Chrome on the GitHub Pages build (`github-pages` 232, Jekyll 3.10). Safari, Firefox and phones are not checked yet.
- The scene format may change in a minor version below 1.0.0. The entry then says "Breaking" and how to upgrade.


