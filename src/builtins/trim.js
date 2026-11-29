// L51-trim: jq uses the Unicode White_Space property, including U+0085.

import { JqError } from '../core/errors.js';
import { defineBuiltin } from '../core/registry.js';

const SPACE = '[\u0009-\u000d\u0020\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000]';
const LEFT = new RegExp(`^${SPACE}+`, 'u');
const RIGHT = new RegExp(`${SPACE}+$`, 'u');

function trim(input, left, right) {
  if (typeof input !== 'string') throw new JqError('trim input must be a string');
  let result = input;
  if (left) result = result.replace(LEFT, '');
  if (right) result = result.replace(RIGHT, '');
  return result;
}

defineBuiltin({ name: 'trim', arity: 0, fn: (input) => trim(input, true, true) });
defineBuiltin({ name: 'ltrim', arity: 0, fn: (input) => trim(input, true, false) });
defineBuiltin({ name: 'rtrim', arity: 0, fn: (input) => trim(input, false, true) });
