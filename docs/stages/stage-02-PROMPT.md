# Stage 02: GitHub Actions workflow running the gates on Node 18, 20 and 22

Host: this Mac (Darwin). Needs: `python3 -c "import yaml"` succeeds (PyYAML
6.0.2 is installed; used only to syntax-check the workflow file locally).
`actionlint` and `act` are NOT installed; do not install anything.

Pinned revision: `main` at the commit that adds this prompt. The GitHub repo
`durantschoon/jstransformer-civet` exists (private) and Actions is enabled
(`gh api repos/durantschoon/jstransformer-civet/actions/permissions` reports
`enabled: true`). The coordinator, not you, pushes and watches the first run.

## Motivation (measured)

`package.json` declares `"engines": { "node": ">=18" }`. The suite has only
been run by hand on this Mac: Node 26.13.1, 20.17.0 and 18.19.0
(`RESUME-HERE.md`, "Done"; `docs/stages/stage-01-REPORT.md`). On Node 18 the
bundled npm 10.2.3 fails the install step inside `test/by-name.js` with
`ETARGET` on a transitive Babel package, even online with a fresh cache, while
npm 10.8.2 on the same Node 18 passes (`README.md`, "Testing", says
"npm >= 10.8"). A CI matrix makes the engines claim checked on every push and
pins down the npm requirement in one visible place.

## The change

Add `.github/workflows/test.yml`:

- `name: test`.
- Triggers: `push` to `main` and `pull_request` (any branch).
- One job `test`, `runs-on: ubuntu-latest`, `strategy.matrix.node: [18, 20, 22]`,
  `fail-fast: false` so one Node version's failure still shows the others.
- Steps, in order:
  1. `actions/checkout@v4`.
  2. `actions/setup-node@v4` with `node-version: ${{ matrix.node }}` and
     `cache: npm`.
  3. A step named `Upgrade npm to 10.x on Node 18`, `if: matrix.node == 18`,
     running `npm install -g npm@10`, with a YAML comment of one or two lines
     citing the measured npm 10.2.3 failure (see Motivation) and `README.md`
     "Testing".
  4. `npm ci`.
  5. `npm test`.
  6. A step named `Package contains exactly four files` that runs
     `npm pack --dry-run --json` and fails unless the tarball has exactly
     four entries. Use a single `node -e` one-liner reading the JSON from
     stdin (`npm pack --dry-run --json | node -e '...'`), no extra script
     file. Print the file list either way.
- Add `permissions: contents: read` at the workflow top level.
- Comments in the file are welcome but keep it under about 50 lines.

Validate locally: `python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/test.yml'))"`
exits 0. Also run step 6's pipeline by hand on this Mac and record its output
in the REPORT, once as is (expect pass) and once with the `files` check
tampered to expect 5 (expect a non-zero exit), then restore it. Do not commit
the tampered state.

Update `AGENTS.md`, "Gates" bullet: add one sentence saying the same gates
run in GitHub Actions on Node 18, 20 and 22 via `.github/workflows/test.yml`.

## Ground rules

- All rules in `AGENTS.md` apply. No new dependencies, no scripts added to
  `package.json`, `files` stays `["index.js"]`.
- Do not touch `index.js`, `test/*`, `README.md` or `package.json`.
- Do not push, do not publish. Attempt `git push` once at the end; with the
  worktree's credentials this may now succeed or fail. Either way record the
  exact output. If it succeeds, say which branch name reached the remote.
- No badge in the README this stage (the repo is private; the coordinator
  will decide when it goes public).

## Allowed files

- `.github/workflows/test.yml` (new)
- `AGENTS.md` (the "Gates" bullet only)
- `docs/stages/stage-02-REPORT.md` (new)

Anything else ⇒ Blocked protocol.

## Definition of Done

- `npm test` still passes locally (nothing in it changed; run it anyway).
- `npm pack --dry-run` still lists exactly `LICENSE`, `README.md`,
  `index.js`, `package.json`. The workflow directory must not appear.
- The PyYAML syntax check exits 0.
- Step 6's check passes as is and fails when tampered, as recorded.
- `git status` clean after the commit.

## Commit

One commit, exact subject:

```
ci: run the gates on Node 18, 20 and 22 with GitHub Actions
```

Body: one paragraph. End with a `Co-Authored-By:` trailer naming the model
you actually are, e.g. `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Report

`docs/stages/stage-02-REPORT.md` with: Summary, Commands run (exact, with
versions), Validation (PyYAML output, step 6 pass and tampered-fail output),
Deviations ("none" if none), Open questions, Push attempt.

## Blocked protocol

If a premise above is false at the pinned revision, or the work needs a file
outside the allowed list: stop, write what you found under "Blocked" in the
REPORT, commit the REPORT alone with subject `chore(stages): stage 02 blocked`,
and return.
