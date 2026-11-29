// G05-indices: all overlapping occurrences of a string or array pattern.

import { defineBuiltin } from '../core/registry.js';
import { indexValue } from '../eval/access.js';

function stringIndices(haystack, needle) {
  const text = Array.from(haystack);
  const pattern = Array.from(needle);
  const out = [];
  if (pattern.length === 0) return out;
  for (let i = 0; i + pattern.length <= text.length; i += 1) {
    if (pattern.every((part, j) => text[i + j] === part)) out.push(i);
  }
  return out;
}

export function indices(input, needle) {
  if (Array.isArray(input)) return indexValue(input, Array.isArray(needle) ? needle : [needle]);
  if (typeof input === 'string' && typeof needle === 'string') return stringIndices(input, needle);
  return indexValue(input, needle);
}

defineBuiltin({ name: 'indices', arity: 1, fn: indices });
