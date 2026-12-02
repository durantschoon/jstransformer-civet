# Stage 02 REPORT: GitHub Actions workflow running the gates on Node 18, 20 and 22

Branch: `stage-02` (worktree branch renamed from `worktree-agent-a7f76fec95b9dfb16`).
Base: `main` at `d9921ff` (`chore(stages): author stage 02 prompt (GitHub Actions workflow)`).

## Summary

Added `.github/workflows/test.yml` (36 lines): workflow `test`, triggered on
`push` to `main` and on every `pull_request`; top-level
`permissions: contents: read`; one job `test` on `ubuntu-latest` with
`strategy.fail-fast: false` and `matrix.node: [18, 20, 22]`. Steps in order:
`actions/checkout@v4`; `actions/setup-node@v4` (`node-version: ${{ matrix.node }}`,
`cache: npm`); `Upgrade npm to 10.x on Node 18` (`if: matrix.node == 18`,
`npm install -g npm@10`, with a two-line comment citing the measured npm 10.2.3
`ETARGET` failure and `README.md` "Testing"); `npm ci`; `npm test`;
`Package contains exactly four files` (`npm pack --dry-run --json | node -e '...'`,
prints the file list, exits 1 unless there are exactly 4 entries).

Updated the `AGENTS.md` "Gates" bullet with one sentence: "The same gates run
in GitHub Actions on Node 18, 20 and 22 via `.github/workflows/test.yml`."

Checklist echo:
- [x] Host is Darwin; Needs probe `python3 -c "import yaml"` exit 0 (PyYAML 6.0.2).
- [x] Premises checked at `d9921ff`: `engines.node` is `>=18`; `README.md`
      "Testing" names npm >= 10.8 and the npm 10.2.3 failure; `RESUME-HERE.md`
      records the Node 18 / npm 10.2.3 failure; `files` is `["index.js"]`;
      `package-lock.json` present (needed by `cache: npm` and `npm ci`).
      The `gh api .../actions/permissions` premise was not re-checked (not
      needed for local work; the coordinator owns the remote run).
- [x] Workflow added with the specified name, triggers, permissions, job,
      matrix, fail-fast and six steps in order.
- [x] `AGENTS.md` "Gates" bullet updated, nothing else in it touched.
- [x] PyYAML syntax check exits 0.
- [x] Step 6 pipeline passes as is, fails tampered (expect 5), restored.
- [x] `npm test` passes; `npm pack --dry-run` lists exactly the four files.
- [x] One commit, exact subject, this REPORT included.

## Commands run (exact, with versions)

Toolchain: macOS (Darwin), Node v26.13.1, npm 11.20.0, Python 3.12.0,
PyYAML 6.0.2.

```
uname -s                                   # Darwin
python3 -c "import yaml"                   # exit 0
npm ci                                     # setup in fresh worktree; "found 0 vulnerabilities"
npm test                                   # baseline
npm pack --dry-run                         # baseline
git branch -m stage-02
# wrote .github/workflows/test.yml
python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/test.yml'))"
npm pack --dry-run --json | node -e '<step 6 one-liner, as committed>'
sed -i '' 's/f.length !== 4/f.length !== 5/; s/expected 4 files/expected 5 files/' .github/workflows/test.yml
npm pack --dry-run --json | node -e '<step 6 one-liner, tampered to !== 5>'
cp <scratchpad>/test.yml.orig .github/workflows/test.yml   # restore
python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/test.yml'))"
# edited AGENTS.md "Gates" bullet
npm test                                   # final
npm pack --dry-run                         # final
```

### Gates, baseline (unmodified `d9921ff`) vs final

| Gate | Baseline | Final |
|------|----------|-------|
| `npm test` | pass, 11 assertions (4 + 3 + 4), 1.265 s total | pass, 11 assertions (4 + 3 + 4), 1.510 s total |
| `npm pack --dry-run` | 4 files: LICENSE, README.md, index.js, package.json | 4 files: LICENSE, README.md, index.js, package.json |

Baseline `npm test` output:

```
> jstransformer-civet@0.1.0 test
> node test/transformer.js && node test/pug.js && node test/by-name.js

transformer: 4 assertions pass
pug: 3 assertions pass
by-name: 4 assertions pass
npm test 2>&1  1.19s user 0.45s system 129% cpu 1.265 total
exit=0
```

Baseline `npm pack --dry-run` output:

```
npm notice
npm notice package: jstransformer-civet@0.1.0
npm notice Tarball Contents
npm notice 1.1kB LICENSE
npm notice 3.1kB README.md
npm notice 880B index.js
npm notice 814B package.json
npm notice Tarball Details
npm notice name: jstransformer-civet
npm notice version: 0.1.0
npm notice filename: jstransformer-civet-0.1.0.tgz
npm notice package size: 2.8 kB
npm notice unpacked size: 5.8 kB
npm notice shasum: 6fc95b88b8828fe0cfcac55f882408e1a4ba4e80
npm notice integrity: sha512-J4wLyGOelCRcd[...]VA14uhBGYbxpQ==
npm notice total files: 4
npm notice
jstransformer-civet-0.1.0.tgz
```

Final `npm test` output:

```
> jstransformer-civet@0.1.0 test
> node test/transformer.js && node test/pug.js && node test/by-name.js

transformer: 4 assertions pass
pug: 3 assertions pass
by-name: 4 assertions pass
npm test 2>&1  1.20s user 0.49s system 112% cpu 1.510 total
exit=0
```

Final `npm pack --dry-run` (file lines; `.github/` does not appear):

```
npm notice 1.1kB LICENSE
npm notice 3.1kB README.md
npm notice 880B index.js
npm notice 814B package.json
npm notice total files: 4
```

### `git diff d9921ff --stat` (before adding this REPORT)

```
 .github/workflows/test.yml | 36 ++++++++++++++++++++++++++++++++++++
 AGENTS.md                  |  4 +++-
```

Plus `docs/stages/stage-02-REPORT.md` (this file) in the same commit.

## Validation

PyYAML syntax check (run after writing the file, and again after restoring
from the tampered state):

```
$ python3 -c "import yaml,sys; yaml.safe_load(open('.github/workflows/test.yml'))"; echo "pyyaml exit=$?"
pyyaml exit=0
```

Step 6 pipeline as committed (expect pass):

```
$ npm pack --dry-run --json | node -e 'const f = JSON.parse(require("fs").readFileSync(0, "utf8"))[0].files.map((e) => e.path); console.log(f.join("\n")); if (f.length !== 4) { console.error("expected 4 files, got " + f.length); process.exit(1); }'; echo "exit=$?"
LICENSE
README.md
index.js
package.json
exit=0
```

Step 6 tampered in `.github/workflows/test.yml` with
`sed -i '' 's/f.length !== 4/f.length !== 5/; s/expected 4 files/expected 5 files/'`
(expect non-zero exit):

```
$ npm pack --dry-run --json | node -e 'const f = JSON.parse(require("fs").readFileSync(0, "utf8"))[0].files.map((e) => e.path); console.log(f.join("\n")); if (f.length !== 5) { console.error("expected 5 files, got " + f.length); process.exit(1); }'; echo "exit=$?"
LICENSE
README.md
index.js
package.json
expected 5 files, got 4
exit=1
```

Restored from a pre-tamper copy; afterwards `grep -c "!== 4"` = 1,
`grep -c "!== 5"` = 0, PyYAML exit 0. The tampered state was never committed.

## Deviations

1. The step 6 pipeline was run by pasting the one-liner into the shell
   (zsh, from the worktree root) rather than by extracting it from the YAML
   and running it with `bash -e`: the sandbox refused `bash <file>` in this
   worktree-isolated session. The pasted text is identical to the YAML
   `run:` value as PyYAML parses it (checked by printing
   `d['jobs']['test']['steps'][-1]['run']`).
2. The tampered command was likewise pasted with `!== 5` / `expected 5 files`,
   matching what the `sed` tamper wrote into the file (confirmed with
   `grep -n "!== 5"` on the tampered file), not read back from the file.
3. The step 6 `run:` uses a YAML folded scalar (`>-`) so the single-quoted
   JavaScript needs no YAML escaping; it is still one shell line.
4. Two short comments beyond the required npm one: a header comment naming
   what the workflow runs, and a one-line comment above step 6 naming the
   four expected files.
5. The `gh api .../actions/permissions` premise was not re-verified (remote
   state, not needed for the local change).
6. The "Push attempt" section cannot hold the push output: the push runs
   after the single commit, and recording it would need a second commit or
   an amend. Its exact output is in the executor's final message instead.

## Open questions

1. `actions/checkout@v4` and `actions/setup-node@v4` run on GitHub's Node 20
   action runtime, which GitHub has been deprecating in favour of Node 24
   (`@v5` of both actions). The prompt pins `@v4`; the first remote run may
   show a deprecation warning or a forced runtime switch. Not changed here.
2. Node 18 is past end of life; `ubuntu-latest` / `setup-node` may stop
   offering it or warn. If the Node 18 leg fails for that reason rather than
   a test failure, the `engines` claim (`>=18`) is the thing to revisit.
3. Node 22 has not been run locally on this Mac (only 26, 20 and 18 per
   earlier reports); the CI run is its first check.
4. `npm install -g npm@10` resolves to the newest 10.x at run time (unpinned
   within the major). It satisfies README's ">= 10.8" today.
5. PyYAML (YAML 1.1) loads the `on:` key as boolean `True`; this is a known
   quirk of local parsing only and does not affect GitHub, but it means the
   PyYAML check is syntax-only, not a schema check (no `actionlint` here).

## Push attempt

See the executor's final message to the coordinator: the push is attempted
after this commit, so its output cannot be recorded inside the commit
without a second commit, which the prompt forbids.
