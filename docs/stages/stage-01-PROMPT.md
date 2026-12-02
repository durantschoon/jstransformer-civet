# Stage 01: close the by-name resolution gap with an integration test

Host: this Mac (Darwin), Node >= 18. Verified on Node 26.13.1 / npm 11.20.0.
Needs: npm with a warm cache for `pug@3.0.4` and `@danielx/civet@0.11.17`
(probe: `npm cache ls 2>/dev/null | grep -c pug` prints a non-zero count, or
network access is available for the first run).

Pinned revision: `main` at the commit that adds this prompt.

## Motivation (measured)

Pug finds a filter by package name. `node_modules/pug-filters/lib/run-filter.js:22-26`
calls `resolve.sync('jstransformer-' + name, { basedir: currentDirectory || process.cwd() })`
and falls back to `require.resolve('jstransformer-' + name)`. From inside this
repo, `require('jstransformer-civet')` cannot resolve to the repo itself, so
`test/pug.js` injects the filter through Pug's `filters` option instead
(`test/pug.js:3-8`). The by-name path, which is the entire point of the
package, was only ever proven by hand in a separate consumer directory
(`AGENTS.md`, "Known limit"; `README.md`, "Testing"). This stage makes that
proof repeatable.

## The change

Add `test/by-name.js`, a self-contained Node script with no test framework,
matching the style of the two existing tests (`'use strict'`, a header
comment explaining why the test exists, `node:assert/strict`, one
`console.log('by-name: N assertions pass')` at the end). It must:

1. Create a fresh temp directory with `fs.mkdtempSync` under `os.tmpdir()`.
2. Run `npm pack --pack-destination <tmp>` in the repo root (use
   `child_process.execFileSync` with `npm`; no shell string interpolation of
   paths). Assert exactly one `.tgz` was produced.
3. In the temp directory, write a minimal `package.json` (`{ "private": true }`),
   then run `npm install --no-audit --no-fund --no-package-lock --prefer-offline`
   with the tarball path, `pug@<version>` and `@danielx/civet@<version>`, where
   both versions are read from this repo's installed packages
   (`require('pug/package.json').version`, `require('@danielx/civet/package.json').version`)
   so the integration test pins what the unit tests already ran against.
4. Write `<tmp>/page.pug` containing a `:civet` block (use the same block as
   `test/pug.js`, including the `:civet(js=false)` second script) and render it
   with `pug.renderFile(<tmp>/page.pug)` **with no `filters` option**. The Pug
   used for rendering must be the one installed in the temp directory
   (`require(path.join(tmp, 'node_modules', 'pug'))`), not this repo's, so the
   resolution walks up from the temp directory and finds the packed tarball.
   `renderFile` passes the template's directory as `currentDirectory`, which is
   what makes `resolve.sync` look in `<tmp>/node_modules`.
5. Assert the same three things `test/pug.js` asserts (JS `<script>`, whole
   multi-line block compiled, `js=false` yields TypeScript), plus one more:
   that `require.resolve('jstransformer-civet', { paths: [tmp] })` points inside
   `<tmp>/node_modules`, not inside this repo.
6. Remove the temp directory in a `finally` block (`fs.rmSync(tmp, { recursive: true, force: true })`).
7. Guardrail 5: if `npm install` fails, the error message printed must say the
   test needs the two packages in the npm cache or network access. No skip, no
   silent pass.

Measure wall-clock time of `node test/by-name.js` three times with
`/usr/bin/time` after the cache is warm (the first run warms it). Then:

- If the median is under 30 seconds, add it to the `test` script in
  `package.json` as a third `&&` step.
- Otherwise add a separate script `"test:integration": "node test/by-name.js"`
  and leave `test` as it is.

Record all three timings and the decision in the REPORT.

Update the docs to match reality:

- `README.md`, "Testing" section: replace the sentence saying by-name
  resolution cannot be tested from inside this repo with a description of
  `test/by-name.js` (what it packs, installs and asserts) and how to run it.
  Keep the note about developing against a local checkout.
- `AGENTS.md`: update the "Gates" bullet (assertion count, file list, and the
  script name if `test:integration` was chosen) and rewrite the "Known limit"
  bullet to say the gap is now closed by `test/by-name.js`.

## Ground rules

- All rules in `AGENTS.md` apply. In particular: no new runtime or dev
  dependencies, no test framework, no build step. `@danielx/civet` stays a peer
  dependency. `files` in `package.json` stays `["index.js"]`.
- Do not touch `index.js`, `test/transformer.js` or `test/pug.js`.
- Do not publish, do not create a GitHub repo. Attempt `git push` once at the
  end and expect it to fail; say so in the report.
- Use `execFileSync` with argument arrays for every subprocess. Never build a
  shell command string from a path.
- Node 18 compatibility: use only APIs present in Node 18 (`fs.mkdtempSync`,
  `fs.rmSync`, `require.resolve` with `paths` are all fine).

## Allowed files

- `test/by-name.js` (new)
- `package.json` (the `scripts` block only)
- `README.md` (the "Testing" section only)
- `AGENTS.md` (the "Gates" and "Known limit" bullets only)
- `docs/stages/stage-01-REPORT.md` (new)

Anything else ⇒ Blocked protocol.

## Tests this stage must leave behind

- `test/by-name.js` with exactly the four assertions in step 5.

## Definition of Done

- `npm test` passes. If the integration test was wired into `test`, the
  output shows all three test files' summary lines. If not, `npm run
  test:integration` also passes.
- `npm pack --dry-run` lists exactly `LICENSE`, `README.md`, `index.js`,
  `package.json` (4 files).
- `git status` is clean after the commit; no temp directories remain under
  `os.tmpdir()` from the test runs (check with `ls $TMPDIR | grep -i civet`
  or whatever prefix you chose for `mkdtempSync`).
- The REPORT records: Node and npm versions, the three timings, the wiring
  decision, exact commands run, the push attempt and its failure.

## Commit

One commit, on your worktree branch, with exactly this subject:

```
test: prove Pug resolves jstransformer-civet by package name
```

Body: one paragraph on what the test does and the timing decision. End with
`Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

## Report

Write `docs/stages/stage-01-REPORT.md` with sections: Summary, Commands run
(exact, with toolchain versions), Timings and wiring decision, Deviations
(from this prompt; "none" if none), Open questions. Include it in the commit.

## Blocked protocol

If any premise above is false at the pinned revision (a cited line does not
say what this prompt claims, `npm pack` produces something other than four
files, the by-name resolution fails for a reason that is not a bug in the
test), or if the work needs a file outside the allowed list: stop, do not
improvise, write what you found in the REPORT under "Blocked", commit the
REPORT alone with subject `chore(stages): stage 01 blocked`, and return.
