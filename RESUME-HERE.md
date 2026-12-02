# Resume here

State as of 2026-12-02(W). Read `AGENTS.md` first.

## Done
- Package, tests (7 assertions passing), README, MIT licence, first commit.
- `package.json` names `https://github.com/durantschoon/jstransformer-civet`
  as the repository. **That repo does not exist yet.**

## Next, in order; each needs Durant's go-ahead where marked
1. **Close the by-name test gap.** Add `test/by-name.js`: `npm pack` this
   package into a temp dir, `npm install` the tarball plus `pug` and
   `@danielx/civet` there, render a template with a `:civet` block through
   `pug.renderFile` with no `filters` option, assert the output. Wire it into
   `npm test` only if it runs in under about 30 seconds; otherwise as
   `npm run test:integration`.
2. **CI (optional).** A GitHub Actions workflow running `npm test` on Node 18,
   20 and 22. Only useful once the repo is on GitHub.
3. **Create the GitHub repo and push** (Durant):
   `gh repo create durantschoon/jstransformer-civet --public --source . --push`.
4. **Publish 0.1.0 to npm** (Durant): `npm publish` after `npm pack --dry-run`
   shows only `index.js`, `package.json`, `README.md`, `LICENSE`.
5. **Ask Civet to list it** under integrations in its README
   (https://github.com/DanielXMoore/Civet), next to the Gulp and Jest entries.
   A one-paragraph PR. Optional later: offer transfer to the `jstransformers`
   GitHub organisation.

## Open questions
- Should `inputFormats` also accept `civ`? Civet's own file extension is
  `.civet`; leave as is unless a consumer asks.
- Source maps: Civet can return `{ code, sourceMap }` when `sourceMap` is set.
  jstransformer has no standard slot for them in a Pug filter. Not needed for
  the first release.
