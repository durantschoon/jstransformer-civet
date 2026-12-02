'use strict';

// A `:civet` block inside a Pug template. Pug normally finds the filter by
// requiring `jstransformer-civet` from its own location, which a package
// cannot do to itself from inside its repo, so this test hands Pug the same
// render function through the `filters` option. Resolution by name is
// covered by test/by-name.js, which packs and installs the package first.

const assert = require('node:assert/strict');
const pug = require('pug');
const transformer = require('jstransformer')(require('..'));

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

const html = pug.render(template, {
  filters: { civet: (text, options) => transformer.render(text, options).body },
});

assert.match(html, /<script>const greet = \(name\) =>/, 'the block becomes a <script> of JS');
assert.match(html, /const total = \[1, 2, 3\]\.reduce/, 'multi-line blocks compile whole');
assert.match(html, /const typed = \(n: number\): number/, 'js=false attribute passes through');
console.log('pug: 3 assertions pass');
