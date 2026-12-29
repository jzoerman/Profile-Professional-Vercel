import { useContext, useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { IconButton, SheetContext } from './examples';
import Icon from './sheet-icon';

function preference(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function useSheet({ storageKey, commands, onFilter, onFind, onEscape }) {
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState({});
  const [favorites, setFavorites] = useState(() => new Set());
  const [compact, setCompact] = useState(false);
  const [theme, setTheme] = useState(null);
  const [message, setMessage] = useState('');
  const toastTimer = useRef(null);
  const workspace = useRef(null);
  const search = useRef(null);
  const dialog = useRef(null);

  useEffect(() => {
    const stars = preference(storageKey + 'stars');
    if (Array.isArray(stars)) setFavorites(new Set(stars.filter(id => commands.has(id))));
    setCompact(preference(storageKey + 'compact') === true);
    const stored = preference(storageKey + 'theme');
    setTheme(stored === 'light' || stored === 'dark' ? stored
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    return () => clearTimeout(toastTimer.current);
  }, [storageKey, commands]);

  function notify(text) {
    setMessage(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setMessage(''), 2300);
  }

  function toggleStar(id) {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setFavorites(next);
    const saved = savePreference(storageKey + 'stars', [...next]);
    notify((next.has(id) ? 'Command saved' : 'Star removed') + (saved ? '' : ' • This session only'));
  }

  function toggleCompact() {
    setCompact(!compact);
    savePreference(storageKey + 'compact', !compact);
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    savePreference(storageKey + 'theme', next);
  }

  function showResults() {
    if (workspace.current.getBoundingClientRect().top < 0) {
      workspace.current.scrollIntoView({ behavior: 'instant' });
    }
  }

  function focusSearch() {
    if (!search.current && onFind) flushSync(onFind);
    search.current.focus({ preventScroll: true });
    search.current.select();
  }

  function clearSearch() {
    setQuery('');
    focusSearch();
    showResults();
  }

  const handleShortcut = useEffectEvent(event => {
    if (dialog.current.open || event.isComposing || event.defaultPrevented) return;
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && key === 'k') {
      event.preventDefault();
      focusSearch();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (key === 'escape') {
      const row = target.closest('.command-row')?.querySelector('.command-main[aria-expanded="true"]')
        ?? workspace.current.querySelector('.sheet-card:not([hidden]) .command-main[aria-expanded="true"]');
      if (target === search.current && query) {
        event.preventDefault();
        clearSearch();
      } else if (row) {
        row.click();
        row.focus();
      } else if (search.current && query) clearSearch();
      else if (target.matches('input')) target.blur();
      else onEscape?.();
      return;
    }
    if (target.matches('input, select, textarea, [contenteditable]')) return;
    if (!['/', '?', 'a', 'f'].includes(key)) return;
    event.preventDefault();
    if (key === '/') focusSearch();
    else if (key === '?') dialog.current.showModal();
    else onFilter(key === 'a' ? 'all' : 'fav');
  });

  useEffect(() => {
    const onKey = event => handleShortcut(event);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return {
    workspace, search, dialog, query, setQuery, clearSearch, focusSearch, showResults,
    drafts, setDrafts, favorites, toggleStar, compact, toggleCompact, theme, toggleTheme, message, notify,
  };
}

export function CommandSearch() {
  const { workspace, search, query, setQuery, clearSearch, showResults } = useContext(SheetContext);

  function openFirstResult(event) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    const first = workspace.current.querySelector('.sheet-card:not([hidden]) .command-main');
    first?.focus();
    if (first?.getAttribute('aria-expanded') === 'false') first.click();
  }

  return (
    <div className="command-search" role="search">
      <Icon name="search" />
      <input ref={search} type="search" placeholder="Search commands…"
        aria-label="Search commands, flags, or tasks" aria-keyshortcuts="/ Control+k Meta+k"
        autoComplete="off" autoCapitalize="off" spellCheck={false}
        value={query} onChange={event => {
          setQuery(event.target.value);
          showResults();
        }} onKeyDown={openFirstResult} />
      {query ? <IconButton icon="x" label="Clear search" onClick={clearSearch} /> : <kbd>/</kbd>}
    </div>
  );
}

export function SheetActions({ canPrint }) {
  const { dialog, theme, toggleTheme, notify } = useContext(SheetContext);
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  return (
    <div className="sheet-actions">
      <IconButton icon="keyboard" label="Keyboard shortcuts" onClick={() => dialog.current.showModal()} />
      <IconButton label={`Switch to ${nextTheme} theme`} icon={theme === 'dark' ? 'sun' : 'moon'} onClick={toggleTheme} />
      <button type="button" className="sheet-button" title="Print current view" aria-label="Print current view"
        onClick={() => {
          if (!canPrint) notify('Choose a command or topic to print first.');
          else window.print();
        }}>
        <Icon name="printer" /><span>Print</span>
      </button>
    </div>
  );
}

function Shortcuts({ dialog }) {
  return (
    <dialog ref={dialog} aria-labelledby="shortcuts-title" onClick={event => {
      if (event.target === dialog.current) dialog.current.close();
    }}>
      <div>
        <header>
          <h2 id="shortcuts-title">Keyboard shortcuts</h2>
          <IconButton label="Close" icon="x" onClick={() => dialog.current.close()} />
        </header>
        <div>Search commands <span><kbd>/</kbd> or <kbd>Ctrl / ⌘</kbd> <kbd>K</kbd></span></div>
        <div>Open first result or focused command <kbd>Enter</kbd></div>
        <div>All commands <kbd>A</kbd></div>
        <div>Show starred commands <kbd>F</kbd></div>
        <div>Clear search or close details <kbd>Esc</kbd></div>
        <div>Show shortcuts <kbd>?</kbd></div>
        <p>Select a command to edit the example before copying. Commands are never run here.</p>
        <p>Print includes every matching command, even in collapsed sections. Press F before printing to include only starred commands.</p>
        <p>Stars and display settings stay in this browser when local storage is available. Edited commands are temporary.</p>
      </div>
    </dialog>
  );
}

export function SheetFooter({ children, href, label }) {
  const { dialog } = useContext(SheetContext);
  return (
    <footer className="sheet-width">
      <span>{children}</span>
      <button type="button" onClick={() => dialog.current.showModal()}><Icon name="keyboard" />Shortcuts</button>
      <a href={href} target="_blank" rel="noreferrer noopener">{label} <Icon name="external" /></a>
    </footer>
  );
}

export default function Sheet({ sheet, className, children }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <SheetContext.Provider value={sheet}>
      <div className={`cheat-sheet ${className}`} data-theme={sheet.theme}>
        {children}
        {scrolled && <button className="sheet-button back-top" type="button" aria-label="Back to top" title="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}><Icon name="up" /></button>}
        <Shortcuts dialog={sheet.dialog} />
        <div className="sheet-toast" role="status" aria-live="polite">{sheet.message}</div>
      </div>
    </SheetContext.Provider>
  );
}
