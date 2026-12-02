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
- Gates: `npm test` (7 assertions: `test/transformer.js`, `test/pug.js`).
  Run it before every commit.
- Known limit: Pug's by-name resolution (`require('jstransformer-civet')` from
  inside `pug-filters`) cannot be tested from inside this repo. It was proven
  in a separate consumer directory (Civet 0.11.17, Pug 3.0.4, Node 26). A test
  that does `npm pack` into a temp dir and installs it would close this gap.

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
