'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import CommandList from './command-list';
import { commands, filterCommands } from './commands.mjs';
import { IconButton, SheetContext } from './examples';
import { UndoGuide, Workflow } from './guides';
import Icon from './sheet-icon';
import { topics } from './reference.mjs';
import TopicPicker from './topic-picker';

const modes = [
  { id: 'commands', label: 'Commands', icon: 'terminal' },
  { id: 'workflows', label: 'Workflows', icon: 'route' },
  { id: 'undo', label: 'Undo guide', icon: 'undo' },
];

function preference(key) {
  try {
    return JSON.parse(localStorage.getItem('gitdesk.1.' + key));
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem('gitdesk.1.' + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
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
        <div>Favorites <kbd>F</kbd></div>
        <div>Clear search or close details <kbd>Esc</kbd></div>
        <div>Show shortcuts <kbd>?</kbd></div>
        <p>Select a command to see how it works. Replace the example values before copying. Commands are never run here.</p>
        <p>Print uses your current filter, including collapsed topics. Choose Favorites to print a personal reference.</p>
        <p>Stars and display settings stay in this browser when local storage is available. Edited commands are temporary.</p>
      </div>
    </dialog>
  );
}

export default function GitCheatSheet({ children }) {
  const [mode, setMode] = useState('commands');
  const [topic, setTopic] = useState('all');
  const [query, setQuery] = useState('');
  const [workflow, setWorkflow] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [completed, setCompleted] = useState({});
  const [drafts, setDrafts] = useState({});
  const [favorites, setFavorites] = useState(() => new Set());
  const [compact, setCompact] = useState(false);
  const [theme, setTheme] = useState(null);
  const [message, setMessage] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const toastTimer = useRef(null);
  const workspace = useRef(null);
  const search = useRef(null);
  const dialog = useRef(null);
  const main = mode === 'commands';
  const groups = filterCommands(topic, query, favorites);

  useEffect(() => {
    const stars = preference('stars');
    if (Array.isArray(stars)) setFavorites(new Set(stars.filter(id => commands.has(id))));
    setCompact(preference('compact') === true);
    const stored = preference('theme');
    setTheme(stored === 'light' || stored === 'dark' ? stored
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

    const onScroll = () => setScrolled(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(toastTimer.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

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
    const saved = savePreference('stars', [...next]);
    notify((next.has(id) ? 'Added to favorites' : 'Removed from favorites') + (saved ? '' : ' • This session only'));
  }

  function showResults() {
    if (workspace.current.getBoundingClientRect().top < 0) {
      workspace.current.scrollIntoView({ behavior: 'instant' });
    }
  }

  function selectMode(value) {
    setMode(value);
    showResults();
  }

  function selectTopic(value, searchText = '') {
    setTopic(value);
    setQuery(searchText);
    selectMode('commands');
  }

  function focusSearch() {
    if (!main) flushSync(() => selectMode('commands'));
    search.current.focus({ preventScroll: true });
    search.current.select();
  }

  function clearSearch() {
    setQuery('');
    focusSearch();
    showResults();
  }

  function openFirstResult(event) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    const first = workspace.current.querySelector('.sheet-card:not([hidden]) .command-main');
    first?.focus();
    if (first?.getAttribute('aria-expanded') === 'false') first.click();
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
      } else if (main && query) clearSearch();
      else if (target.matches('input')) target.blur();
      return;
    }
    if (target.matches('input, select, textarea, [contenteditable]')) return;
    if (!['/', '?', 'a', 'f'].includes(key)) return;
    event.preventDefault();
    if (key === '/') focusSearch();
    else if (key === '?') dialog.current.showModal();
    else selectTopic(key === 'a' ? 'all' : 'fav');
  });

  useEffect(() => {
    const onKey = event => handleShortcut(event);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  return (
    <SheetContext.Provider value={{ drafts, setDrafts, notify }}>
      <div className="git-sheet" data-theme={theme}>
        {children}
        <noscript>Replace the values in angle brackets before use. Enable JavaScript for search, examples and guided workflows.</noscript>
        <div className="git-workspace" ref={workspace}>
          <div className="sheet-toolbar">
            <div className="sheet-width">
              <nav aria-label="Reference views">
                {modes.map(({ id, label, icon }) => (
                  <button key={id} type="button" aria-current={mode === id ? 'page' : undefined}
                    onClick={() => selectMode(id)}>
                    <Icon name={icon} />{label}
                  </button>
                ))}
              </nav>
              {main ? (
                <div className="command-search" role="search">
                  <Icon name="search" />
                  <input ref={search} type="search" placeholder="Search commands…"
                    aria-label="Search commands, flags, or tasks" autoComplete="off" spellCheck={false}
                    value={query} onChange={event => {
                      setQuery(event.target.value);
                      showResults();
                    }} onKeyDown={openFirstResult} />
                  {query ? <IconButton icon="x" label="Clear search" onClick={clearSearch} /> : <kbd>/</kbd>}
                </div>
              ) : (
                <button className="find-command" type="button" aria-label="Find a command" title="Find a command"
                  onClick={focusSearch}><Icon name="search" /><span>Find a command</span></button>
              )}
              <div className="sheet-actions">
                <IconButton icon="keyboard" label="Keyboard shortcuts" onClick={() => dialog.current.showModal()} />
                <IconButton label={`Switch to ${nextTheme} theme`} icon={theme === 'dark' ? 'sun' : 'moon'} onClick={() => {
                  setTheme(nextTheme);
                  savePreference('theme', nextTheme);
                }} />
                <button type="button" className="sheet-button" title="Print current view" aria-label="Print current view"
                  onClick={() => {
                    if (main && !groups.length) notify('Choose a command or topic to print first.');
                    else window.print();
                  }}>
                  <Icon name="printer" /><span>Print</span>
                </button>
              </div>
            </div>
          </div>
          <div className="sheet-body sheet-width">
            <TopicPicker mode={mode} favoriteCount={favorites.size}
              selected={main ? topic : mode === 'workflows' ? workflow : scenario}
              onSelect={value => {
                if (main) return selectTopic(value);
                if (mode === 'workflows') setWorkflow(value);
                else setScenario(value);
                showResults();
              }} />
            {main && (
              <CommandList key={topic + ':' + query} groups={groups} topic={topic} query={query.trim()}
                onTopic={selectTopic} favorites={favorites} onStar={toggleStar} compact={compact}
                onCompact={() => {
                  setCompact(!compact);
                  savePreference('compact', !compact);
                }} />
            )}
            {mode === 'workflows' && <Workflow index={workflow} completed={completed} setCompleted={setCompleted} />}
            {mode === 'undo' && <UndoGuide index={scenario} key={scenario} />}
          </div>
          <footer className="sheet-width">
            <span>{main ? `${commands.size} commands · ${topics.length} topics · Select a command for an example.`
              : 'Examples are editable. This sheet never runs commands.'}</span>
            <button type="button" onClick={() => dialog.current.showModal()}><Icon name="keyboard" />Shortcuts</button>
            <a href="https://git-scm.com/docs" target="_blank" rel="noreferrer noopener">Git docs <Icon name="external" /></a>
          </footer>
        </div>
        {scrolled && <button className="sheet-button back-top" type="button" aria-label="Back to top" title="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}><Icon name="up" /></button>}
        <Shortcuts dialog={dialog} />
        <div className="sheet-toast" role="status" aria-live="polite">{message}</div>
      </div>
    </SheetContext.Provider>
  );
}
