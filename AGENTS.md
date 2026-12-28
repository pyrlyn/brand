# @pyrlyn/brand

If an AGENTS.md or CLAUDE.md exists higher in the tree, follow it too. On conflict, ask the creator.

Zero-dependency token package. `node build.mjs` regenerates `dist/` from `base/tokens.json`. Product packs (the token CLI, the package manager, the coding agent) live in each product repo and extend this base. Do not edit `dist/` by hand. `node build.mjs --check` fails when `dist/` is stale, when a file in `dist/` is no longer produced, or when an `exports` or `bin` target is missing.

`npm test` runs Node's built-in test runner on the pure decisions in `build.mjs`, `bin/pyrlyn-brand-copy.mjs`, and `scripts/check-pack.mjs`. It also tests the site theme in `themes/landing/`, which is the source for every Pyrlyn site: components take props and import only files of this package. Importing the modules must not rewrite `dist/` or copy logos. Do not snapshot `dist/`.

`package.json` allows Node >= 18. CI uses Node 26, and the tests need Node >= 22.18 because they import TypeScript sources. The package has no dependencies. `import.meta.resolve` in `scripts/check-pack.mjs` needs Node >= 18.19.

## Commands

jactionlint and hk are pinned in `mise.toml`. `.github/jactionlint.yaml` applies the default profile and the
baseline `.github/jactionlint-baseline.json`. `hk.pkl` runs jactionlint as a pre-push hook:

```bash
mise x -- jactionlint                  # lint workflows, composite actions, dependabot.yml
mise x -- jactionlint --baseline-write # refresh the baseline after fixing findings
mise x -- hk install --mise            # install the pre-push hook once per clone
```

## Documentation

Docs and specs are kept in Obsidian format. The repository root is the vault (`.obsidian/`);
notes live in `docs/` and start from `docs/Home.md`.

- Every note starts with YAML frontmatter: `title` and `tags` (the repository name plus the note
  type: `moc`, `overview`, `architecture`, `module`, `guide`, `reference`, `spec`, `research` or
  `adr`).
- Link notes with wiki-links (`[[Note]]`, `[[Note#Heading]]`, `[[Note|text]]`) and embed with
  `![[file]]`. Use Markdown links only for URLs and for source files and folders.
- Every new note is linked from `docs/Home.md` or from a note it links to. No orphan notes and no
  broken wiki-links.
- `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, the changelog and the plan files stay plain GitHub
  Markdown.
- A change that alters behavior a note describes updates that note in the same pull request.

## CI workflows

`.github/workflows/*.yml` are generated from the CUE package in `ci/cue`, which takes the shared
rules from [pyrlyn/ci](https://github.com/pyrlyn/ci). Edit the CUE, never the YAML:

```bash
bash ci/cue/gen.sh         # write the workflows
bash ci/cue/gen.sh check   # what CI checks
bash ci/cue/gen.sh update  # take the newest pyrlyn/ci, then write them
```
