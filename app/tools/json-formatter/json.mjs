function syntaxError(source, offset, message) {
  const lines = source.slice(0, offset).split(/\r\n|\r|\n/);
  const column = lines.at(-1).length + 1;
  return { error: `Line ${lines.length}, column ${column}. ${message}` };
}

const closing = { object: '}', array: ']' };

export function readJson(source) {
  const whitespace = /[ \t\r\n]*/y;
  const stringPrefix = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*/y;
  const primitive = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;
  const tokens = [];
  const stack = [{ kind: 'root', next: 'value' }];
  let index = 0;

  while (true) {
    whitespace.lastIndex = index;
    whitespace.exec(source);
    index = whitespace.lastIndex;
    const frame = stack.at(-1);
    const char = source[index];
    const fail = message => syntaxError(source, index, message);

    if (frame.kind === 'root' && frame.next === 'end') {
      return char === undefined ? { tokens } : fail('Unexpected text after the JSON value.');
    }

    if ((frame.next === 'first' || frame.next === 'end') && char === closing[frame.kind]) {
      tokens.push(char);
      stack.pop();
      index++;
      continue;
    }

    if (frame.next === 'end' || frame.next === 'colon') {
      const expected = frame.next === 'end' ? ',' : ':';
      if (char !== expected) return fail(`Expected "${expected}"${expected === ',' ? ` or "${closing[frame.kind]}"` : ''}.`);
      tokens.push(char);
      frame.next = expected === ',' && frame.kind === 'object' ? 'key' : 'value';
      index++;
      continue;
    }

    const needsKey = frame.next === 'key' || (frame.next === 'first' && frame.kind === 'object');
    if (needsKey && char !== '"') return fail('Expected a quoted property name.');

    if (char === '"') {
      stringPrefix.lastIndex = index;
      const [prefix] = stringPrefix.exec(source);
      index += prefix.length;
      if (source[index] !== '"') return fail('Invalid character, escape, or missing closing quote in a string.');
      tokens.push(prefix + '"');
      index++;
      frame.next = needsKey ? 'colon' : 'end';
      continue;
    }

    frame.next = 'end';
    if (char === '{' || char === '[') {
      tokens.push(char);
      stack.push({ kind: char === '{' ? 'object' : 'array', next: 'first' });
      index++;
      continue;
    }

    primitive.lastIndex = index;
    const token = primitive.exec(source)?.[0];
    if (!token) return fail('Expected a JSON value.');
    tokens.push(token);
    index += token.length;
  }
}

export function formatJson(tokens, indent) {
  if (indent === 0) return tokens.join('');

  const parts = [];
  let depth = 0;
  const newline = () => '\n' + ' '.repeat(depth * indent);
  tokens.forEach((token, index) => {
    if (token === '{' || token === '[') {
      depth++;
      parts.push(token);
      const next = tokens[index + 1];
      if (next !== '}' && next !== ']') parts.push(newline());
    } else if (token === '}' || token === ']') {
      depth--;
      const previous = tokens[index - 1];
      if (previous !== '{' && previous !== '[') parts.push(newline());
      parts.push(token);
    } else if (token === ',') {
      parts.push(',', newline());
    } else if (token === ':') {
      parts.push(': ');
    } else {
      parts.push(token);
    }
  });
  return parts.join('');
}
