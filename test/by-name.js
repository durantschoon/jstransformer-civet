'use strict';

// Pug finds a filter by package name: `pug-filters` calls
// `resolve.sync('jstransformer-' + name, { basedir: currentDirectory })`.
// From inside this repo that lookup can never find the repo itself, which is
// why test/pug.js passes the filter in through the `filters` option. This test
// closes that gap the way a real user would hit it: it packs this repo with
// `npm pack`, installs the tarball plus Pug and Civet into a fresh temp
// directory, and renders a template there with that directory's Pug and no
// `filters` option, so Pug has to resolve `jstransformer-civet` by name.
//
// Environment: needs `npm` on PATH, and either network access or
// `pug@<version>` and `@danielx/civet@<version>` (the versions installed in
// this repo) already in the npm cache. The install runs with
// `--prefer-offline`, so a warm cache makes it fast; without cache or network
// the test fails with a message saying so. It never skips.

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const repoRoot = path.resolve(__dirname, '..');
const pugVersion = require('pug/package.json').version;
const civetVersion = require('@danielx/civet/package.json').version;

// Same block as test/pug.js, including the `js=false` second script.
const template = `
section
  script
    :civet
      greet := (name: string) => \`hi \${name}\`
      total := [1, 2, 3].reduce (a, b) => a + b
      console.log greet("durant"), total
  script
    :civet(js=false)
      typed := (n: number): number => n * 2
`;

/** Run npm with an argument array (never a shell string) in `cwd`. */
const runNpm = (args, cwd) =>
  execFileSync('npm', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'jstransformer-civet-by-name-'));
try {
  // Pack this repo into the temp directory. Setup check, not one of the four
  // behavioural assertions counted below.
  runNpm(['pack', '--pack-destination', tmp], repoRoot);
  const tarballs = fs.readdirSync(tmp).filter((name) => name.endsWith('.tgz'));
  assert.equal(tarballs.length, 1, `npm pack should produce exactly one .tgz, got ${tarballs.join(', ')}`);
  const tarball = path.join(tmp, tarballs[0]);

  // A throwaway consumer project with the tarball, Pug and Civet installed.
  fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ private: true }) + '\n');
  try {
    runNpm(
      [
        'install', '--no-audit', '--no-fund', '--no-package-lock', '--prefer-offline',
        tarball, `pug@${pugVersion}`, `@danielx/civet@${civetVersion}`,
      ],
      tmp,
    );
  } catch (error) {
    throw new Error(
      `by-name: npm install failed in ${tmp}. This test needs pug@${pugVersion} and ` +
        `@danielx/civet@${civetVersion} in the npm cache, or network access.\n` +
        `npm said:\n${error.stderr || error.message}`,
    );
  }

  // Render with the temp directory's Pug and no `filters` option. renderFile
  // passes the template's directory as `currentDirectory`, so resolution walks
  // up from `tmp` and finds the packed tarball in `tmp/node_modules`.
  const pagePath = path.join(tmp, 'page.pug');
  fs.writeFileSync(pagePath, template);
  const consumerPug = require(path.join(tmp, 'node_modules', 'pug'));
  const html = consumerPug.renderFile(pagePath);

  assert.match(html, /<script>const greet = \(name\) =>/, 'the block becomes a <script> of JS');
  assert.match(html, /const total = \[1, 2, 3\]\.reduce/, 'multi-line blocks compile whole');
  assert.match(html, /const typed = \(n: number\): number/, 'js=false attribute passes through');

  // os.tmpdir() may be a symlink (macOS: /tmp -> /private/tmp); resolution
  // returns real paths, so compare against the real path of `tmp`.
  const resolved = require.resolve('jstransformer-civet', { paths: [tmp] });
  const consumerModules = path.join(fs.realpathSync(tmp), 'node_modules') + path.sep;
  assert.ok(
    resolved.startsWith(consumerModules) && !resolved.startsWith(repoRoot + path.sep),
    `jstransformer-civet should resolve inside ${consumerModules}, got ${resolved}`,
  );

  console.log('by-name: 4 assertions pass');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
