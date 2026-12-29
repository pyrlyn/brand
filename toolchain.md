# Toolchain

| Program | How to install | Why here | Source |
| --- | --- | --- | --- |
| node | nodejs.org, or `actions/setup-node` in CI (Node 26) | Run `build.mjs`, `pyrlyn-brand-copy`, and the tests. `engines` allows Node >= 18; the tests need Node >= 22.18 | https://nodejs.org/ |
| npm | bundled with node | Run the scripts in `package.json`. The package declares no dependencies | https://github.com/npm/cli |
| arbitre | mise (`mise.toml` pins `github:jdx/arbitre` 3.2.0) | Lint the workflows (the `jactionlint` job in `ci.yml`, the pre-push hook and `mise x -- arbitre`) | https://github.com/jdx/arbitre |
| hk | mise (`mise.toml` pins 2.18.0) | Runs arbitre as a pre-push hook (`hk.pkl`) | https://github.com/jdx/hk |
| shellcheck | mise (`mise.toml` pins 0.12.0) | Checks `run:` scripts inside arbitre | https://github.com/koalaman/shellcheck |
| mise | brew | Pins arbitre, hk and shellcheck | https://github.com/jdx/mise |

No package-manager dependencies. `package.json` has `scripts` only.
