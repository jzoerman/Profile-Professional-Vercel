'use client';

import { useState } from 'react';

export default function CopyButton({ value, label = 'Copy result' }) {
  const [message, setMessage] = useState('');

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage('Copied.');
    } catch {
      setMessage('Select the result to copy it manually.');
    }
  }

  return (
    <div className="tool-copy">
      <button type="button" className="randomizer-secondary" onClick={copy}>{label}</button>
      <span role="status">{message}</span>
    </div>
  );
}
