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
- **Published 0.1.0 to npm on 2026-12-02** (`npm publish --access public
  --auth-type=web`, after enabling 2FA on the account). npm staged it behind a
  `0.0.0-stage` stub for about a minute, then 0.1.0 became `latest`. Verified:
  4 files, shasum 6fc95b88..., and a fresh consumer `npm install
  jstransformer-civet @danielx/civet pug` renders a `:civet` block by name.

## Next, in order; each needs Durant's go-ahead where marked
1. **Ask Civet to list it** under integrations in its README
   (https://github.com/DanielXMoore/Civet), next to the Gulp and Jest entries.
   A one-paragraph PR. Optional later: offer transfer to the `jstransformers`
   GitHub organisation.

## Consumers
- Another of Durant's repos wants this package:
  `npm install --save-dev jstransformer-civet @danielx/civet` (run in THAT
  repo, not here; running an install of this package here makes it depend on
  itself, which happened once on 2026-12-02 and was reverted).

## Open questions
- No `v0.1.0` git tag yet; `git tag -a v0.1.0 7a3d55a`-ish on the published
  tree (the publish ran from `0c4694f`) and push it, if Durant wants tags.
- The `0.0.0-stage` stub npm created is still listed under versions. Leave
  it, or `npm deprecate jstransformer-civet@0.0.0-stage "npm staging stub"`.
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
