---
title: Architecture
tags:
  - brand
  - architecture
---

# Architecture

The repository is a set of hand-edited sources and one build script that turns them into the
committed `dist/` folder. `package.json` `exports` maps public import paths onto `dist/` and onto
some source folders.

```mermaid
flowchart LR
  tokens[base/tokens.json] --> build[build.mjs]
  comps[base/components/components.css] --> build
  mailune[brands/mailune/tokens.json + logo/] --> build
  landing[themes/landing CSS] --> build
  parts[themes/landing astro, lib, scripts] --> exports
  logos[logo/pyrlyn, logo/listepo] --> build
  build --> dist[dist/]
  dist --> exports[package.json exports]
  fonts[base/fonts, base/icons] --> exports
  dist --> copy[pyrlyn-brand-copy]
  exports --> consumers[product brand packs and sites]
  copy --> consumers
```

## Sources and outputs

| Source | Output | How |
| --- | --- | --- |
| `base/tokens.json` | `dist/base/tokens.css`, `dist/base/tokens.resolved.json` | generated |
| `base/tokens.json` (font weights) | `dist/base/fonts.css`, `dist/fonts.css` | generated |
| `base/components/components.css` | `dist/base/components.css` | generated |
| `brands/mailune/tokens.json` | `dist/brands/mailune/tokens.css`, `tokens.resolved.json` | generated |
| `brands/mailune/logo/`, `logo/png/` | `dist/brands/mailune/logo/` | copied, flattened |
| `themes/landing/tokens.css`, `components.css` | `dist/landing/` | copied byte for byte |
| both files and `themes/landing/site/` | `dist/landing/site.css` | joined in the order of `SITE_PARTS` |
| `themes/landing/site/{docs,support,team}.css` | `dist/landing/` | copied with a header |
| `logo/pyrlyn/`, `logo/listepo/` | `dist/logo/pyrlyn/`, `dist/logo/listepo/` | copied byte for byte |

Fonts and UI icons are not copied: the exports `base/fonts/*`, `base/icons/*` and the v0.2.0
aliases `fonts/*` and `icons/ui/*` point at the files in `base/`. The Astro components, helpers and
browser scripts of the site theme are not built either: `landing/astro/*`, `landing/lib/*` and
`landing/scripts/*` point at the sources, and the consumer's Astro build compiles them.

## The site theme

One stylesheet carries the theme, and the order of its parts is the cascade: tokens, reset and
background, components, page parts, then motion, search, the light theme and the wide-screen rules.
`SITE_PARTS` in `build.mjs` holds that order, and the build fails when a file in
`themes/landing/site/` is in no bundle. A site adds its own CSS after the bundle; `docs.css` and the
other page styles come last.

The components take data and URLs as props. They import only files of this package, so product
data, routes and analytics stay in the site. `SiteShell` inlines the minified CSS, so first paint
needs no stylesheet request.

## The base layer

`base/tokens.json` holds the type scale, weights, tracking, spacing, radii, sizes, breakpoints,
motion durations and easings, the disabled opacity and the glass blur. `build.mjs` writes them as
`--pyr-*` custom properties in one `:root` block, plus a `prefers-reduced-motion` block that sets
every duration to `0.01ms`.

The file also carries the list of semantic colour roles under `$extensions["com.pyrlyn.roles"]`:
`core` roles that every theme of every brand must define, and `optional` roles with a fallback
value each. The base sets no colour itself. See [[base/DESIGN#Semantic colour roles]].

When `build.mjs` generates `dist/base/components.css`, it rewrites every `var(--pyr-<role>)` that
names an optional role so that it carries the role's fallback. For the `-rgb` variant of a role
it uses the `-rgb` variable of the fallback role, or the channels of a six-digit hex fallback.

## Brand packs

A brand pack is a `tokens.json` that extends the base and fills the colour roles per theme.
Mailune is built here: `build.mjs` requires `brands/mailune/tokens.json` to declare
`"$extends": "../../base/tokens.json"`, merges it over the base, resolves `{path}` references and
checks that each theme defines every core role. The generated CSS imports
`../../base/tokens.css`, then sets the default theme on `:root`, `[data-theme]` and a class, the
other theme under `prefers-color-scheme`, and again under its own `[data-theme]` and class.
Tokens that are roles become `--pyr-*`; a pack's other theme tokens become `--mailune-*`. A role
whose value is a six-digit hex colour also gets a `-rgb` variable.

The default theme comes from `$extensions["com.pyrlyn.defaultTheme"]` in the pack (Mailune sets
`light`; the script falls back to `dark`).

The other product packs are built in their own repositories, as the root
[README.md](../README.md) describes.

## Checks that keep `dist/` honest

`node build.mjs --check` builds everything in memory and fails when a file in `dist/` differs,
when `dist/` holds a file the build no longer produces, or when an `exports` or `bin` target in
`package.json` does not exist. `scripts/check-pack.mjs` then resolves a list of documented import
paths through Node's own package resolver and checks that each lands on a file `npm pack` ships.
`SHA256SUMS` lists a checksum for every tracked file, and CI verifies it. See [[Build]].

## Import safety

`build.mjs`, `bin/pyrlyn-brand-copy.mjs` and `scripts/check-pack.mjs` export their pure helpers
for the tests. Each one guards its side effects with `ranAsScript` from `scripts/cli.mjs`, so
importing the module does not write `dist/`, copy logos or exit the process.
