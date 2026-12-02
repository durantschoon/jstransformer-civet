# Stages

Delegated implementation in numbered stages, each with a PROMPT (what to do,
written and committed by the coordinator before launch) and a REPORT (what was
done, written by the executor). One global sequence: `stage-01`, `stage-02`, ...
Stage numbers are reserved by committing the PROMPT to `main` first.

Read `AGENTS.md` at the repo root before any stage. Its rules bind every stage.

## Gates (discovered 2026-12-02)

| Gate | Command | Baseline |
|------|---------|----------|
| Full test suite | `npm test` | 11 assertions, about 1.3 s on Node 26.13.1 / npm 11.20.0 with a warm npm cache (stage 01; was 7 assertions, 0.5 s before it) |
| Package contents | `npm pack --dry-run` | exactly `LICENSE`, `README.md`, `index.js`, `package.json` |

There is no static check, no linter and no build step, by design (see
`AGENTS.md`, "Rules"). Do not add one.

## Guardrails (STOP-AND-ASK form)

Unifying principle: information, once obtained, is never silently discarded.

1. **Scope.** The package is `index.js`, its tests and the README. A change
   that needs more than those files, a build step, TypeScript, a bundler or a
   lint framework ⇒ STOP and ask.
2. **Peer dependency.** `@danielx/civet` stays a peer dependency. Moving it ⇒
   STOP and ask.
3. **Option merge order** in `index.js` is `{ js: true, ...options, sync }` and
   is documented there. Changing it ⇒ STOP and ask.
4. **Publishing is human-only.** Never `npm publish`, never create the GitHub
   repo, never push. An executor's own push attempt is expected to fail.
5. **Environment assumptions get named.** A test that depends on the network,
   a cache or a toolchain version says so in a comment and fails with a
   message that names the missing thing, never with a silent pass or skip.
6. **Know what you don't know.** If a prompt's premise turns out false at the
   pinned revision, do not improvise around it ⇒ Blocked protocol.

## Coordinator practices

- Stage prompts land on `main` before launch (canonical text + number
  reservation).
- At most one in-flight stage touches any shared registration file
  (`package.json`, the `test` script).
- Executors attempt their own push and expect credential failure; the
  coordinator pushes and merges.
- Review = diff + independent gate rerun, never report-reading alone. The
  mechanical pass belongs to a fresh `stage-reviewer`; the coordinator still
  owns the verdict.
- Retro every 5 stages, plus whenever the user asks.
- Measurement procedures, not expected numbers: prompts say how to measure and
  which gate to satisfy, never pre-computed values.
- Verify before launch: re-read every `file:line` the prompt cites at the
  pinned revision.
- Reports record exact commands and toolchain versions; numbers copied from an
  earlier report are not current evidence.
