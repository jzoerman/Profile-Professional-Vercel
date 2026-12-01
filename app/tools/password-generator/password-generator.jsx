'use client';

import { useState } from 'react';

const characterGroups = [
  { id: 'uppercase', label: 'Uppercase letters', characters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
  { id: 'lowercase', label: 'Lowercase letters', characters: 'abcdefghijklmnopqrstuvwxyz' },
  { id: 'digits', label: 'Numbers', characters: '0123456789' },
  { id: 'symbols-1', label: 'Symbols 1', characters: '~!@#$%^&*+=', showCharacters: true },
  { id: 'symbols-2', label: 'Symbols 2', characters: '<>{}[]:;"|\\/', showCharacters: true },
];

const ambiguousCharacters = '0O1Il|';
const minLength = 8;
const maxLength = 128;

function createCharacterPicker() {
  const bytes = new Uint8Array(128);
  let cursor = bytes.length;

  return function pickCharacter(alphabet) {
    const limit = 256 - (256 % alphabet.length);
    while (true) {
      if (cursor === bytes.length) {
        globalThis.crypto.getRandomValues(bytes);
        cursor = 0;
      }
      const value = bytes[cursor++];
      if (value < limit) return alphabet[value % alphabet.length];
    }
  };
}

function generatePassword(length, groups) {
  const alphabet = groups.join('');
  const pickCharacter = createCharacterPicker();

  // Reject whole candidates so passwords are uniform among strings that meet the options.
  while (true) {
    const password = Array.from({ length }, () => pickCharacter(alphabet)).join('');
    if (groups.every(group => [...password].some(character => group.includes(character)))) return password;
  }
}

function generateWordLikePassword(wordCount) {
  const consonants = 'bcdfghjklmnprstvwz';
  const vowels = 'aeiou';
  const pickCharacter = createCharacterPicker();

  return Array.from({ length: wordCount }, () =>
    Array.from({ length: 6 }, (_, index) =>
      pickCharacter(index % 2 === 0 ? consonants : vowels)).join('')
  ).join('-');
}

function PasswordResult({ password }) {
  const [copyStatus, setCopyStatus] = useState('');

  async function copyPassword() {
    try {
      await navigator.clipboard.writeText(password);
      setCopyStatus('Password copied.');
    } catch {
      setCopyStatus('Select the password to copy it manually.');
    }
  }

  return (
    <>
      <code className="password-value" aria-label="Generated password">{password}</code>
      <button type="button" className="randomizer-secondary" onClick={copyPassword}>Copy password</button>
      <p role="status">{copyStatus}</p>
    </>
  );
}

export default function PasswordGenerator() {
  const [style, setStyle] = useState('random');
  const [wordCount, setWordCount] = useState(5);
  const [length, setLength] = useState(20);
  const [enabled, setEnabled] = useState(() =>
    characterGroups.filter(group => group.id !== 'symbols-2').map(group => group.id));
  const [avoidAmbiguous, setAvoidAmbiguous] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const wordLike = style === 'word-like';
  const canGenerate = wordLike || enabled.length > 0;

  function clearResult() {
    setResult(null);
    setError('');
  }

  function generate(event) {
    event.preventDefault();
    if (!canGenerate) return;

    const groups = characterGroups
      .filter(group => enabled.includes(group.id))
      .map(({ characters }) => avoidAmbiguous
        ? [...characters].filter(character => !ambiguousCharacters.includes(character)).join('')
        : characters);

    try {
      const password = wordLike ? generateWordLikePassword(wordCount) : generatePassword(length, groups);
      setResult({ password, revision: (result?.revision ?? 0) + 1 });
      setError('');
    } catch {
      setResult(null);
      setError('Secure random generation is unavailable in this browser.');
    }
  }

  return (
    <section className="section randomizer-workspace" aria-label="Password generator">
      <form className="contact-panel contact-form randomizer-form password-form"
        aria-describedby="password-privacy" onSubmit={generate}>
        <label>
          <span>Password style</span>
          <select value={style} onChange={event => {
            setStyle(event.target.value);
            clearResult();
          }}>
            <option value="random">Random characters</option>
            <option value="word-like">Word-like</option>
          </select>
        </label>
        {wordLike ? (
          <>
            <label>
              <span>Word count</span>
              <select value={wordCount} aria-describedby="word-like-help" onChange={event => {
                setWordCount(Number(event.target.value));
                clearResult();
              }}>
                {Array.from({ length: 7 }, (_, index) => index + 1).map(count => (
                  <option value={count} key={count}>{count}</option>
                ))}
              </select>
            </label>
            <p className="randomizer-note" id="word-like-help">
              Six lowercase letters per segment, with dashes between segments.
            </p>
          </>
        ) : (
          <>
            <label htmlFor="password-length">
              <span>Password length <strong className="password-length-value">{length}</strong></span>
            </label>
            <input id="password-length" type="range" min={minLength} max={maxLength} value={length}
              onChange={event => {
                setLength(Number(event.target.value));
                clearResult();
              }} />
            <fieldset>
              <legend>Characters to include</legend>
              {characterGroups.map(({ id, label, characters, showCharacters }) => (
                <label className="randomizer-instant" key={id}>
                  <input type="checkbox" checked={enabled.includes(id)} onChange={event => {
                    const checked = event.target.checked;
                    setEnabled(current => checked ? [...current, id] : current.filter(group => group !== id));
                    clearResult();
                  }} />
                  {label}
                  {showCharacters && <code>{characters}</code>}
                </label>
              ))}
            </fieldset>
            <label className="randomizer-instant">
              <input type="checkbox" checked={avoidAmbiguous} onChange={event => {
                setAvoidAmbiguous(event.target.checked);
                clearResult();
              }} />
              Exclude look-alike characters
            </label>
            {!enabled.length && <p className="randomizer-note">Select at least one character type.</p>}
          </>
        )}
        <button className="primary-action" type="submit" disabled={!canGenerate}>
          {result ? 'Generate again' : 'Generate password'}
        </button>
        {error && <p role="alert">{error}</p>}
      </form>
      <section className="response-card randomizer-results" aria-labelledby="password-result-title">
        <h2 id="password-result-title">Generated password</h2>
        {result ? <PasswordResult key={result.revision} password={result.password} /> :
          <p>Your password will appear here.</p>}
        <p className="sr-only" role="status">{result ? `Password generated. ${result.revision > 1 ? `Generation ${result.revision}.` : ''}` : ''}</p>
      </section>
    </section>
  );
}
