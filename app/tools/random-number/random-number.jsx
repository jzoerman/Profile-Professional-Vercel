'use client';

import { useState } from 'react';

const generators = [
  { id: 'range', label: 'Integer in a range' },
  { id: 'guid', label: 'GUID (UUID v4)' },
  { id: 'bytes', label: 'Byte array' },
  { id: 'uint32', label: 'Unsigned 32-bit integer' },
];

const maxBytes = 1024;

function integerInRange(lower, upper) {
  const start = BigInt(lower);
  const size = BigInt(upper) - start + 1n;
  const sampleSpace = 1n << 64n;
  const limit = sampleSpace - sampleSpace % size;
  const words = new Uint32Array(2);
  let sample;
  // Reject the incomplete final interval to keep every result equally likely.
  do {
    globalThis.crypto.getRandomValues(words);
    sample = (BigInt(words[0]) << 32n) | BigInt(words[1]);
  } while (sample >= limit);
  return (start + sample % size).toString();
}

function hex(value, digits) {
  return '0x' + value.toString(16).padStart(digits, '0');
}

function generateValues(mode, lower, upper, byteCount) {
  switch (mode) {
    case 'range':
      return [{ label: 'Number', value: integerInRange(lower, upper) }];
    case 'guid':
      return [{ label: 'GUID', value: globalThis.crypto.randomUUID() }];
    case 'bytes': {
      const bytes = globalThis.crypto.getRandomValues(new Uint8Array(byteCount));
      return [
        { label: 'Decimal', value: '[' + bytes.join(', ') + ']' },
        { label: 'Hex', value: '[' + Array.from(bytes, byte => hex(byte, 2)).join(', ') + ']' },
      ];
    }
    case 'uint32': {
      const [value] = globalThis.crypto.getRandomValues(new Uint32Array(1));
      return [
        { label: 'Decimal', value: String(value) },
        { label: 'Hex', value: hex(value, 8) },
      ];
    }
  }
}

function Results({ outputs, animate }) {
  const [copyStatus, setCopyStatus] = useState('');

  async function copy({ label, value }) {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus(label + ' copied.');
    } catch {
      setCopyStatus('Select the result to copy it manually.');
    }
  }

  return (
    <div className={animate ? 'number-outputs randomizer-reveal' : 'number-outputs'}>
      {outputs.map(output => (
        <div className="number-output" key={output.label}>
          <h3>{output.label}</h3>
          <code className="number-value">{output.value}</code>
          <button type="button" className="randomizer-secondary" onClick={() => copy(output)}>
            Copy {output.label === 'GUID' ? 'GUID' : output.label.toLowerCase()}
          </button>
        </div>
      ))}
      <p role="status">{copyStatus}</p>
    </div>
  );
}

export default function RandomNumber() {
  const [mode, setMode] = useState('range');
  const [minimum, setMinimum] = useState('1');
  const [maximum, setMaximum] = useState('100');
  const [byteCount, setByteCount] = useState('16');
  const [instant, setInstant] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const lower = Number(minimum);
  const upper = Number(maximum);
  const bytes = Number(byteCount);
  const validRange = minimum !== '' && maximum !== '' &&
    Number.isSafeInteger(lower) && Number.isSafeInteger(upper) && lower <= upper;
  const validBytes = Number.isInteger(bytes) && bytes >= 1 && bytes <= maxBytes;
  const canGenerate = mode === 'range' ? validRange : mode === 'bytes' ? validBytes : true;

  function update(setter, value) {
    setter(value);
    setResult(null);
    setError('');
  }

  function generate(event) {
    event.preventDefault();
    if (!canGenerate) return;
    if (mode === 'guid' && !globalThis.crypto?.randomUUID) {
      setError('GUID generation requires HTTPS or localhost.');
      return;
    }
    try {
      setResult({
        outputs: generateValues(mode, lower, upper, bytes),
        animate: mode === 'range' && !instant,
        revision: (result?.revision ?? 0) + 1,
      });
      setError('');
    } catch {
      setError('Secure random generation is unavailable in this browser.');
    }
  }

  return (
    <section className="section randomizer-workspace" aria-label="Random Number generator">
      <form className="contact-panel contact-form randomizer-form" onSubmit={generate}>
        <label>
          <span>Generator</span>
          <select value={mode} onChange={event => update(setMode, event.target.value)}>
            {generators.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
          </select>
        </label>
        {mode === 'range' && (
          <>
            <div className="form-grid">
              <label>
                <span>Minimum (A)</span>
                <input type="number" step="1" required value={minimum} aria-describedby="number-range-help"
                  onChange={event => update(setMinimum, event.target.value)} />
              </label>
              <label>
                <span>Maximum (B)</span>
                <input type="number" step="1" required value={maximum} aria-describedby="number-range-help"
                  onChange={event => update(setMaximum, event.target.value)} />
              </label>
            </div>
            <p className="randomizer-note" id="number-range-help">
              Both endpoints are included. Enter whole numbers within ±9,007,199,254,740,991, with the minimum at or below the maximum.
            </p>
            <label className="randomizer-instant">
              <input type="checkbox" checked={instant} onChange={event => setInstant(event.target.checked)} />
              Show results instantly
            </label>
          </>
        )}
        {mode === 'bytes' && (
          <>
            <label>
              <span>Byte count</span>
              <input type="number" min="1" max={maxBytes} step="1" required value={byteCount}
                aria-describedby="byte-count-help" onChange={event => update(setByteCount, event.target.value)} />
            </label>
            <p className="randomizer-note" id="byte-count-help">Enter 1–{maxBytes} bytes. Both formats show the same bytes.</p>
          </>
        )}
        <button className="primary-action" type="submit" disabled={!canGenerate}>
          {result ? 'Generate again' : 'Generate'}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <section className="response-card randomizer-results" aria-labelledby="number-result-title">
        <h2 id="number-result-title">Results</h2>
        {result ? <Results key={result.revision} outputs={result.outputs} animate={result.animate} /> :
          <p>Your results will appear here.</p>}
        <p className="sr-only" role="status">{result ? `Result ${result.revision} generated.` : ''}</p>
      </section>
    </section>
  );
}
