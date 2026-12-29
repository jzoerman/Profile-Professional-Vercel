'use client';

import { useState } from 'react';
import Sheet, { CommandSearch, SheetActions, SheetFooter, useSheet } from '../_components/cheat-sheet/sheet';
import Icon from '../_components/cheat-sheet/sheet-icon';
import CommandList from './command-list';
import { commands, filterCommands } from './commands.mjs';
import { UndoGuide, Workflow } from './guides';
import { topics } from './reference.mjs';
import TopicPicker from './topic-picker';

const modes = [
  { id: 'commands', label: 'Commands', icon: 'terminal' },
  { id: 'workflows', label: 'Workflows', icon: 'route' },
  { id: 'undo', label: 'Undo guide', icon: 'undo' },
];

export default function GitCheatSheet({ children }) {
  const [mode, setMode] = useState('commands');
  const [topic, setTopic] = useState('all');
  const [workflow, setWorkflow] = useState(0);
  const [scenario, setScenario] = useState(0);
  const [completed, setCompleted] = useState({});
  const sheet = useSheet({
    storageKey: 'gitdesk.1.', commands, onFilter: selectTopic, onFind: () => selectMode('commands'),
  });
  const main = mode === 'commands';
  const groups = filterCommands(topic, sheet.query, sheet.favorites);

  function selectMode(value) {
    setMode(value);
    sheet.showResults();
  }

  function selectTopic(value, searchText = '') {
    setTopic(value);
    sheet.setQuery(searchText);
    selectMode('commands');
  }

  return (
    <Sheet sheet={sheet} className="git-sheet">
      {children}
      <noscript>Replace the values in angle brackets before use. Enable JavaScript for search, examples and guided workflows.</noscript>
      <div className="sheet-workspace" ref={sheet.workspace}>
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
            {main ? <CommandSearch /> : (
              <button className="find-command" type="button" aria-label="Find a command" title="Find a command"
                onClick={sheet.focusSearch}><Icon name="search" /><span>Find a command</span></button>
            )}
            <SheetActions canPrint={!main || groups.length > 0} />
          </div>
        </div>
        <div className="sheet-body sheet-width">
          <TopicPicker mode={mode} favoriteCount={sheet.favorites.size}
            selected={main ? topic : mode === 'workflows' ? workflow : scenario}
            onSelect={value => {
              if (main) return selectTopic(value);
              if (mode === 'workflows') setWorkflow(value);
              else setScenario(value);
              sheet.showResults();
            }} />
          {main && (
            <CommandList key={topic + ':' + sheet.query} groups={groups} topic={topic}
              query={sheet.query.trim()} onTopic={selectTopic} />
          )}
          {mode === 'workflows' && <Workflow index={workflow} completed={completed} setCompleted={setCompleted} />}
          {mode === 'undo' && <UndoGuide index={scenario} key={scenario} />}
        </div>
        <SheetFooter href="https://git-scm.com/docs" label="Git docs">
          {main ? `${commands.size} commands · ${topics.length} topics · Select a command for an example.`
            : 'Examples are editable. This sheet never runs commands.'}
        </SheetFooter>
      </div>
    </Sheet>
  );
}
