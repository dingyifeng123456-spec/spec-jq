// L55-flatten-reverse: iterative flattening avoids overflowing on deep arrays.

import { JqError } from '../core/errors.js';
import { evaluate } from '../core/eval.js';
import { describe } from '../core/messages.js';
import { builtinOf, defineBuiltin } from '../core/registry.js';
import { isObject } from '../core/value.js';
import { indexValue } from '../eval/access.js';
import { subtract } from '../eval/additive.js';
import { compare } from '../eval/compare.js';

function values(input) {
  if (Array.isArray(input) || isObject(input)) return Object.values(input);
  throw new JqError(`Cannot iterate over ${describe(input)}`);
}

function flatten(input, depth) {
  const result = [];
  const stack = [{ items: values(input), index: 0, depth }];
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.index === frame.items.length) {
      stack.pop();
      continue;
    }
    const item = frame.items[frame.index++];
    if (Array.isArray(item) && frame.depth !== 0) {
      stack.push({ items: item, index: 0, depth: subtract(frame.depth, 1) });
    } else result.push(item);
  }
  return result;
}

function* flattenWithDepth(input, [argument]) {
  for (const depth of evaluate(argument.node, input, argument.env)) {
    if (compare(depth, 0) < 0) throw new JqError('flatten depth must not be negative');
    yield flatten(input, depth);
  }
}

function reverse(input) {
  const size = builtinOf('length', 0).fn(input);
  const out = [];
  for (let index = size - 1; index >= 0; index -= 1) out.push(indexValue(input, index));
  return out;
}

defineBuiltin({ name: 'flatten', arity: 0, fn: (input) => flatten(input, -1) });
defineBuiltin({ name: 'flatten', arity: 1, gen: flattenWithDepth });
defineBuiltin({ name: 'reverse', arity: 0, fn: reverse });
