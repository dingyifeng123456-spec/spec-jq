// L57-formats: bare formats, format(name), and formatted interpolation.

import { dump } from '../core/dump.js';
import { JqError } from '../core/errors.js';
import { typeError } from '../core/messages.js';
import { defineBuiltin, defineFormat, defineNode, defineSyntax, formatOf } from '../core/registry.js';
import { parseTemplate, renderText } from './basics.js';

const HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&apos;', '"': '&quot;' };

function formatValue(input, name) {
  if (typeof name !== 'string') throw typeError(name, 'is not a valid format');
  const format = formatOf(name);
  if (format === undefined) throw new JqError(`${name} is not a valid format`);
  return format(input);
}

function decodeUri(input) {
  const text = renderText(input);
  try {
    return decodeURIComponent(text);
  } catch {
    throw typeError(text, 'is not a valid uri encoding');
  }
}

function parseFormat(p, token) {
  const format = { kind: 'Format', name: token.value };
  if (!p.at('string')) return format;
  return parseTemplate(p, p.next(), (node) => ({ kind: 'Pipe', left: node, right: format }));
}

defineSyntax('prefix', 'format', parseFormat);
defineNode('Format', (node, input) => [formatValue(input, node.name)]);
defineBuiltin({ name: 'format', arity: 1, fn: formatValue });
defineFormat('text', renderText);
defineFormat('json', dump);
defineFormat('html', (input) => renderText(input).replace(/[&<>'"]/g, (ch) => HTML[ch]));
defineFormat('uri', (input) => encodeURIComponent(renderText(input)).replace(/[!'()*]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`));
defineFormat('urid', decodeUri);
