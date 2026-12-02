# Resume here

State as of 2026-12-02(W). Read `AGENTS.md` first.

## Done
- Package, tests (11 assertions passing), README, MIT licence, first commit.
- Stage 01 (2026-12-02): `test/by-name.js` proves Pug resolves the filter by
  package name from a packed tarball. Wired into `npm test` (about 0.8 s with
  a warm npm cache). Prompt and report in `docs/stages/`. Verified on Node 26,
  20 and 18; on Node 18 only with npm >= 10.8 (the bundled npm 10.2.3 fails
  to resolve a transitive Babel package even online with a fresh cache).
- Stage 02 (2026-12-02): `.github/workflows/test.yml` runs `npm test` and a
  package-contents check on Node 18, 20 and 22. First run green on all three
  (run 46933690972); Node 18 passes because the workflow upgrades npm to 10.x.
- GitHub repo `durantschoon/jstransformer-civet` created 2026-12-02 and made
  **public** the same day; `main` is pushed and CI is green.
- Publish attempt 2026-12-02: `npm publish --access public` was refused with
  403 "Two-factor authentication ... is required". npm is logged in on this
  Mac as `durantschoon`; the tarball (4 files, 0.1.0) is correct. Nothing is
  on the registry yet (`npm view jstransformer-civet` is a 404).

## Next, in order; each needs Durant's go-ahead where marked
1. **Publish 0.1.0 to npm** (Durant, needs 2FA in the browser):
   `npm publish --access public --auth-type=web`, or `--otp=<code>`. Enable
   2FA on the npm account first if it is off. Then verify with
   `npm view jstransformer-civet version` and an install in a scratch dir.
2. **Ask Civet to list it** under integrations in its README
   (https://github.com/DanielXMoore/Civet), next to the Gulp and Jest entries.
   A one-paragraph PR. Optional later: offer transfer to the `jstransformers`
   GitHub organisation.

## Consumers
- Another of Durant's repos wants this package. Until it is on npm:
  `npm install --save-dev github:durantschoon/jstransformer-civet#9b2d394 @danielx/civet`
  (run in THAT repo, not here; running it here makes the package depend on
  itself, which happened once on 2026-12-02 and was reverted). After the
  publish, switch it to `npm install --save-dev jstransformer-civet @danielx/civet`.

## Open questions
- `actions/checkout` and `actions/setup-node` were bumped to `@v5` (Node 24
  runtime) right after stage 02 because the v4 run warned that Node 20 is
  deprecated. If the next CI run is red for that reason, revert to `@v4`.
- `npm test` now needs the npm cache or network (for `test/by-name.js`). If
  an offline run of the unit tests alone matters, split the scripts.
- Node 18 ships npm 10.2.3, which fails the install step. The README says
  "npm >= 10.8" (decided 2026-12-02); dropping Node 18 from `engines` is
  still open.
- Should `inputFormats` also accept `civ`? Civet's own file extension is
  `.civet`; leave as is unless a consumer asks.
- Source maps: Civet can return `{ code, sourceMap }` when `sourceMap` is set.
  jstransformer has no standard slot for them in a Pug filter. Not needed for
  the first release.
