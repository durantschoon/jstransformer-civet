# Stage 01 REPORT: close the by-name resolution gap with an integration test

Branch: `stage-01` (worktree branch renamed). Base: `ec12ac9`.

## Summary

Added `test/by-name.js`. It `npm pack`s this repo into a fresh
`os.tmpdir()/jstransformer-civet-by-name-XXXXXX` directory, writes
`{ "private": true }` there, installs the tarball plus `pug@3.0.4` and
`@danielx/civet@0.11.17` (versions read from this repo's installed packages)
with `--no-audit --no-fund --no-package-lock --prefer-offline`, writes
`page.pug` with the same `:civet` / `:civet(js=false)` block as `test/pug.js`,
and renders it with the temp directory's Pug via `renderFile` and no `filters`
option. Four assertions: JS `<script>`, whole multi-line block compiled,
`js=false` yields TypeScript, and `require.resolve('jstransformer-civet',
{ paths: [tmp] })` lands inside `<realpath(tmp)>/node_modules/` and not inside
this repo. The temp directory is removed in `finally`. An `npm install`
failure is rethrown with a message naming the two packages and "the npm cache,
or network access" (verified, see below). All subprocesses use
`execFileSync('npm', [args...])`.

Median warm run 0.76 s < 30 s, so the test is wired into `npm test` as a third
`&&` step. README "Testing" and the AGENTS.md "Gates" / "Known limit" bullets
updated.

Checklist echo:
- [x] Host: Darwin, Node v26.13.1 (>= 18). Needs probe `npm cache ls 2>/dev/null | grep -c pug` printed `44`, exit 0.
- [x] Cited lines verified: `node_modules/pug-filters/lib/run-filter.js:22-26` is the `resolve.sync('jstransformer-' + name, { basedir: currentDirectory || process.cwd() })` call with `require.resolve` fallback; `test/pug.js` injects through `filters`.
- [x] `test/by-name.js` steps 1-7.
- [x] Three warm timings, wiring decision.
- [x] README "Testing", AGENTS.md "Gates" and "Known limit".
- [x] `npm test` passes with three summary lines; `npm pack --dry-run` 4 files; no leftover temp dirs.
- [x] Push attempted once; failed (no remote).

## Commands run (exact, with toolchain versions)

Toolchain: Darwin, Node v26.13.1, npm 11.20.0. `os.tmpdir()` = `/tmp` (`TMPDIR=/tmp`; real path `/private/tmp`).

```
uname -s                                  # Darwin
node --version                            # v26.13.1
npm --version                             # 11.20.0
npm cache ls 2>/dev/null | grep -c pug    # 44
git branch -m stage-01
npm install                               # setup from lockfile; "found 0 vulnerabilities"; git status clean afterwards
sed -n '15,30p' node_modules/pug-filters/lib/run-filter.js
```

Baseline gates (unmodified `ec12ac9`):

```
$ time npm test

> jstransformer-civet@0.1.0 test
> node test/transformer.js && node test/pug.js

transformer: 4 assertions pass
pug: 3 assertions pass
npm test  0.36s user 0.06s system 105% cpu 0.405 total

$ npm pack --dry-run
npm notice 1.1kB LICENSE
npm notice 2.5kB README.md
npm notice 880B index.js
npm notice 790B package.json
...
npm notice total files: 4
```

Warm-up and measurement (see next section), then the failure-path check:

```
npm_config_offline=true npm_config_cache=<scratchpad>/empty-npm-cache node test/by-name.js
```

Output (exit 1, head):

```
Error: by-name: npm install failed in /tmp/jstransformer-civet-by-name-W0PupE. This test needs pug@3.0.4 and @danielx/civet@0.11.17 in the npm cache, or network access.
npm said:
npm error code ERESOLVE
npm error ERESOLVE unable to resolve dependency tree
...
```

`ls /tmp | grep -i civet` afterwards: no output (exit 1), so `finally` cleaned up on the failure path too. The scratchpad empty cache was deleted.

Final gates:

```
$ npm test

> jstransformer-civet@0.1.0 test
> node test/transformer.js && node test/pug.js && node test/by-name.js

transformer: 4 assertions pass
pug: 3 assertions pass
by-name: 4 assertions pass
(exit 0)

$ npm pack --dry-run
npm notice 1.1kB LICENSE
npm notice 2.9kB README.md
npm notice 880B index.js
npm notice 814B package.json
npm notice total files: 4

$ ls /tmp | grep -i civet
(no output, exit 1)
```

Baseline vs final: `npm test` 7 -> 11 assertions, pass -> pass. `npm pack --dry-run` 4 files -> 4 files (same names), pass -> pass.

Push attempt:

```
$ git push -u origin stage-01
fatal: 'origin' does not appear to be a git repository
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.
(exit 128)
```

`git diff ec12ac9 --stat` (tracked changes before adding the two new files; the commit adds `test/by-name.js` and this REPORT on top):

```
 AGENTS.md    | 13 +++++++------
 README.md    | 16 +++++++++++-----
 package.json |  2 +-
 3 files changed, 19 insertions(+), 12 deletions(-)
```

## Timings and wiring decision

Warm-up run: `/usr/bin/time -p node test/by-name.js` -> real 1.70 s (user 1.14, sys 0.59).

Measured runs, each `/usr/bin/time -p node test/by-name.js`:

| Run | real | user | sys |
|-----|------|------|-----|
| 1 | 0.78 s | 0.73 | 0.35 |
| 2 | 0.76 s | 0.71 | 0.34 |
| 3 | 0.75 s | 0.72 | 0.34 |

Median 0.76 s < 30 s. Decision: added to `test` as a third `&&` step:
`"test": "node test/transformer.js && node test/pug.js && node test/by-name.js"`.
No `test:integration` script.

## Deviations

1. Step 2 says "Assert exactly one `.tgz` was produced"; "Tests this stage
   must leave behind" says exactly the four assertions of step 5. Resolved by
   using `assert.equal` for the tarball count as a commented setup check and
   counting only the four step-5 assertions in the summary line
   (`by-name: 4 assertions pass`). AGENTS.md "Gates" therefore says 11.
2. The fourth assertion compares against `fs.realpathSync(tmp)`, not `tmp`,
   because on macOS `os.tmpdir()` is `/tmp`, a symlink to `/private/tmp`, and
   `require.resolve` returns real paths. Commented in the test.
3. The push was attempted before the commit rather than after, so its output
   could go into this REPORT within the single commit. There is no remote
   configured at all (`git remote -v` is empty), so the result is the same
   either way.
4. Commit trailer: the prompt says `Co-Authored-By: Claude Fable 5.1`; the
   executor is Claude Opus 5.5, and the session's attribution instruction
   specifies `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Used
   the accurate trailer.
5. `npm install` in the fresh worktree (setup, as instructed by the
   coordinator; not a deviation from the prompt, recorded for completeness).
   It left `package-lock.json` unchanged.

## Open questions

1. `test/pug.js`'s header comment still says "Resolution by name was verified
   separately in a consumer directory (see README, "Testing")", which is now
   stale: the README points at `test/by-name.js` instead. Not edited because
   the prompt forbids touching `test/pug.js`.
2. `docs/stages/README.md` "Gates" table still lists the baseline as 7
   assertions, about 0.5 s. Outside the allow-list; the coordinator may want
   to update it (now 11 assertions, roughly 1.2 s total with a warm cache).
3. `npm test` now needs the npm cache or network. A cold-cache, offline
   machine will fail `npm test` with the guardrail-5 message rather than pass
   the 7 unit assertions. Acceptable per the 30-second rule, but a
   coordinator may prefer the unit tests to remain runnable offline.
4. `execFileSync('npm', ...)` does not work on Windows without `shell: true`
   or `npm.cmd`. Host is Darwin and the prompt forbids shell strings, so left
   as is.
5. `RESUME-HERE.md` is now stale: line 6 says "tests (7 assertions passing)"
   and line 11 lists "Close the by-name test gap" as open next step 1. Not
   edited (outside the allow-list).
