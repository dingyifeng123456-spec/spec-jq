// G04-contains: inside is the converse of contains.

import { defineBuiltin } from '../core/registry.js';
import { containsValue } from './contains.js';

defineBuiltin({ name: 'inside', arity: 1, fn: (input, container) => containsValue(container, input) });
