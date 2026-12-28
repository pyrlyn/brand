<h1><picture><source media="(prefers-color-scheme: dark)" srcset="logo/pyrlyn/pyrlyn-mark-on-dark.svg"><img src="logo/pyrlyn/pyrlyn-mark-on-light.svg" width="32" height="32" alt="" align="absmiddle"></picture> Pyrlyn brand</h1>

Brand system for [github.com/pyrlyn](https://github.com/pyrlyn), as the npm package `@pyrlyn/brand`
(installed from git). It holds the shared **base layer** that every product brand extends, the
**Pyrlyn company logo** and the **site theme** (CSS, scripts and Astro components):

- `base/`: shared tokens (type scale, spacing, radii, sizes, breakpoints, motion, opacity, glass
  blur, and the list of semantic colour roles with their fallbacks), IBM Plex Mono, UI icons and the
  plain-CSS components (`.pyr-*`).
- `logo/pyrlyn/`: the Pyrlyn company logo, see [Pyrlyn logo](#pyrlyn-logo). `logo/listepo/`: the
  legacy listepo path; `listepo-favicon.svg` is now a copy of the Pyrlyn adaptive favicon.
- `themes/landing/`: the theme of the Pyrlyn sites, dark and light, see [Site theme](#site-theme).

Everything in `dist/` is generated or copied by `node build.mjs` (Node ≥ 18, no dependencies) and
is committed, so a git install needs no build step. CI (`.github/workflows/ci.yml`) runs
`node build.mjs --check`, the checksum check and the workflow lint, then the tests and the import-path
check, then SonarCloud. A pull request starts it once, when it is opened or marked ready for review;
comment `/ci` or `run ci` on the pull request to run it for the last commit.

## Product brand packs

The product brandbooks moved out of this repo in v0.4.0. Each product keeps its own pack in a
`brand/` folder, which is the source of truth for that brand and holds only the product's deltas:

| Product | Pack | Added in | Default theme |
|---|---|---|---|
| the token CLI | [pyrlyn/rtok `brand/`](https://github.com/pyrlyn) | pyrlyn/rtok#739 | dark |
| the package manager | [pyrlyn/ketch `brand/`](https://github.com/pyrlyn) | pyrlyn/ketch#258 | light |
| the coding agent | [pyrlyn/cox `brand/`](https://github.com/pyrlyn) | pyrlyn/cox#137 | light |
| mailune | [`brands/mailune`](brands/mailune) in this repo | this tree | light |

A pack inherits the base from here:

- its `brand/package.json` pins this package, e.g. `"@pyrlyn/brand": "github:pyrlyn/brand#v0.6.0"`;
- its `tokens.json` sets `"$extends": "@pyrlyn/brand/base/tokens.json"` and fills the colour roles
  per theme, plus the product's own `--<brand>-*` tokens;
- its `build.mjs` writes `brand/dist/tokens.css`, which starts with
  `@import "@pyrlyn/brand/base/tokens.css";`; fonts, UI icons and components are imported from
  `@pyrlyn/brand/base/…`, never copied.

Change shared tokens, fonts, UI icons, components or the role list here first, tag a release, then
bump the pin in each product's `brand/`. Product colours, logos and product icons are changed in the
product repo.

## Structure

```text
base/
  tokens.json            shared tokens + semantic roles (DTCG)      -> dist/base/tokens.css (--pyr-*)
  DESIGN.md              shared guidelines
  components/            components.css (.pyr-*) + specs          -> dist/base/components.css
  fonts/                 IBM Plex Mono woff2 + OFL                  -> dist/base/fonts.css
  icons/ui/              9 UI icons (currentColor)
logo/
  pyrlyn/                Pyrlyn company logo (+ _build/ generator)  -> dist/logo/pyrlyn/
  listepo/               legacy listepo tools mark                   -> dist/logo/listepo/
themes/landing/          theme of the Pyrlyn sites
  tokens.css             the custom properties                      -> dist/landing/tokens.css
  components.css         buttons, glass, badges, type               -> dist/landing/components.css
  site/                  all other CSS, one file per part           -> dist/landing/{site,docs,support,team}.css
  astro/                 Astro components
  lib/                   helpers they use: icons, logo, code blocks, head scripts
  scripts/               browser behaviour, started by scripts/site.ts
bin/pyrlyn-brand-copy.mjs  copies logo sets into a static folder
build.mjs                generates dist/, --check for CI
dist/                    generated (+ dist/fonts.css, the v0.2.0 fonts path)
```

## Import paths

| Path (`@pyrlyn/brand/…`) | File |
|---|---|
| `base/tokens.css`, `base/fonts.css`, `base/components.css` | `dist/base/*` |
| `base/tokens.json`, `base/tokens.resolved.json` | DTCG source / resolved values |
| `base/fonts/*`, `base/icons/*` | sources |
| `logo/pyrlyn/<file>`, `logo/listepo/<file>` | company logo, legacy listepo mark |
| `landing/site.css` | the whole site theme in one file |
| `landing/docs.css`, `landing/support.css`, `landing/team.css` | page styles, added after `site.css` |
| `landing/tokens.css`, `landing/components.css` | only the tokens and the basic components, both part of `site.css` |
| `landing/astro/*`, `landing/lib/*`, `landing/scripts/*` | Astro components, helpers and browser scripts (TypeScript sources, for a Vite or Astro build) |
| `fonts.css`, `fonts/*`, `icons/ui/*` | v0.2.0 aliases of the base fonts and UI icons |

`base/tokens.css` has no colours: a page loads a product brand's `tokens.css` (which imports the base)
and then, if wanted, the base fonts and components:

```css
@import "<product>/brand/dist/tokens.css";    /* base tokens + the product's roles (--pyr-*) */
@import "@pyrlyn/brand/base/fonts.css";
@import "@pyrlyn/brand/base/components.css";  /* .pyr-btn, .pyr-chip, … in the product's colours */
```

The v0.3.0 `brands/*` paths of the moved packs and the legacy the token CLI flat build (`tokens.css`, `components.css`,
`tailwind-v4.css`, `tokens.json`, `tokens.resolved.json`, `logo/tokcli/*`, `icons/feature/*`) are gone;
see [CHANGELOG.md](CHANGELOG.md) for where each one went.

## Pyrlyn logo

The parent brand of [github.com/pyrlyn](https://github.com/pyrlyn). Concept "Prompt": the shell
prompt `>_` as a chevron and a blue cursor bar. Product logos stay primary; the Pyrlyn logo is for
"by Pyrlyn" credits and org-level use. Files live in `logo/pyrlyn/` (details in
[`logo/pyrlyn/README.md`](logo/pyrlyn/README.md)) and are exported as
`@pyrlyn/brand/logo/pyrlyn/<file>`:

| File | Use |
|---|---|
| `pyrlyn-mark-on-light.svg` / `-1000.png`, `pyrlyn-mark-on-dark.svg` / `-1000.png` | Mark for light / dark backgrounds |
| `pyrlyn-mark-mono.svg` | Mark in `currentColor` |
| `pyrlyn-lockup-on-light.svg` / `-2000.png`, `pyrlyn-lockup-on-dark.svg` / `-2000.png` | Mark + `pyrlyn` wordmark |
| `pyrlyn-lockup-mono.svg` | Lockup in `currentColor` |
| `pyrlyn-favicon.svg`, `pyrlyn-favicon-32.png`, `pyrlyn-favicon-64.png` | Favicons (the SVG follows `prefers-color-scheme`) |
| `pyrlyn-apple-touch-icon.png` | 180×180 apple-touch icon |
| `pyrlyn-github-avatar-1000.png` | GitHub org avatar |

- Colours: ink `#0C0E11`, paper `#F4F2ED`, cursor blue `#4C8DFF` on dark and `#2F6BDB` on light (the landing
  `--accent` / `--accent-light`). The cursor is the only accent.
- Wordmark: JetBrains Mono 600, outlined to paths (no font needed). Lockup viewBox ratio 109:26.
- Rules: [DESIGN.md](DESIGN.md#pyrlyn-logo).

## Site theme

`themes/landing/` is the one source of the look and behaviour of the Pyrlyn sites: the landing takes it from here, and
a new site takes the same. It is not a product token set: the names are the theme's own (`--accent`, `--accent-2`,
`--accent-light`, `--bg`, `--fg`, `--muted`, `--surface*`, `--glass-*`, `--hairline*`, `--blur-*`, `--shadow-*`,
`--focus`, `--font-sans`, `--font-mono`, `--fs-*`, `--s-1`…`--s-10`, `--r-*`, `--container`, `--ease`). The home accent
is `#4C8DFF`; a product page overrides `--accent`, `--accent-2`, `--accent-light` and `--bg` on `<html>`, which
`SiteShell` does from its `theme` prop.

- **Dark and light.** Dark is the default look; `<html data-mode="light">` switches to light. The head script follows
  the system setting until the visitor uses the toggle, and remembers that choice.
- **Font.** Satoshi, loaded by `SiteShell` from the Fontshare CDN. Without `SiteShell`, load it yourself or the system
  font is used.
- **Without JavaScript** every page still reads and works; `scripts/site.ts` only enhances the markup.

| Components (`landing/astro/`) | For |
|---|---|
| `SiteShell` | the whole page: head, theme, font, inline CSS, background, skip link |
| `Header`, `Menu`, `Search`, `ThemeToggle`, `Footer`, `Logo` | the frame around each page |
| `Breadcrumb`, `SectionHead`, `FeatureCard`, `StepCard`, `Checklist`, `LinkList`, `FaqItem`, `Cta`, `Terminal`, `Picture`, `Icon` | sections of any page |
| `DocsNav`, `DocsPage`, `Toc`, `Pager`, `CommandStrip`, `StepRail`, `LinkTiles`, `NextCards`, `Callout` | documentation (add `DOCS_CSS`) |
| `SupportForm`, `TeamPhoto`, `ErrorPage` | support, team, 404 and 500 pages |
| `MeshBackground`, `CopyToast` | used by `SiteShell` |

Each component states its props at the top of its file. They take plain data and URLs, and know nothing about products.

## Reuse in another site

The next release is the first with the components; until its tag exists, pin a commit.

```sh
npm install github:pyrlyn/brand#<tag or commit>
```

An Astro page:

```astro
---
import Footer from "@pyrlyn/brand/landing/astro/Footer.astro";
import Header from "@pyrlyn/brand/landing/astro/Header.astro";
import SiteShell from "@pyrlyn/brand/landing/astro/SiteShell.astro";

const theme = { key: "home", accent: "#4C8DFF", accent2: "#8FB8FF", accentLight: "#2F6BDB", bg: "#07090d" };
const links = [{ href: "/docs/", label: "Docs" }];
---
<SiteShell title="Example" description="What the site is about." siteName="Example" theme={theme}
  canonical="https://example.com/" ogImage="https://example.com/og.jpg" faviconUrl="/pyrlyn">
  <Header slot="header" home="/" links={links} />
  <section class="section container"><h1 class="h2">Hello</h1></section>
  <Footer slot="footer" home="/" links={links} />
  <Fragment slot="scripts"><script>
    import { initSite } from "@pyrlyn/brand/landing/scripts/site.ts";
    initSite();
  </script></Fragment>
</SiteShell>
```

A site without Astro takes the CSS and writes the same class names; its own rules go after the theme, page styles last:

```css
@import "@pyrlyn/brand/landing/site.css";
@import "@pyrlyn/brand/landing/docs.css"; /* docs pages only */
```

The logo files work in any bundler:

```astro
---
// inline SVG (Vite): the markup ends up in the HTML, so it can take currentColor / CSS variables
import lockup from "@pyrlyn/brand/logo/pyrlyn/pyrlyn-lockup-on-dark.svg?raw";
// or a hashed asset URL
import lockupUrl from "@pyrlyn/brand/logo/pyrlyn/pyrlyn-lockup-on-dark.svg?url";
---
<Fragment set:html={lockup} />
```

Files that need a stable public URL (favicons, `<img src>` referenced from outside) can be copied into
a static folder with the bundled helper; run it from the site's own `predev` / `prebuild` scripts (no
postinstall hook) and git-ignore the output:

```jsonc
// package.json
"scripts": {
  "brand": "pyrlyn-brand-copy public pyrlyn",   // -> public/pyrlyn/pyrlyn-*.svg|png
  "predev": "npm run brand",
  "prebuild": "npm run brand"
}
```

`pyrlyn-brand-copy <dest> [set ...] [--favicon <set>/<file>]`: sets are `pyrlyn`, `listepo` and `mailune`
(default: all); only image files are copied. `--favicon` also writes `<dest>/favicon.svg` (or `.png`, by the
source extension) and accepts an image file only. Product logos (the token CLI, the package manager, the coding agent) are no
longer sets here; they live in each product's `brand/logo/`.

To update: tag a new version here (`git tag vX.Y.Z && git push origin vX.Y.Z`), then in the site run
`npm install github:pyrlyn/brand#vX.Y.Z` (updates `package.json` and the lockfile) and commit both.

## Rebuild

```sh
node build.mjs          # regenerate dist/ after editing base/, logo/ or themes/
node build.mjs --check  # CI: fails if dist/ is stale
```

After any change, regenerate the checksums:
`git ls-files -z | grep -zv '^SHA256SUMS$' | sort -z | xargs -0 shasum -a 256 > SHA256SUMS`.

## License

Fonts: IBM Plex Mono, SIL Open Font License 1.1 (`base/fonts/OFL.txt`). The other brand assets have
no license grant yet; ask the owner before using them outside Pyrlyn projects.
