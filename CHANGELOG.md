# Changelog

## Unreleased

The landing theme becomes the shared theme of the Pyrlyn sites: everything a site needs to look and behave like
pyrlyn.dev now comes from this package.

### Added

- `landing/site.css`: the whole theme in one file, with the light theme, layout, navigation, sections, motion and search
  that lived only in the landing. `landing/docs.css`, `landing/support.css` and `landing/team.css` are its page styles.
- `landing/astro/*`: Astro components for the page shell, header, menu, footer, sections, docs, support, team and error
  pages. `landing/lib/*` and `landing/scripts/*`: their helpers and browser scripts, started by `initSite()`.
- Tokens `--header-autohide` and `--nav-strip`.

### Changed

- `--font-sans` in `landing/tokens.css` names Satoshi, the font the landing uses, instead of Inter. A site that loads
  Inter itself sets `--font-sans` after the import.
- `.brand` in `landing/components.css` no longer wraps.

### Fixed

- The fields of the support form show the theme's focus ring. They read an undefined variable and showed none.
- `pyrlyn-brand-copy --favicon` accepts image files only: `--favicon pyrlyn/README.md` wrote the README to
  `<dest>/favicon.md`. A favicon name that links to a file that is not an image is refused too.
- `pyrlyn-brand-copy` checks every set name before it copies anything, so `pyrlyn-brand-copy public pyrlyn typo`
  no longer leaves `public/pyrlyn/` behind when it fails.

## v0.6.0 (2026-12-23)

Changes since the `v0.5.0` tag. A brand that sets `accent-hover` must set it in every theme.

### Added

- Optional colour role `accent-hover` (`--pyr-accent-hover`), the hover background of `.pyr-btn--primary`.
  By default it is the accent mixed 15% away from `on-accent`. Mailune sets it
  to `#2B4E77` on light and to `accent-bright` on dark.
- `pyrlyn-brand-copy --help` and `-h` print the usage.

### Changed

- `pyrlyn-brand-copy` copies image files only (no longer the logo set's `README.md`), rejects unknown options
  with exit code 2, and reports a destination it cannot write to without a stack trace.

### Fixed

- `.pyr-btn--primary:hover` no longer uses the accent at 90% opacity, which let a light surface lighten the
  button: white text on `#2474E0` over white fell from 4.52:1 to 3.83:1. It is now 5.86:1.
- Mailune sets `accent-fg` (`#2B4E77` on light, `#D9E6F2` on dark). The current nav item on dark rises from
  3.18:1 to 5.43:1, and the pressed chip on `surface-2` from 4.35:1 to 5.40:1 on light and 7.42:1 on dark.
- Mailune defines `--pyr-ring` in every theme, so the base components show their focus ring again.

## v0.5.0 (2026-10-25)

Changes since the `v0.4.0` tag. Consumers upgrading from v0.2.0: `@pyrlyn/brand/tokens.css` (the old rtok pack) is no longer
exported since the product packs moved out in v0.4.0; the landing imports `landing/tokens.css` and
`landing/components.css` only.

### Added

- Pyrlyn logo: `pyrlyn-favicon-16.png`, static `pyrlyn-mark-on-{dark,light}-{32..512}.png`, blinking
  `pyrlyn-mark-blink-on-{dark,light}.{svg,gif,png}`, generator `logo/pyrlyn/_build/gen-mark-assets.mjs`.
- `brands/mailune`: Mailune tokens, logos, package exports, and `dist/brands/mailune/`.
  The folder is required by `build.mjs`; a missing token, logo, or export fails the build.

### Changed

- Pyrlyn favicon: heavier geometry for 16 px; the cursor is the landing accent (`#2F6BDB` light UI,
  `#4C8DFF` dark UI) instead of amber; PNG fallbacks are now the light-UI version on transparent.
- Pyrlyn mark, lockup and GitHub avatar (SVG and PNG): cursor recoloured from amber (`#F2B33D` /
  `#B97C06`) to the landing accent (`#4C8DFF` on dark, `#2F6BDB` on light); mono files unchanged.
  Consumers that string-replace `#F2B33D` in the SVGs must match `#4C8DFF` instead.
- `logo/listepo/listepo-favicon.svg` is now the Pyrlyn adaptive favicon (was the gradient listepo mark).

## v0.4.0 (2026-10-05)

The product brand packs moved to their product repos; this repo keeps the shared base layer, the
Pyrlyn logo and the landing theme. The values in `base/` are unchanged (same tokens, roles, fallbacks,
fonts, icons and components), so `dist/base/*` resolves exactly as in v0.3.0. Only descriptions and
comments that pointed at `brands/` were reworded (in `base/tokens.json`, `base/DESIGN.md`,
`base/components/components.css` and the generated CSS headers).

### Removed

- `brands/rtok`, `brands/ketch`, `brands/cox` and their outputs in `dist/brands/`. Each pack now lives
  in its product repo as `brand/` (pyrlyn/rtok#739, pyrlyn/ketch#258, pyrlyn/cox#137), extends
  `@pyrlyn/brand/base/tokens.json` and builds its own `brand/dist/tokens.css`.
- Exports `brands/*/tokens.css`, `brands/*/tokens.json`, `brands/*/tokens.resolved.json`,
  `brands/<brand>/logo/*`, `brands/tokcli/icons/*`: use the product's `brand/dist/` and `brand/logo/`.
- The legacy the token CLI flat build and its aliases: `tokens.css`, `components.css`, `tailwind-v4.css`,
  `tokens.json`, `tokens.resolved.json`, `logo/tokcli/*`, `icons/feature/*`. The token CLI builds the same files
  in `brand/dist/legacy/` (byte-identical values; `tokens.css` there equals the token CLI's
  `web/src/styles/tokens.css`), and its feature icons are in `brand/icons/feature/`.
- `pyrlyn-brand-copy` sets the token CLI, the package manager, the coding agent; the sets are now `pyrlyn` and `listepo`.

### Kept

- Every `base/*` export, `landing/*`, `logo/*` (`logo/pyrlyn`, `logo/listepo`), the `pyrlyn-brand-copy`
  bin, and the v0.2.0 base aliases `fonts.css`, `fonts/*`, `icons/ui/*`.

### Migrating

- **landing** (pinned to `github:pyrlyn/brand#v0.2.0`): not affected while the pin stays. Before bumping
  to v0.4.0, drop `@import "@pyrlyn/brand/tokens.css";` from `src/styles/global.css` (it only loaded the
  `--rtok-*` variables, which the page CSS does not use). The `pyrlyn` and `listepo` copy sets, the
  `logo/pyrlyn/*` imports and `landing/*.css` keep working.
- **Product packs** pin v0.3.0 today; its `base/` is identical, so bumping to v0.4.0 is optional and
  only needs `npm install github:pyrlyn/brand#v0.4.0 && node build.mjs` in `brand/` (the header line
  of `dist/` changes).
