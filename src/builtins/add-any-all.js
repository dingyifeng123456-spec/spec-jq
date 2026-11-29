// L33-add-any-all: reductions and short-circuiting quantifiers.

import { JqError } from '../core/errors.js';
import { evaluate } from '../core/eval.js';
import { describe } from '../core/messages.js';
import { defineBuiltin } from '../core/registry.js';
import { isObject, truthy } from '../core/value.js';
import { add } from '../eval/additive.js';

function items(input) {
  if (Array.isArray(input) || isObject(input)) return Object.values(input);
  throw new JqError(`Cannot iterate over ${describe(input)}`);
}

function* addValues(input, args) {
  const values = args.length === 0 ? items(input) : evaluate(args[0].node, input, args[0].env);
  let result = null;
  for (const value of values) result = add(result, value);
  yield result;
}

function* quantified(input, args, wantAll) {
  const source = args.length < 2 ? items(input) : evaluate(args[0].node, input, args[0].env);
  const condition = args.length === 0 ? null : args[args.length - 1];
  for (const item of source) {
    const values = condition === null ? [item] : evaluate(condition.node, item, condition.env);
    for (const result of values) {
      if (truthy(result) !== wantAll) {
        yield !wantAll;
        return;
      }
    }
  }
  yield wantAll;
}

defineBuiltin({ name: 'add', arity: 0, gen: addValues });
defineBuiltin({ name: 'add', arity: 1, gen: addValues });
for (const name of ['any', 'all']) {
  const run = (input, args) => quantified(input, args, name === 'all');
  for (const arity of [0, 1, 2]) defineBuiltin({ name, arity, gen: run });
}
