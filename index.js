'use strict';

// jstransformer for Civet (https://civet.dev): the same eight-line shape as
// jstransformer-coffee-script, which is what lets Pug pick it up as the
// `:civet` filter by package name.

const civet = require('@danielx/civet');

exports.name = 'civet';
exports.inputFormats = ['civet'];
exports.outputFormat = 'js';

// Pug filters call render() synchronously. `js: true` strips the types so the
// output can go straight into a <script>; it comes first so that filter
// attributes (`:civet(js=false)`) can override it and ask for TypeScript.
// `sync: true` comes last because a Promise is never acceptable here.
const withDefaults = (options, sync) => ({ js: true, ...options, sync });

exports.render = (str, options) => civet.compile(str, withDefaults(options, true));

exports.renderAsync = (str, options) => civet.compile(str, withDefaults(options, false));
