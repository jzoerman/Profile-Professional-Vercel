import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Icon from './sheet-icon';

export const SheetContext = createContext(null);

export function IconButton({ icon, label, ...props }) {
  return (
    <button type="button" className="icon-button" title={label} aria-label={label} {...props}>
      <Icon name={icon} />
    </button>
  );
}

export function Warning({ children }) {
  return <div className="warning"><Icon name="warn" />{children}</div>;
}

export function CopyCommand({ label, value, field, showLabel = false }) {
  const { notify } = useContext(SheetContext);
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    if (!value.trim()) {
      field?.current?.focus();
      notify('Enter a command first.');
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      if (field?.current) {
        field.current.focus();
        field.current.select();
        notify('Command selected. Use Ctrl+C or ⌘C to copy.');
      } else {
        window.prompt('Copy this command', value);
      }
      return;
    }
    notify('Command copied');
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button type="button" title={label} aria-label={label} onClick={copy}
      className={`${showLabel ? 'copy-example' : 'icon-button'}${copied ? ' copied' : ''}`}>
      <Icon name={copied ? 'check' : 'copy'} />
      {showLabel && <span>{copied ? 'Copied' : 'Copy'}</span>}
    </button>
  );
}

export function Example({ id, original, inputRef }) {
  const { drafts, setDrafts } = useContext(SheetContext);
  const localRef = useRef(null);
  const field = inputRef ?? localRef;
  const value = drafts[id] ?? original;

  function edit(nextValue) {
    setDrafts(current => ({ ...current, [id]: nextValue }));
  }

  return (
    <div className="example">
      <input ref={field} aria-label={inputRef ? 'Edit command example' : `Editable example for ${original}`}
        spellCheck={false} autoComplete="off" autoCapitalize="off" value={value}
        onChange={event => edit(event.target.value)} />
      <code className="print-only">{value}</code>
      {inputRef && <IconButton icon="refresh" label="Restore original example" onClick={() => {
        edit(undefined);
        field.current.focus();
      }} />}
      <CopyCommand value={value} field={field} showLabel={!!inputRef}
        label={inputRef ? 'Copy edited command' : 'Copy this command'} />
    </div>
  );
}
