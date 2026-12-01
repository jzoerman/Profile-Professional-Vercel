'use client';

import { useEffect, useRef, useState } from 'react';

const examples = [
  { label: 'What’s for dinner?', entries: 'Tacos\nPizza\nCurry\nNoodles', count: '1' },
  { label: 'Who goes first?', entries: 'Alex\nJordan\nMorgan\nSam', count: '1' },
  { label: 'Pick three ideas', entries: 'Build a prototype\nSketch a layout\nInterview a user\nWrite a guide\nRun a demo', count: '3' },
];

function shuffled(entries) {
  const result = [...entries];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function GuidResult({ value }) {
  const [copyStatus, setCopyStatus] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopyStatus('GUID copied.');
    } catch {
      setCopyStatus('Copy failed. Select the GUID to copy it manually.');
    }
  }

  return (
    <>
      <code className="randomizer-guid">{value}</code>
      <button type="button" className="randomizer-secondary" onClick={copy}>Copy GUID</button>
      <p role="status">{copyStatus}</p>
    </>
  );
}

export default function Randomizer() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('pick');
  const [count, setCount] = useState('1');
  const [minimum, setMinimum] = useState('1');
  const [maximum, setMaximum] = useState('100');
  const [instant, setInstant] = useState(false);
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const [guidError, setGuidError] = useState('');
  const timer = useRef(null);
  const entries = input.split(/\r\n?|\n/).map(value => value.trim()).filter(Boolean);
  const quantity = Number(count);
  const validCount = Number.isInteger(quantity) && quantity >= 1 && quantity <= entries.length;
  const remaining = result?.remaining.length ?? 0;
  const isRange = mode === 'range';
  const isGuid = mode === 'guid';
  const lower = Number(minimum);
  const upper = Number(maximum);
  const rangeSize = upper - lower + 1;
  const validRange = minimum !== '' && maximum !== '' &&
    Number.isSafeInteger(lower) && Number.isSafeInteger(upper) &&
    Number.isSafeInteger(rangeSize) && rangeSize >= 1;
  const canDraw = isGuid || (isRange ? validRange : entries.length > 0 && (mode === 'shuffle' || validCount));

  useEffect(() => () => clearInterval(timer.current), []);

  function clearResult() {
    clearInterval(timer.current);
    setPreview(null);
    setResult(null);
    setGuidError('');
  }

  function draw(continuing = false) {
    if (isGuid) {
      if (!globalThis.crypto?.randomUUID) {
        setGuidError('GUID generation requires HTTPS or localhost.');
        return;
      }
      setResult({ values: [globalThis.crypto.randomUUID()], remaining: [] });
      return;
    }

    const pool = continuing ? result.remaining : entries;
    const amount = isRange || continuing ? 1 : mode === 'shuffle' ? pool.length : quantity;
    const randomNumber = () => lower + Math.floor(Math.random() * rangeSize);
    const ordered = isRange ? [randomNumber()] : shuffled(pool);
    const previous = continuing ? result.values : [];
    const next = {
      values: [...previous, ...ordered.slice(0, amount)],
      remaining: ordered.slice(amount),
      revealFrom: previous.length,
      animated: !instant && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      revision: (result?.revision ?? 0) + 1,
    };

    if (!next.animated) {
      setResult(next);
      return;
    }

    let frame = 0;
    setPreview(isRange ? randomNumber() : pool[0]);
    timer.current = setInterval(() => {
      frame++;
      if (frame === 5) {
        clearInterval(timer.current);
        setResult(next);
        setPreview(null);
      } else {
        setPreview(isRange ? randomNumber() : pool[frame % pool.length]);
      }
    }, 65);
  }

  return (
    <section className="section randomizer-workspace" aria-label="Randomizer workspace">
      <form className="contact-panel contact-form randomizer-form" onSubmit={event => {
        event.preventDefault();
        if (preview === null && canDraw) draw();
      }}>
        <label>
          <span>Mode</span>
          <select value={mode} onChange={event => {
            clearResult();
            setMode(event.target.value);
          }}>
            <option value="pick">Pick at random</option>
            <option value="shuffle">Shuffle list</option>
            <option value="range">Pick a number</option>
            <option value="guid">Generate a GUID</option>
          </select>
        </label>
        {isRange ? (
          <>
            <div className="form-grid">
              <label>
                <span>Minimum (A)</span>
                <input type="number" step="1" required aria-describedby="range-help" value={minimum} onChange={event => {
                  clearResult();
                  setMinimum(event.target.value);
                }} />
              </label>
              <label>
                <span>Maximum (B)</span>
                <input type="number" step="1" required aria-describedby="range-help" value={maximum} onChange={event => {
                  clearResult();
                  setMaximum(event.target.value);
                }} />
              </label>
            </div>
            <p className="randomizer-note" id="range-help">
              Both endpoints are included. Enter whole numbers with the minimum at or below the maximum.
            </p>
            {minimum !== '' && maximum !== '' && !validRange && lower <= upper &&
              <p className="randomizer-note">Enter whole numbers and keep both endpoints and the range size within 9,007,199,254,740,991.</p>}
          </>
        ) : !isGuid && (
          <>
            <label>
              <span>Entries</span>
              <textarea value={input} placeholder={'One entry per line\ne.g. Tacos\nPizza\nCurry'}
                aria-describedby="entry-count" onChange={event => {
                  clearResult();
                  setInput(event.target.value);
                }} />
            </label>
            <p className="randomizer-note" id="entry-count">
              {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
              {new Set(entries).size < entries.length && ' · Identical lines count as separate entries.'}
            </p>
            <div className="randomizer-examples">
              {examples.map(example => (
                <button type="button" className="randomizer-secondary" key={example.label} onClick={() => {
                  clearResult();
                  setInput(example.entries);
                  setMode('pick');
                  setCount(example.count);
                }}>{example.label}</button>
              ))}
            </div>
          </>
        )}
        {mode === 'pick' && (
          <label className="randomizer-count">
            <span>How many to pick?</span>
            <input type="number" min="1" max={Math.max(1, entries.length)} step="1" required value={count}
              onChange={event => setCount(event.target.value)} />
          </label>
        )}
        {!isGuid && (
          <label className="randomizer-instant">
            <input type="checkbox" checked={instant} onChange={event => setInstant(event.target.checked)} />
            Show results instantly
          </label>
        )}
        <button className="primary-action" disabled={preview !== null || !canDraw}>
          {isGuid ? 'Generate GUID' : mode === 'shuffle' ? (result ? 'Shuffle again' : 'Shuffle') : (result ? 'Pick again' : 'Pick')}
        </button>
        {guidError && <p className="randomizer-note" role="alert">{guidError}</p>}
        {mode === 'pick' && entries.length > 0 && !validCount &&
          <p className="randomizer-note">Enter a whole number from 1 to {entries.length}.</p>}
      </form>
      <section className="response-card randomizer-results" aria-labelledby="randomizer-results-title">
        <h2 id="randomizer-results-title">Results</h2>
        {preview !== null && <p className="randomizer-preview" aria-hidden="true">{preview}</p>}
        <div aria-live="polite" aria-atomic="true" aria-busy={preview !== null}>
          {!result && preview === null && <p>Your results will appear here.</p>}
          {result && isGuid && <GuidResult key={result.values[0]} value={result.values[0]} />}
          {result && !isGuid && preview === null && (
            <ol className="randomizer-list" key={result.revision}>
              {result.values.map((value, index) => (
                <li key={index}
                  className={result.animated && index >= result.revealFrom ? 'randomizer-reveal' : undefined}
                  style={{ '--reveal-delay': `${Math.min(Math.max(index - result.revealFrom, 0), 7) * 65}ms` }}>
                  {value}
                </li>
              ))}
            </ol>
          )}
          {result && mode === 'pick' && preview === null &&
            <p>{remaining ? `${remaining} remaining` : 'All entries drawn'}</p>}
        </div>
        {result && mode === 'pick' && <button type="button" className="randomizer-secondary"
          disabled={!remaining || preview !== null} onClick={() => draw(true)}>Draw another</button>}
      </section>
    </section>
  );
}
