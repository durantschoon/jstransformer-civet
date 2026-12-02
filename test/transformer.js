'use strict';

// The transformer through the jstransformer wrapper, which is what Pug and
// every other jstransformer consumer call underneath.

const assert = require('node:assert/strict');
const transformer = require('jstransformer')(require('..'));

const js = transformer.render(
  'greet := (name: string) => `hi ${name}`\nconsole.log greet("x") |> String'
).body;
assert.match(js, /const greet = \(name\) =>/, 'types are stripped by default');
assert.match(js, /String\(/, 'the pipe operator compiles');

const ts = transformer.render('typed := (n: number): number => n * 2', { js: false }).body;
assert.match(ts, /\(n: number\): number/, 'js: false yields TypeScript');

transformer.renderAsync('x := 1').then((result) => {
  assert.match(result.body, /const x = 1/, 'the async path compiles');
  console.log('transformer: 4 assertions pass');
});
