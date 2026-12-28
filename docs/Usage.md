---
title: Usage
tags:
  - brand
  - guide
---

# Usage

## Install

The package is installed from git at a tag:

```sh
npm install github:pyrlyn/brand#vX.Y.Z
```

Use the newest tag; [CHANGELOG.md](../CHANGELOG.md) lists them.

`dist/` is committed, so nothing is built on install and there is no postinstall hook.

## Import paths

All paths start with `@pyrlyn/brand/` and are defined by `exports` in
[`package.json`](../package.json).

| Path | Resolves to |
| --- | --- |
| `base/tokens.css`, `base/fonts.css`, `base/components.css` | `dist/base/` |
| `base/tokens.json` | the DTCG source |
| `base/tokens.resolved.json` | `dist/base/tokens.resolved.json` |
| `base/fonts/*`, `base/icons/*` | the files in `base/` |
| `landing/site.css`, `landing/docs.css`, `landing/support.css`, `landing/team.css` | `dist/landing/` |
| `landing/tokens.css`, `landing/components.css` | `dist/landing/`, the two basic parts of `site.css` |
| `landing/astro/*`, `landing/lib/*`, `landing/scripts/*` | the sources in `themes/landing/` |
| `brands/mailune/tokens.css`, `brands/mailune/tokens.resolved.json` | `dist/brands/mailune/` |
| `brands/mailune/tokens.json` | the Mailune source |
| `brands/mailune/logo/*` | `dist/brands/mailune/logo/` |
| `logo/*` | `dist/logo/` (`logo/pyrlyn/<file>`, `logo/listepo/<file>`) |
| `fonts.css`, `fonts/*`, `icons/ui/*` | v0.2.0 aliases of the base fonts and UI icons |

## A product page

`base/tokens.css` has no colours. A page loads a brand's `tokens.css`, which imports the base and
sets the colour roles, and then the base fonts and components if it wants them:

```css
@import "@pyrlyn/brand/brands/mailune/tokens.css"; /* base tokens + Mailune's roles (--pyr-*) */
@import "@pyrlyn/brand/base/fonts.css";
@import "@pyrlyn/brand/base/components.css";       /* .pyr-btn, .pyr-chip, ... */
```

The generated brand CSS selects the theme three ways: the default theme applies on `:root`; the
other theme applies under `prefers-color-scheme` when the root has no `data-theme` attribute and
no default-theme class; and `data-theme="light"` / `data-theme="dark"` or the classes `.light` /
`.dark` force one.

The component classes and their states are specified in the notes listed under
[[Home#Component specs]]; the shared rules are in [[base/DESIGN|Base design guidelines]].

## A product brand pack

A product that keeps its own brand follows the steps in the root
[README.md](../README.md#product-brand-packs): pin this package, extend
`@pyrlyn/brand/base/tokens.json`, fill the core roles for each theme and import the base CSS from
the package instead of copying it.

## The site theme

An Astro site wraps each page in `SiteShell`, fills its slots with `Header` and `Footer`, and calls
`initSite()` from its script; the [README](../README.md#reuse-in-another-site) has a full page.

- Set the page colours with the `theme` prop. A product page passes its own accent.
- Pass the site's own CSS, then the page styles, in the `css` prop:
  `css={OWN_CSS + DOCS_CSS}` with `DOCS_CSS` from `@pyrlyn/brand/landing/lib/css.ts`.
- Copy the favicons with `pyrlyn-brand-copy public pyrlyn` and pass their URL as `faviconUrl`.
- `Picture` reads the art from the site's `public/images/` and renders nothing when a file is missing.
- The build needs Astro, because the package ships the components as sources. The package itself
  declares no dependencies.

A site without Astro imports `landing/site.css` and writes the same class names. `SiteShell` loads
Satoshi from the Fontshare CDN; a site without it loads the font itself.

## Logos in a bundler

The logo files can be imported as modules, as in the README's Astro example:

```astro
---
import lockup from "@pyrlyn/brand/logo/pyrlyn/pyrlyn-lockup-on-dark.svg?raw";
---
<Fragment set:html={lockup} />
```

Which file to use where is covered by [[DESIGN#Pyrlyn logo]].

## Copying logo files

Files that need a stable public URL (favicons, `<img src>`) are copied with the bundled command:

```text
pyrlyn-brand-copy <dest> [set ...] [--favicon <set>/<file>]
```

- `<dest>`: the target folder. Each set lands in `<dest>/<set>/`, created if missing.
- `set`: a logo set. The command builds the list from the installed package: every folder in
  `dist/logo/` and every brand in `dist/brands/` that has a `logo/` folder. At this version that
  is `pyrlyn`, `listepo` and `mailune`. With no set named, all of them are copied.
- `--favicon <set>/<file>`: also copies that file to `<dest>/favicon` with the source file's
  extension. The file must be an image file (a regular file inside the set's folder).

- `--help`, `-h`: prints the usage line and copies nothing.

Only image files are copied; a `README.md` next to them stays behind. The command prints the
number of files copied. It exits with status 2 when the destination or the `--favicon` value is
missing or an option is unknown, and with status 1 for an unknown set, an invalid or missing
favicon file, a destination it cannot write to, or when there is nothing to copy. Every set
name is checked before the first file is copied.

Run it from the site's own scripts and git-ignore the output:

```jsonc
"scripts": {
  "brand": "pyrlyn-brand-copy public pyrlyn",
  "predev": "npm run brand",
  "prebuild": "npm run brand"
}
```

## Updating

After a new tag is pushed here, run `npm install github:pyrlyn/brand#vX.Y.Z` in the consumer and
commit `package.json` and the lockfile. [CHANGELOG.md](../CHANGELOG.md) lists removed and renamed
paths per version.
