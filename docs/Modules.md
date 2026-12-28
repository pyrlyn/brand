---
title: Modules
tags:
  - brand
  - module
---

# Modules

One section per folder or script. Paths are relative to the repository root.

## `base/`

The shared layer that every brand extends.

- [`base/tokens.json`](../base/tokens.json): the tokens and the colour role list. Read by
  `build.mjs`; exported as `@pyrlyn/brand/base/tokens.json`.
- [`base/components/components.css`](../base/components/components.css): the `.pyr-*` component
  classes. The specs next to it are indexed in
  [base/components/README.md](../base/components/README.md).
- `base/fonts/`: IBM Plex Mono in three weights (regular, semibold, bold) as `woff2`, with the
  licence text `OFL.txt`.
- `base/icons/ui/`: nine SVG icons.
- [[base/DESIGN|Base design guidelines]]: the rules these files implement.

## `brands/mailune/`

The Mailune brand pack: `tokens.json` (extends the base, `light` and `dark` themes, default
`light`), the logo SVGs in `logo/` and the rendered PNGs in `logo/png/`, and the
[[brands/mailune/DESIGN|Mailune brandbook]]. `build.mjs` fails when one of the files it lists for
this folder is missing.

## `logo/`

- `logo/pyrlyn/`: the Pyrlyn company logo as SVG, PNG, GIF and APNG files, described in
  [logo/pyrlyn/README.md](../logo/pyrlyn/README.md). The usage rules are in
  [[DESIGN#Pyrlyn logo]].
- `logo/pyrlyn/_build/`: the generators `gen-mark-assets.mjs` and `build.py`. They are not part
  of `node build.mjs` and need extra tools (see [[Build#Regenerating the logo files]]).
- `logo/listepo/`: the legacy path; `listepo-favicon.svg`.

## `themes/landing/`

The theme of the Pyrlyn sites. The names are the theme's own, not `--pyr-*`.

- `tokens.css`, `components.css`: copied unchanged to `dist/landing/`, and part of `site.css`.
- `site/`: the rest of the CSS, one file per part. `docs.css`, `support.css` and `team.css` are for
  single pages; all others go into `dist/landing/site.css`.
- `astro/`: one Astro component per file. The README groups them by use.
- `lib/`: what the components need. `css.ts` (the minified stylesheets), `head.ts` (theme and intro
  scripts, font), `code-block.ts`, `icons.ts`, `logo.ts`, `html.ts`, `bento.ts` (tile packing) and
  `minify.ts`. `css.ts` and `logo.ts` use Vite's `?raw` imports and load only in a Vite build.
- `scripts/`: browser behaviour. `site.ts` exports `initSite`, which starts all of it; the other
  files can be used one by one.

## `build.mjs`

Generates `dist/`. Run as a script it writes the files, or with `--check` it compares them. It
also exports the helpers the tests use: `tokens`, `hexToRgb`, `rgbChannels`, `bezier`,
`lineHeight`, `family`, `isRole` and `withFallbacks`, and the bundle order `SITE_PARTS`. Depends on `scripts/cli.mjs` and Node's
standard library only.

## `bin/pyrlyn-brand-copy.mjs`

The `pyrlyn-brand-copy` command, declared in `package.json` `bin`. It finds logo sets in the
installed package's `dist/logo/<set>/` and `dist/brands/<brand>/logo/` and copies them into a
destination folder. Exports `parseCopyArgs`, `selectSets`, `unknownSetMessage` and
`faviconParts`. See [[Usage#Copying logo files]].

## `scripts/`

- `scripts/cli.mjs`: `ranAsScript(metaUrl)`, true only when the file was started directly with
  `node`. It is in `package.json` `files` because the packed `bin` imports it.
- `scripts/check-pack.mjs`: checks that the import paths in its `IMPORT_PATHS` list resolve to
  packed files, that `base/components/components.css` is packed and that every `bin` file is
  packed. Takes the JSON output of `npm pack --dry-run --json` as its argument.

## `tests/`

Tests for Node's built-in runner: the pure helpers of `build.mjs` (`build.test.mjs`), the pack
check (`check-pack.test.mjs`), the argument parsing of the copy command (`copy-args.test.mjs`),
the site theme (`landing-theme.test.mjs`), the copy command run as a process (`copy-cli.test.mjs`), the command run from a packed tarball
(`packed-cli.test.mjs`), text contrast of the Mailune theme (`contrast.test.mjs`), and the
option handling, copied files and focus ring (`qa-sweep-regression.test.mjs`).

## `dist/`

Generated and committed. Never edited by hand; `.gitattributes` marks it as generated.

## `SHA256SUMS`

One SHA-256 line for every tracked file except `SHA256SUMS` itself. It must be regenerated after
any change to a tracked file (see [[Build#Checksums]]).
