---
title: Build and test
tags:
  - brand
  - guide
---

# Build and test

## Toolchain

- **Node.** `package.json` allows Node 18 or newer; `scripts/check-pack.mjs` uses
  `import.meta.resolve`, which needs Node 18.19 or newer. The CI workflow installs Node 26.
- **npm.** Only to run the scripts in `package.json`. The package has no dependencies, so there
  is nothing to install.
- **mise** pins the workflow lint tools in [`mise.toml`](../mise.toml): jactionlint, hk and
  shellcheck. [toolchain.md](../toolchain.md) lists every program and why it is here.

## Build

```sh
node build.mjs          # regenerate dist/ after editing base/, logo/, themes/ or brands/mailune/
node build.mjs --check  # exit 1 if dist/ is stale or an exports/bin target is missing
```

`npm run build` and `npm run check` run the same two commands. Do not edit `dist/` by hand.
When the build reports a file as an orphan, delete that file from `dist/`.

## Checksums

After any change to a tracked file, regenerate `SHA256SUMS`:

```sh
git ls-files -z | grep -zv '^SHA256SUMS$' | sort -z | xargs -0 shasum -a 256 > SHA256SUMS
```

Verify with `shasum -a 256 -c SHA256SUMS --quiet` (CI uses `sha256sum -c SHA256SUMS --quiet`).

## Test

```sh
npm test    # node --test tests/*.test.mjs
```

The tests cover the pure decisions in `build.mjs`, `bin/pyrlyn-brand-copy.mjs` and
`scripts/check-pack.mjs`. They do not snapshot `dist/`.

## Lint

```sh
mise x -- jactionlint                  # lint workflows, composite actions, dependabot.yml
mise x -- jactionlint --baseline-write # refresh the baseline after fixing findings
mise x -- hk install --mise            # install the pre-push hook once per clone
```

[`hk.pkl`](../hk.pkl) runs jactionlint as a `pre-push` hook. `.github/jactionlint.yaml` applies
the default profile and the baseline in `.github/jactionlint-baseline.json`.

## What CI runs

[`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs on pushes to `main` and on pull
requests against `main`. It has two jobs.

`build`:

1. `node build.mjs --check`
2. `sha256sum -c SHA256SUMS --quiet`
3. `npm pack --dry-run --json`, then `node scripts/check-pack.mjs` on its output

`jactionlint`: installs jactionlint through mise and runs `jactionlint --color`.

> [!note]
> The workflow does not run `npm test`. Run the tests locally before opening a pull request.

## Regenerating the logo files

The Pyrlyn logo files are committed and `node build.mjs` only copies them. The generators in
`logo/pyrlyn/_build/` are run by hand and need tools that are not part of this repository's
toolchain; the commands and requirements are in
[logo/pyrlyn/README.md](../logo/pyrlyn/README.md).

## Releasing

A release is a git tag: `git tag vX.Y.Z && git push origin vX.Y.Z`. Consumers then move their
pin, as described in [[Usage#Updating]].
