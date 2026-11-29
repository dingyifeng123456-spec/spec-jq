// L56-walk: transform descendants before applying the filter to their parent.

import { evaluate } from '../core/eval.js';
import { defineBuiltin } from '../core/registry.js';
import { isObject, newObject } from '../core/value.js';

function* descend(value, filter) {
  let transformed = value;
  if (Array.isArray(value)) {
    transformed = [];
    for (const child of value) {
      for (const result of walk(child, filter)) transformed.push(result);
    }
  } else if (isObject(value)) {
    transformed = newObject();
    for (const [key, child] of Object.entries(value)) {
      const iterator = walk(child, filter);
      const first = iterator.next();
      iterator.return?.();
      if (!first.done) transformed[key] = first.value;
    }
  }
  yield* evaluate(filter.node, transformed, filter.env);
}

function* walk(input, filter) {
  yield* descend(input, filter);
}

defineBuiltin({ name: 'walk', arity: 1, gen: (input, [filter]) => walk(input, filter) });
