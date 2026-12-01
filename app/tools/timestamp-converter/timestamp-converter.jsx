'use client';

import { useState } from 'react';
import CopyButton from '../_components/copy-button';
import { parseTimestamp, unixSeconds } from './convert.mjs';

const formats = {
  seconds: { label: 'Unix seconds', example: '1704067200.123', help: 'Enter Unix seconds with up to three decimal places.' },
  milliseconds: { label: 'Unix milliseconds', example: '1704067200123', help: 'Enter Unix milliseconds as a whole number.' },
  date: { label: 'ISO 8601 date and time', example: '2024-01-01T00:00:00.123Z', help: 'Include Z for UTC or an offset such as -05:00.' },
};

export default function TimestampConverter() {
  const [mode, setMode] = useState('seconds');
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  function clearResult() {
    setResult(null);
    setError('');
  }

  function convert(event) {
    event.preventDefault();
    const date = parseTimestamp(input, mode);
    if (!date) {
      setError('Enter a valid ' + formats[mode].label.toLowerCase() + ' value within the supported date range.');
      return;
    }

    const local = new Intl.DateTimeFormat(undefined, {
      year: 'numeric', month: 'short', day: 'numeric', era: 'short',
      hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3,
      timeZoneName: 'shortOffset',
    });
    const iso = date.toISOString();
    setResult([
      ['UTC', iso.replace('T', ' ').replace(/Z$/, ' UTC')],
      ['Local time', local.format(date)],
      ['ISO 8601', iso],
      ['Unix seconds', unixSeconds(date)],
      ['Unix milliseconds', String(date.getTime())],
    ]);
    setError('');
  }

  return (
    <section className="section randomizer-workspace" aria-label="Timestamp converter workspace">
      <form className="contact-panel contact-form randomizer-form" onSubmit={convert}>
        <label>
          <span>Input format</span>
          <select value={mode} onChange={event => {
            setMode(event.target.value);
            setInput('');
            clearResult();
          }}>
            {Object.entries(formats).map(([id, format]) => <option key={id} value={id}>{format.label}</option>)}
          </select>
        </label>
        <label>
          <span>{formats[mode].label}</span>
          <input type="text" value={input} spellCheck={false} autoComplete="off"
            placeholder={formats[mode].example} aria-describedby="timestamp-help" aria-invalid={!!error}
            onChange={event => {
              setInput(event.target.value);
              clearResult();
            }} />
        </label>
        <p className="randomizer-note" id="timestamp-help">{formats[mode].help}</p>
        <button className="primary-action" type="submit" disabled={!input.trim()}>Convert</button>
        {error && <p className="tool-error" role="alert">{error}</p>}
      </form>
      <section className="response-card randomizer-results" aria-labelledby="timestamp-results">
        <h2 id="timestamp-results">Results</h2>
        {result ? (
          <div className="number-outputs" key={result[2][1]}>
            {result.map(([label, value]) => (
              <div className="number-output" key={label}>
                <h3>{label}</h3>
                <code className="number-value">{value}</code>
                <CopyButton value={value} label={`Copy ${label}`} />
              </div>
            ))}
          </div>
        ) : <p>Enter a value to see its conversions.</p>}
        <span className="sr-only" role="status">{result && 'Timestamp converted.'}</span>
      </section>
    </section>
  );
}
