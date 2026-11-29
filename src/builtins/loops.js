// L37-loops: lazy, depth-first loops. An explicit stack keeps long jq loops
// from overflowing JavaScript's call stack.

import { evaluate } from '../core/eval.js';
import { defineBuiltin } from '../core/registry.js';
import { truthy } from '../core/value.js';

function conditionFrame(value, condition) {
  return { value, conditions: evaluate(condition.node, value, condition.env)[Symbol.iterator](), updates: null };
}

function* loop(input, [condition, update], until) {
  const frames = [conditionFrame(input, condition)];
  try {
    while (frames.length > 0) {
      const frame = frames[frames.length - 1];
      if (frame.updates !== null) {
        const next = frame.updates.next();
        if (next.done) frame.updates = null;
        else frames.push(conditionFrame(next.value, condition));
        continue;
      }
      const test = frame.conditions.next();
      if (test.done) {
        frames.pop();
        continue;
      }
      const matched = truthy(test.value);
      if (until ? !matched : matched) {
        if (!until) yield frame.value;
        frame.updates = evaluate(update.node, frame.value, update.env)[Symbol.iterator]();
      } else if (until) yield frame.value;
    }
  } finally {
    for (const frame of frames) {
      frame.conditions.return?.();
      frame.updates?.return?.();
    }
  }
}

function* repeat(input, [filter]) {
  while (true) yield* evaluate(filter.node, input, filter.env);
}

defineBuiltin({ name: 'while', arity: 2, gen: (input, args) => loop(input, args, false) });
defineBuiltin({ name: 'until', arity: 2, gen: (input, args) => loop(input, args, true) });
defineBuiltin({ name: 'repeat', arity: 1, gen: repeat });
