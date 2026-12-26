package ci

import (
	"github.com/pyrlyn/ci/pipeline"
	shared "github.com/pyrlyn/ci/steps"
)

// Order: the workflow lint and the checks of the generated files, then the tests, then SonarCloud
// (sonarcloud.yml). A failed job stops the rest.
// A pull request starts CI once, when it is opened or marked ready for review; drafts and later
// pushes start nothing. Comment `/ci` or `run ci` on the pull request to run it for the last commit
// (ci-command.yml). GitHub does not count such a run on the pull request, so `manual-result` copies
// its result to the commit.
workflows: ci: {
	name: "CI"
	on: {
		push: branches: ["main"]
		pull_request: {
			branches: ["main"]
			types:    pipeline.#PullRequestTypes
		}
		workflow_dispatch: null
	}
	permissions: contents: "read"

	// A push gets its own group, so every commit on main gets a run. A pull request and the manual runs
	// on its branch share a group, so a new run replaces the old one.
	concurrency: pipeline.#Concurrency & {#push: "sha", "cancel-in-progress": "${{ github.event_name != 'push' }}"}
	jobs: {
		workflows: pipeline.#Generated & {#stopRun: true}
		dist: {
			if:                pipeline.#NotDraft
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": 10
			permissions: {
				contents: "read"
				actions:  "write" // stop the run when this job fails
			}
			steps: [{
				uses: shared.#Actions.checkout.ref
				with: "persist-credentials": false
			}, {
				uses: shared.#Actions.setupNode.ref
				with: "node-version": "26"
			}, {
				// Regenerates dist/ in memory and fails if the committed dist/ differs, a file in dist/ is
				// no longer produced, or an "exports"/"bin" target in package.json is missing.
				name: "dist/ is up to date"
				run:  "node build.mjs --check"
			}, {
				name: "Checksums match"
				run:  "sha256sum -c SHA256SUMS --quiet"
			}, {
				if:   "failure()"
				uses: pipeline.#Uses.stopRun
			}]
		}
		build: {
			needs:             ["workflows", "dist", "jactionlint"]
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": 15
			steps: [{
				uses: shared.#Actions.checkout.ref
				with: "persist-credentials": false
			}, {
				uses: shared.#Actions.setupNode.ref
				with: "node-version": "26"
			}, {
				name: "Tests"
				run:  "npm test"
			}, {
				name: "Import paths resolve to packed files"
				run: """
					npm pack --dry-run --json > "$RUNNER_TEMP/pack.json"
					node scripts/check-pack.mjs "$RUNNER_TEMP/pack.json"

					"""
			}]
		}

		// jactionlint (https://github.com/jdx/jactionlint) with .github/jactionlint.yaml (default
		// profile, `baseline: auto`). shellcheck comes from the runner image.
		jactionlint: {
			if:                pipeline.#NotDraft
			"runs-on":         "ubuntu-latest"
			"timeout-minutes": 10
			permissions: {
				contents: "read"
				actions:  "write" // stop the run when this job fails
			}
			steps: [{
				uses: shared.#Actions.checkout.ref
				with: "persist-credentials": false
			}, {
				uses: shared.#Actions.mise.ref
				with: {
					version:      "2026.12.10"
					install_args: "github:jdx/jactionlint@2.0.2"
				}
			}, {
				run: "jactionlint --color"
			}, {
				if:   "failure()"
				uses: pipeline.#Uses.stopRun
			}]
		}
		sonar: {
			needs: "build"
			permissions: contents: "read"
			uses: "./.github/workflows/sonarcloud.yml"
			secrets: SONAR_TOKEN: "${{ secrets.SONAR_TOKEN }}"
		}
		"manual-result": pipeline.#ManualResult & {needs: ["workflows", "dist", "jactionlint", "build", "sonar"]}
	}
}
