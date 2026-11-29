// L54-split-join: literal separator splitting and jq's add-based join.

import { dump } from '../core/dump.js';
import { JqError } from '../core/errors.js';
import { describe } from '../core/messages.js';
import { defineBuiltin } from '../core/registry.js';
import { isObject } from '../core/value.js';
import { add } from '../eval/additive.js';

function split(input, separator) {
  if (typeof input !== 'string' || typeof separator !== 'string') {
    throw new JqError('split input and separator must be strings');
  }
  if (separator === '') return Array.from(input);
  return input === '' ? [] : input.split(separator);
}

function join(input, separator) {
  if (!Array.isArray(input) && !isObject(input)) {
    throw new JqError(`Cannot iterate over ${describe(input)}`);
  }
  let result = null;
  for (const item of Object.values(input)) {
    const prefix = result === null ? '' : add(result, separator);
    const text = typeof item === 'boolean' || typeof item === 'number' ? dump(item) : item ?? '';
    result = add(prefix, text);
  }
  return result ?? '';
}

defineBuiltin({ name: 'split', arity: 1, fn: split });
defineBuiltin({ name: 'join', arity: 1, fn: join });
