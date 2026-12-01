'use client';

import { useState } from 'react';
import CopyButton from '../_components/copy-button';
import { formatJson, readJson } from './json.mjs';

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState(2);
  const [result, setResult] = useState(null);

  function run(action) {
    const { tokens, error } = readJson(input);
    if (error) {
      setResult({ error });
    } else if (action === 'validate') {
      setResult({ status: 'Valid JSON.' });
    } else {
      setResult({
        output: formatJson(tokens, action === 'minify' ? 0 : indent),
        status: action === 'minify' ? 'JSON minified.' : 'JSON formatted.',
        revision: (result?.revision ?? 0) + 1,
      });
    }
  }

  return (
    <section className="section randomizer-workspace" aria-label="JSON formatter workspace">
      <form className="contact-panel contact-form randomizer-form" onSubmit={event => {
        event.preventDefault();
        if (input.length) run('format');
      }}>
        <label>
          <span>JSON input</span>
          <textarea className="json-editor" spellCheck={false} autoComplete="off" value={input}
            placeholder={'{"message":"Hello"}'} aria-invalid={!!result?.error}
            aria-describedby={result?.error ? 'json-error' : undefined} onChange={event => {
              setInput(event.target.value);
              setResult(null);
            }} />
        </label>
        <label>
          <span>Indentation</span>
          <select value={indent} onChange={event => setIndent(Number(event.target.value))}>
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
          </select>
        </label>
        <div className="form-actions">
          <button className="primary-action" type="submit" disabled={!input.length}>Format</button>
          <button className="randomizer-secondary" type="button" disabled={!input.length} onClick={() => run('minify')}>Minify</button>
          <button className="randomizer-secondary" type="button" disabled={!input.length} onClick={() => run('validate')}>Validate</button>
        </div>
      </form>
      <section className="response-card randomizer-results" aria-labelledby="json-results">
        <h2 id="json-results">Result</h2>
        {!result && <p>Format, minify, or validate your JSON to see the result here.</p>}
        {result?.error && <p className="tool-error" id="json-error" role="alert">{result.error}</p>}
        <span role="status">{result?.status}</span>
        {result?.output !== undefined && (
          <div key={result.revision}>
            <pre className="number-value json-output" tabIndex={0} aria-label="JSON output"><code>{result.output}</code></pre>
            <CopyButton value={result.output} label="Copy JSON" />
          </div>
        )}
      </section>
    </section>
  );
}
