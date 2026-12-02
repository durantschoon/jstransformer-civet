# jstransformer-civet: notes for agents

An eight-line [jstransformer](https://github.com/jstransformers/jstransformer)
around `@danielx/civet`'s `compile()`, which makes Civet the `:civet` filter in
Pug. Small on purpose; keep it that way.

## Facts
- `index.js` is the whole package. Option merge order matters:
  `{ js: true, ...options, sync }`. `js: true` first so a template can override
  it with `:civet(js=false)`; `sync` last because Pug's `render` can never get
  a Promise.
- `@danielx/civet` is a **peer** dependency. Do not move it to `dependencies`;
  the user of the package chooses the Civet version. Civet is pre-1.0 and has
  changed syntax between minors.
- Gates: `npm test` (11 assertions: `test/transformer.js`, `test/pug.js`,
  `test/by-name.js`). Run it before every commit. `test/by-name.js` needs
  `pug` and `@danielx/civet` in the npm cache or network access. The same
  gates run in GitHub Actions on Node 18, 20 and 22 via
  `.github/workflows/test.yml`.
- Known limit, now closed: Pug's by-name resolution (`jstransformer-civet`
  looked up from inside `pug-filters`) is covered by `test/by-name.js`, which
  `npm pack`s this repo into a temp dir, installs it with Pug and Civet, and
  renders a `:civet` template there with no `filters` option.

## Rules
- Conventional commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`).
- **Never `npm publish`, never create the GitHub repo, never push** without
  Durant saying so in the session. Those are his to run or to authorize.
- Do not add a build step, TypeScript, a bundler or a lint framework. If a
  change needs more than `index.js`, two tests and the README, stop and ask.
- Keep `files` in `package.json` limited to `index.js`.

## Origin
Spun out of `~/Repos/si/bdlinks-viz-rpt` (`docs/VISION.md`, "A
`jstransformer-civet` would be small") on 2026-12-02(W); the frozen spike is
`~/Repos/AGENTS/jstransformer-civet-spike-2026-12-01/`.
