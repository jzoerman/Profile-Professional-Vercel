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

export default function Randomizer() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('pick');
  const [count, setCount] = useState('1');
  const [instant, setInstant] = useState(false);
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const timer = useRef(null);
  const entries = input.split(/\r\n?|\n/).map(value => value.trim()).filter(Boolean);
  const quantity = Number(count);
  const validCount = Number.isInteger(quantity) && quantity >= 1 && quantity <= entries.length;
  const remaining = result?.remaining.length ?? 0;

  useEffect(() => () => clearInterval(timer.current), []);

  function clearResult() {
    clearInterval(timer.current);
    setPreview(null);
    setResult(null);
  }

  function draw(continuing = false) {
    const pool = continuing ? result.remaining : entries;
    const amount = continuing ? 1 : mode === 'shuffle' ? pool.length : quantity;
    const ordered = shuffled(pool);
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
    setPreview(pool[0]);
    timer.current = setInterval(() => {
      frame++;
      if (frame === 5) {
        clearInterval(timer.current);
        setResult(next);
        setPreview(null);
      } else {
        setPreview(pool[frame % pool.length]);
      }
    }, 65);
  }

  return (
    <section className="section randomizer-workspace" aria-label="Randomizer workspace">
      <form className="contact-panel contact-form randomizer-form" onSubmit={event => {
        event.preventDefault();
        if (preview === null && entries.length && (mode === 'shuffle' || validCount)) draw();
      }}>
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
        <div className="form-grid">
          <label>
            <span>Mode</span>
            <select value={mode} onChange={event => {
              clearResult();
              setMode(event.target.value);
            }}>
              <option value="pick">Pick at random</option>
              <option value="shuffle">Shuffle list</option>
            </select>
          </label>
          {mode === 'pick' && <label>
            <span>How many to pick?</span>
            <input type="number" min="1" max={Math.max(1, entries.length)} step="1" required value={count}
              onChange={event => setCount(event.target.value)} />
          </label>}
        </div>
        <label className="randomizer-instant">
          <input type="checkbox" checked={instant} onChange={event => setInstant(event.target.checked)} />
          Show results instantly
        </label>
        <button className="primary-action" disabled={preview !== null || !entries.length || (mode === 'pick' && !validCount)}>
          {mode === 'shuffle' ? (result ? 'Shuffle again' : 'Shuffle') : (result ? 'Pick again' : 'Pick')}
        </button>
        {mode === 'pick' && entries.length > 0 && !validCount &&
          <p className="randomizer-note">Enter a whole number from 1 to {entries.length}.</p>}
      </form>
      <section className="response-card randomizer-results" aria-labelledby="randomizer-results-title">
        <h2 id="randomizer-results-title">Results</h2>
        {preview !== null && <p className="randomizer-preview" aria-hidden="true">{preview}</p>}
        <div aria-live="polite" aria-atomic="true" aria-busy={preview !== null}>
          {!result && preview === null && <p>Your results will appear here.</p>}
          {result && preview === null && (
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
