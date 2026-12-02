# jstransformer-civet

[Civet](https://civet.dev) as a [jstransformer](https://github.com/jstransformers/jstransformer),
which makes it the `:civet` filter in [Pug](https://pugjs.org) templates and
usable anywhere else jstransformers are accepted.

Civet is a superset of TypeScript with indentation syntax, pattern matching
and pipe operators. This package is the same eight lines as
`jstransformer-coffee-script`, pointed at Civet's compiler.

## Install

```sh
npm install --save-dev jstransformer-civet @danielx/civet
```

`@danielx/civet` is a peer dependency so that you choose the Civet version.
Civet is pre-1.0 and minor releases have changed syntax; pin it.

## Use as a Pug filter

```pug
script
  :civet
    greet := (name: string) => `hi ${name}`
    console.log greet("world")
```

renders

```html
<script>const greet = (name) => `hi ${name}`
console.log(greet("world"))</script>
```

Types are stripped by default (`js: true`) so the output can go straight into
a `<script>`. Filter attributes are passed to Civet as compile options, so
`:civet(js=false)` emits TypeScript instead:

```pug
script(type="text/typescript")
  :civet(js=false)
    typed := (n: number): number => n * 2
```

Any other [Civet compile option](https://civet.dev/reference) can be passed
the same way.

## Use directly

```js
const transformer = require('jstransformer')(require('jstransformer-civet'));

transformer.render('x := 1').body;              // 'const x = 1'
transformer.render('x: number := 1', { js: false }).body;
await transformer.renderAsync('x := 1');        // same, asynchronously
```

`render` compiles synchronously (Civet's `sync: true`), which disables
Civet's worker `threads` and lets `comptime` blocks return only plain values.
Neither matters for template-sized code. `renderAsync` has no such limits.

## Testing

```sh
npm install
npm test
```

`test/transformer.js` exercises the transformer through the jstransformer
wrapper; `test/pug.js` renders `:civet` blocks inside a Pug template. Pug's
resolution of the filter by package name (`require('jstransformer-civet')`
from inside `pug-filters`) cannot be tested from inside this repo, so it was
checked in a separate consumer directory with Civet 0.11.17, Pug 3.0.4 and
Node 26. If you develop against a local checkout with `npm install ../jstransformer-civet`,
note that Node resolves the peer dependency from the package's real path, so
run `npm install` in this repo first.

## License

MIT
