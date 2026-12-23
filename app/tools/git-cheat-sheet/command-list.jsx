import { useContext, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { example, selectExample } from './commands.mjs';
import { CopyCommand, Example, IconButton, SheetContext, Warning } from './examples';
import Icon from './sheet-icon';
import { topics } from './reference.mjs';

function CommandText({ value }) {
  return (
    <code>
      {value.split(/(^git\b|<[\w-]+>)/).map((part, i) => {
        if (part === 'git') return <span className="git" key={i}>{part}</span>;
        if (part.startsWith('<')) return <span className="argument" key={i}>{part}</span>;
        return part;
      })}
    </code>
  );
}

function CommandRow({ command, starred, onStar }) {
  const { drafts } = useContext(SheetContext);
  const [open, setOpen] = useState(false);
  const row = useRef(null);
  const field = useRef(null);
  const { id, cmd, brief, detail, warn } = command;
  const name = cmd.split(' ')[1];
  const docs = 'https://git-scm.com/docs/git' + (name.startsWith('--') ? '' : '-' + name);
  const review = warn || cmd.includes('<') || drafts[id] !== undefined;

  function expand(edit) {
    // The editor must be mounted before selecting its first placeholder.
    flushSync(() => setOpen(true));
    if (edit) {
      field.current.focus({ preventScroll: true });
      selectExample(field.current, command);
    }
    row.current.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  function toggle(event) {
    const selection = window.getSelection();
    if (event.detail && !selection?.isCollapsed && selection?.containsNode(row.current, true)) return;
    if (open) setOpen(false);
    else expand(false);
  }

  return (
    <div className="command-row" ref={row} data-id={id}>
      <div className="command">
        <button className="command-main" type="button" aria-expanded={open}
          aria-controls={`detail-${id}`} onClick={toggle}>
          <CommandText value={cmd} />
          <span className="description">
            {warn && <span className="flag" role="img" title={warn} aria-label={`Caution. ${warn}`}><Icon name="warn" />
              <span className="print-only">{warn}. </span>
            </span>}
            {brief}
          </span>
          <Icon name="down" />
        </button>
        <div className="command-actions">
          <IconButton icon="star" aria-pressed={starred} onClick={() => onStar(id)}
            label={`${starred ? 'Remove from favorites' : 'Add to favorites'}. ${cmd}`} />
          {review
            ? <IconButton icon="copy" label={`${warn ? 'Review before copying' : 'Edit and copy'} ${cmd}`}
                onClick={() => expand(true)} />
            : <CopyCommand label={`Copy ${cmd}`} value={cmd} />}
        </div>
      </div>
      <div className="command-detail" hidden={!open} id={`detail-${id}`}>
        {open && <>
          <div className="detail-heading">
            <span>Editable example</span>
            <a href={docs} target="_blank" rel="noreferrer noopener">Git docs <Icon name="external" /></a>
          </div>
          {warn && <Warning>{warn}</Warning>}
          <p>{detail}</p>
          <Example id={id} original={example(command)} inputRef={field} />
        </>}
      </div>
    </div>
  );
}

export default function CommandList({ groups, topic, query, onTopic, favorites, onStar, compact, onCompact }) {
  const [collapsed, setCollapsed] = useState([]);
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  const allClosed = groups.every(group => collapsed.includes(group.id));
  const noFavorites = topic === 'fav' && !favorites.size;
  const filter = topic === 'fav' ? 'Favorites' : topics.find(group => group.id === topic)?.name;

  function toggleGroup(id) {
    setCollapsed(current => current.includes(id) ? current.filter(key => key !== id) : [...current, id]);
  }

  return (
    <div className="command-list" data-compact={compact}>
      {(query || topic === 'fav') && (
        <div className="search-summary">
          <span role="status">{query
            ? `${count} result${count === 1 ? '' : 's'} for “${query}”${filter ? ' in ' + filter : ''}`
            : `${count} favorite${count === 1 ? '' : 's'}`}</span>
          {topic !== 'all' && <button type="button" onClick={() => onTopic('all', query)}>
            {query ? 'Search all commands' : 'Show all commands'}
          </button>}
        </div>
      )}
      {!count && (
        <div className="sheet-card no-results">
          <span className="symbol"><Icon name={noFavorites ? 'star' : 'search'} /></span>
          <h2>{noFavorites ? 'No favorites yet' : 'No matching commands'}</h2>
          <p>{noFavorites ? 'Select the star next to a command to keep it here.'
            : 'Try a shorter search, such as “branch”, “--staged” or “recover”.'}</p>
          <button className="sheet-button" type="button" onClick={() => onTopic('all')}>Browse all commands</button>
        </div>
      )}
      {groups.map((group, index) => (
        <section className="command-group" key={group.id}>
          <div className="group-heading">
            <h2>
              <button type="button" aria-expanded={!collapsed.includes(group.id)}
                aria-controls={`list-${group.id}`} onClick={() => toggleGroup(group.id)}>
                <span className={`symbol ${group.color}`}><Icon name={group.icon} /></span>
                {group.name}
                <span className="group-count">{group.items.length}</span>
                <Icon name="down" />
              </button>
            </h2>
            {index === 0 && (
              <div className="group-actions">
                <button type="button" title="Change row spacing" aria-pressed={compact}
                  className="density" onClick={onCompact}>Compact</button>
                <button type="button" onClick={() => setCollapsed(allClosed ? [] : groups.map(g => g.id))}>
                  <Icon name={allClosed ? 'expand' : 'collapse'} />
                  {allClosed ? 'Expand all' : 'Collapse all'}
                </button>
              </div>
            )}
          </div>
          <div className="sheet-card" id={`list-${group.id}`} hidden={collapsed.includes(group.id)}>
            {group.items.map(command => (
              <CommandRow command={command} key={command.id} starred={favorites.has(command.id)} onStar={onStar} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
