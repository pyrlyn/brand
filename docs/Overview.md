---
title: Overview
tags:
  - brand
  - overview
---

# Overview

`@pyrlyn/brand` is the brand system of the [pyrlyn](https://github.com/pyrlyn) organization,
packaged as an npm package with no dependencies. `package.json` marks it `private`, so it is not
published to the npm registry: consumers install it from git at a tag.

## What it holds

- The **base layer** (`base/`): design tokens in DTCG JSON, the list of semantic colour roles a
  brand must fill, IBM Plex Mono, nine UI icons and plain-CSS components with the `.pyr-` prefix.
  The base defines no colours.
- The **Pyrlyn company logo** (`logo/pyrlyn/`) and the legacy `logo/listepo/` path.
- The **site theme** (`themes/landing/`): the CSS, browser scripts and Astro components of the Pyrlyn
  sites, dark and light, with the theme's own names (`--accent`, `--bg`, `.glass`, `.btn` and others).
- The **Mailune brand pack** (`brands/mailune/`): the one product brand that is built in this
  repository.
- A build script (`build.mjs`) that writes `dist/`, and the `pyrlyn-brand-copy` command that
  copies logo sets into a site's static folder.

## Who it is for

- Product brand packs. A product keeps its brand in a `brand/` folder of its own repository, pins
  this package, extends `base/tokens.json` and fills the colour roles. The root README lists the
  packs that moved out in v0.4.0.
- Websites that use the site theme or the Pyrlyn logo. The landing is one of them.

## Current state

The version is in [package.json](../package.json), and each release has a git tag and an entry in
[CHANGELOG.md](../CHANGELOG.md). Everything described in [[Architecture]] and [[Modules]] exists and
is checked by CI. `dist/` is committed, so a git install needs no build step.

Open work is listed in [plan.md](../plan.md). [ideas.md](../ideas.md) holds ideas that are not
approved, including publishing the package to npm.

The licence is not settled: the fonts are under the SIL Open Font License 1.1
(`base/fonts/OFL.txt`), and the README states that the other assets have no licence grant yet.

## Related notes

- [[Usage]] for installation and import paths.
- [[DESIGN|Pyrlyn design guidelines]] for the design rules.
