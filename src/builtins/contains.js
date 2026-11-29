// G04-contains: jq's recursive containment relation. Arrays match each item
// of the needle against any item of the haystack, without consuming matches.

import { JqError } from '../core/errors.js';
import { typeError2 } from '../core/messages.js';
import { defineBuiltin } from '../core/registry.js';
import { hasKey, typeOf } from '../core/value.js';

function child(stack, left, right, depth) {
  stack.push({ left, right, depth, kind: null, index: 0, candidate: 0, keys: null });
}

function advanceObject(frame, stack, result) {
  if (result === false) return false;
  if (result === true) frame.index += 1;
  if (frame.index === frame.keys.length) return true;
  const key = frame.keys[frame.index];
  if (!hasKey(frame.left, key)) return false;
  child(stack, frame.left[key], frame.right[key], frame.depth + 1);
  return undefined;
}

function advanceArray(frame, stack, result) {
  if (result === true) {
    frame.index += 1;
    frame.candidate = 0;
  } else if (result === false) frame.candidate += 1;
  if (frame.index === frame.right.length) return true;
  if (frame.candidate === frame.left.length) return false;
  child(stack, frame.left[frame.candidate], frame.right[frame.index], frame.depth + 1);
  return undefined;
}

export function containsValue(left, right) {
  if (typeOf(left) !== typeOf(right) || (typeof left === 'boolean' && left !== right)) {
    throw typeError2(left, right, 'cannot have their containment checked');
  }
  const stack = [];
  child(stack, left, right, 0);
  let result;
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    if (frame.kind === null) {
      if (frame.depth > 10000) throw new JqError('Containment check too deep');
      const kind = typeOf(frame.left);
      const other = typeOf(frame.right);
      if (kind !== other) result = false;
      else if (kind === 'string') result = frame.left.includes(frame.right);
      else if (kind !== 'array' && kind !== 'object') result = frame.left === frame.right;
      else {
        frame.kind = kind;
        if (kind === 'object') frame.keys = Object.keys(frame.right);
        result = undefined;
      }
      if (frame.kind === null) {
        stack.pop();
        continue;
      }
    }
    const outcome = frame.kind === 'array' ? advanceArray(frame, stack, result) : advanceObject(frame, stack, result);
    if (outcome === undefined) result = undefined;
    else {
      stack.pop();
      result = outcome;
    }
  }
  return result;
}

defineBuiltin({ name: 'contains', arity: 1, fn: containsValue });
