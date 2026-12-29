'use client';

import { useEffect, useState } from 'react';
import CommandList, { CommandRow, InlineCode } from '../_components/cheat-sheet/command-list';
import Sheet, { CommandSearch, SheetActions, SheetFooter, useSheet } from '../_components/cheat-sheet/sheet';
import Icon from '../_components/cheat-sheet/sheet-icon';
import { commands, filterCommands } from './commands.mjs';
import { topics } from './reference.mjs';

function DockerCommand({ command }) {
  return (
    <CommandRow command={command}>
      {command.cmd.split(/(\s+)/).map((part, i) => {
        if (i === 0) return <span className="docker" key={i}>{part}</span>;
        if (part.startsWith('-')) return <span className="option" key={i}>{part}</span>;
        if (/^['"]/.test(part)) return <span className="argument" key={i}>{part}</span>;
        return part;
      })}
    </CommandRow>
  );
}

function Intro({ group }) {
  return (
    <div className="section-intro">
      <p><InlineCode text={group.intro} /></p>
      <a href={group.docs} target="_blank" rel="noopener noreferrer">Docker docs <Icon name="external" /></a>
    </div>
  );
}

function useCurrentSection(workspace) {
  const [current, setCurrent] = useState(topics[0].id);
  useEffect(() => {
    const root = workspace.current;
    const toolbar = root.querySelector('.sheet-toolbar');
    let frame;
    function track() {
      frame = null;
      const sections = root.querySelectorAll('.command-group');
      if (!sections.length) return;
      const top = toolbar.getBoundingClientRect().bottom + 32;
      let active = sections[0];
      for (const section of sections) {
        if (section.getBoundingClientRect().top > top) break;
        active = section;
      }
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        active = sections[sections.length - 1];
      }
      setCurrent(active.id);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(track);
    }

    // Search, folding sections and opening examples can all move the current heading.
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
    };
  }, [workspace]);
  return current;
}

function SectionNav({ groups, current }) {
  return (
    <aside className="topics">
      <nav aria-label="Sections">
        <h2>Sections</h2>
        {groups.map(({ id, name, icon, items }) => (
          <a key={id} href={`#${id}`} aria-current={id === current ? 'location' : undefined}>
            <Icon name={icon} />{name}<span>{items.length}</span>
          </a>
        ))}
      </nav>
      <h2>Example names</h2>
      <dl>
        <dt><code>api</code></dt><dd>Container or service</dd>
        <dt><code>api:dev</code></dt><dd>Image and tag</dd>
        <dt><code>appdata</code></dt><dd>Volume</dd>
        <dt><code>appnet</code></dt><dd>Network</dd>
      </dl>
    </aside>
  );
}

function SectionPicker({ groups, current }) {
  return (
    <div className="topic-picker">
      <label>
        <Icon name="sliders" />
        <select aria-label="Jump to section" value={current} onChange={event => {
          document.getElementById(event.target.value).scrollIntoView({ behavior: 'instant' });
          event.target.blur();
        }}>
          {groups.map(({ id, name, items }) => (
            <option value={id} key={id}>{name} ({items.length})</option>
          ))}
        </select>
        <Icon name="down" />
      </label>
    </div>
  );
}

export default function DockerCheatSheet({ children }) {
  const [savedOnly, setSavedOnly] = useState(false);
  const sheet = useSheet({
    storageKey: 'dockerdesk.1.', commands,
    onFilter: selectFilter,
    onEscape: () => { if (savedOnly) selectFilter('all'); },
  });
  const { query, favorites, workspace, showResults } = sheet;
  const groups = filterCommands(query, savedOnly ? favorites : null);
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  const section = useCurrentSection(workspace);
  const current = groups.some(group => group.id === section) ? section : groups[0]?.id;
  const filtered = savedOnly || !!query.trim();
  const noSaved = savedOnly && !favorites.size;

  function selectFilter(value) {
    sheet.setQuery('');
    setSavedOnly(value === 'fav');
    showResults();
  }

  return (
    <Sheet sheet={sheet} className="docker-sheet">
      <a className="skip-commands" href="#reference">Skip to commands</a>
      {children}
      <noscript>Replace example names before use. Enable JavaScript to search, edit, save, and copy commands.</noscript>
      <div className="sheet-workspace" ref={workspace}>
        <div className="sheet-toolbar">
          <div className="sheet-width">
            <CommandSearch />
            <button type="button" className="sheet-button saved" aria-pressed={savedOnly}
              aria-label={`Show saved commands (${favorites.size})`} title={savedOnly ? 'Show all commands' : 'Show saved commands'}
              onClick={() => {
                setSavedOnly(!savedOnly);
                showResults();
              }}>
              <Icon name="star" /><span>Saved</span>{favorites.size}
            </button>
            <SheetActions canPrint={count > 0} />
            {count > 0 && <SectionPicker groups={groups} current={current} />}
          </div>
        </div>
        <div className="sheet-body sheet-width" data-filtered={filtered}>
          <SectionNav groups={groups} current={current} />
          <CommandList groups={groups} key={savedOnly + ':' + query} Row={DockerCommand} Intro={Intro}>
            {filtered && (
              <div className="search-summary">
                <span role="status">
                  {count}{savedOnly && ' saved'} command{count !== 1 && 's'}{query.trim() && ` for “${query.trim()}”`}
                </span>
                <button type="button" onClick={() => selectFilter('all')}>Clear filters <Icon name="x" /></button>
              </div>
            )}
            {!count && (
              <div className="sheet-card no-results">
                <span className="symbol blue"><Icon name={noSaved ? 'star' : 'search'} /></span>
                <h2>{noSaved ? 'No saved commands yet' : 'No matching commands'}</h2>
                <p>{noSaved ? 'Select the star next to a command to save it here.'
                  : 'Try a shorter search, such as “prune”, “logs” or “port”.'}</p>
                <button className="sheet-button" type="button" onClick={() => selectFilter('all')}>Browse all commands</button>
              </div>
            )}
          </CommandList>
        </div>
        <SheetFooter href="https://docs.docker.com/reference/cli/docker/" label="Full Docker CLI reference">
          Select a command to edit the example. This sheet never runs commands.
        </SheetFooter>
      </div>
    </Sheet>
  );
}
