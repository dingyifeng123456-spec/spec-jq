// G05-indices: first and last occurrence of a pattern.

import { defineBuiltin } from '../core/registry.js';
import { indexValue } from '../eval/access.js';
import { indices } from './indices.js';

defineBuiltin({ name: 'index', arity: 1, fn: (input, pattern) => indexValue(indices(input, pattern), 0) });
defineBuiltin({ name: 'rindex', arity: 1, fn: (input, pattern) => indexValue(indices(input, pattern), -1) });
