# @pyrlyn/brand

Before changes, read the current
[Pyrlyn organization policy](https://github.com/pyrlyn/.github/blob/main/docs/Home.md),
including the Markdown filename rule. Apply only
[engineering profiles](https://github.com/pyrlyn/.github/blob/main/docs/profiles/index.md)
relevant to this repository.

Follow more-specific project and nested agent instructions without silently waiving
mandatory organization safety or owner-approval rules. If applicable instructions conflict
or the canonical policy is unavailable for a policy-sensitive change, ask the maintainer.

If an AGENTS.md or CLAUDE.md exists higher in the tree, follow it too. On conflict, ask the creator.

Zero-dependency token package. `node build.mjs` regenerates `dist/` from `base/tokens.json`. Product packs (the token CLI, the package manager, the coding agent) live in each product repo and extend this base. Do not edit `dist/` by hand. `node build.mjs --check` fails when `dist/` is stale, when a file in `dist/` is no longer produced, or when an `exports` or `bin` target is missing.

`npm test` runs Node's built-in test runner on the pure decisions in `build.mjs`, `bin/pyrlyn-brand-copy.mjs`, and `scripts/check-pack.mjs`. It also tests the site theme in `themes/landing/`, which is the source for every Pyrlyn site: components take props and import only files of this package. Importing the modules must not rewrite `dist/` or copy logos. Do not snapshot `dist/`.

`package.json` allows Node >= 18. CI uses Node 26, and the tests need Node >= 22.18 because they import TypeScript sources. The package has no dependencies. `import.meta.resolve` in `scripts/check-pack.mjs` needs Node >= 18.19.

## Commands

arbitre and hk are pinned in `mise.toml`. `.github/arbitre.yaml` applies the default profile and the
baseline `.github/arbitre-baseline.json`. `hk.pkl` runs arbitre as a pre-push hook:

```bash
mise x -- arbitre                  # lint workflows, composite actions, dependabot.yml
mise x -- arbitre --baseline-write # refresh the baseline after fixing findings
mise x -- hk install --mise            # install the pre-push hook once per clone
```

## Documentation

The repository root is the Obsidian vault (`.obsidian/`); notes live in `docs/` and start
from `docs/Home.md`. This vault uses internal wiki-links and embeds; use
Markdown links for external URLs and source files.
Follow the [organization Markdown vault rules](https://github.com/pyrlyn/.github/blob/main/docs/markdown-vault.md).

## CI workflows

The project-specific CUE definitions are in `ci/cue` and use [pyrlyn/ci](https://github.com/pyrlyn/ci).
Follow the [CUE-generated CI profile](https://github.com/pyrlyn/.github/blob/main/docs/profiles/ci-cue.md).
Use these actual generator commands:

```bash
bash ci/cue/gen.sh         # write the workflows
bash ci/cue/gen.sh check   # what CI checks
bash ci/cue/gen.sh update  # take the newest pyrlyn/ci, then write them
```
