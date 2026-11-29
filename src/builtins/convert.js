// L48-convert: jq's text, number and boolean conversions.

import { dump } from '../core/dump.js';
import { typeError } from '../core/messages.js';
import { defineBuiltin } from '../core/registry.js';

const NUMBER_TEXT = /^[+-]?(?:(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|infinity|inf|nan)$/i;

function toNumber(input) {
  if (typeof input === 'number') return input;
  if (typeof input === 'string' && NUMBER_TEXT.test(input)) {
    const text = input;
    if (/^[+-]?(?:inf|Infinity)$/i.test(text)) return text[0] === '-' ? -Infinity : Infinity;
    if (/^[+-]?nan$/i.test(text)) return NaN;
    return Number(text);
  }
  throw typeError(input, 'cannot be parsed as a number');
}

function toBoolean(input) {
  if (typeof input === 'boolean') return input;
  if (input === 'true') return true;
  if (input === 'false') return false;
  throw typeError(input, 'cannot be parsed as a boolean');
}

defineBuiltin({ name: 'tostring', arity: 0, fn: (input) => typeof input === 'string' ? input : dump(input) });
defineBuiltin({ name: 'tojson', arity: 0, fn: dump });
defineBuiltin({ name: 'tonumber', arity: 0, fn: toNumber });
defineBuiltin({ name: 'toboolean', arity: 0, fn: toBoolean });
