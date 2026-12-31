---
title: Remaining work
tags:
  - brand
  - plan
---

# Remaining work

As of 2026-12-31 the package is at version 0.6.0 and CI passes on `main`. The site theme of
pyrlyn.dev (page shell, components, styles and browser scripts) is on `main` but not in a tagged
version yet, so the landing pins a commit. The goal is that this package is the one source of the
theme and of the reusable parts for the landing and the other Pyrlyn sites.

The task cards T2 to T7 stay in [plan.md](../plan.md). This note orders them with the work that has no
card.

## P1: blocks use by other sites

- [ ] **Release the shared site theme.** The Unreleased section of the
  [changelog](../CHANGELOG.md) holds the shared theme. Done when it is tagged as the next version and
  the landing pins that tag. Source: [[Build#Releasing|Releasing]].

## P2: planned scope

- [ ] **Take over the reusable parts of the new home page.** In progress. The header, footer,
  newsletter form and styles of the second home page live in the landing repository. Done when they are
  exported from `themes/landing` and the landing imports them. Source:
  [landing components](https://github.com/pyrlyn/landing/tree/main/src/components),
  [landing-v2.css](https://github.com/pyrlyn/landing/blob/main/src/styles/landing-v2.css).
- [ ] **Move the other sites to the package.** The project sites use a stylesheet copied from this
  theme. Done when the site generator takes it from a tagged version. Source:
  [pyrlyn.css](https://github.com/pyrlyn/site-generator/blob/main/assets/pyrlyn.css).
- [ ] **Limit the error page test hook to test builds.** `?__throw=1` sends any page of a live site to
  its error page. Done when the hook is off in production builds. Source:
  [error-route.ts](../themes/landing/scripts/error-route.ts),
  [review notes](https://github.com/pyrlyn/landing/blob/main/docs/review/2026-12-27-review-notes.md).
- [ ] **Fix the search highlight for special letters.** Positions are found in the lowercased text and
  used in the original, so a letter whose lowercase form has another length shifts the mark. Done when a
  test with such a letter passes. Source: [search.ts](../themes/landing/scripts/search.ts).
- [ ] **Settle the license of the brand assets.** Fonts have a license, the other assets have no grant.
  Done when the owner has chosen the terms and the README states them. Source: License in the
  [README](../README.md).

## P3: polish

- [ ] **Finish the open build cards.** T2 (a README still ships in the built logo set), T4 (a script for
  `SHA256SUMS`) and T7 (export targets that are not strings). Done when the three cards are in
  [done.md](../done.md). Source: [plan.md](../plan.md).
- [ ] **Close the outdated build cards.** T3, T5 and T6 describe code that is no longer in
  [build.mjs](../build.mjs). Done when they are checked and moved out of [plan.md](../plan.md) and
  [todo.md](../todo.md).
- [ ] **Clear the workflow lint baseline.** Two findings about CI limits are accepted for now. Done when
  the baseline is empty. Source: [arbitre-baseline.json](../.github/arbitre-baseline.json).

## In progress

- [#65](https://github.com/pyrlyn/brand/pull/65) adds the logo to the README title. Checks pass, it
  waits for a merge.
- [#52](https://github.com/pyrlyn/brand/pull/52) is a backup branch. It waits for a decision to close it.
- [#49](https://github.com/pyrlyn/brand/issues/49) lists the pending dependency updates.

Ideas that are not approved, such as a preview page or publishing to npm, are in
[ideas.md](../ideas.md) and are not part of this list.
