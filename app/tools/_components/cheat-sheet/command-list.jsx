import { useContext, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CopyCommand, Example, IconButton, SheetContext, Warning } from './examples';
import Icon from './sheet-icon';

export function InlineCode({ text }) {
  return text.split('`').map((part, i) => i % 2 ? <code key={i}>{part}</code> : part);
}

export function CommandRow({ command, original = command.cmd, selectExample, docs, children }) {
  const { drafts, favorites, toggleStar } = useContext(SheetContext);
  const [open, setOpen] = useState(false);
  const row = useRef(null);
  const field = useRef(null);
  const { id, cmd, brief, detail, warn } = command;
  const starred = favorites.has(id);
  const review = warn || cmd !== original || drafts[id] !== undefined;

  function expand(edit) {
    // The editor must be mounted before selecting its first placeholder.
    flushSync(() => setOpen(true));
    if (edit) {
      field.current.focus({ preventScroll: true });
      if (selectExample) selectExample(field.current, command);
      else field.current.select();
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
          <code>{children}</code>
          <span className="description">
            {warn && <span className="flag" role="img" title={warn} aria-label={`Caution. ${warn}`}><Icon name="warn" />
              <span className="print-only">{warn}. </span>
            </span>}
            <InlineCode text={brief} />
          </span>
          <Icon name="down" />
        </button>
        <div className="command-actions">
          <IconButton icon="star" aria-pressed={starred} onClick={() => toggleStar(id)}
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
            {docs}
          </div>
          {warn && <Warning>{warn}</Warning>}
          {detail && <p>{detail}</p>}
          <Example id={id} original={original} inputRef={field} />
        </>}
      </div>
    </div>
  );
}

export default function CommandList({ groups, Row, Intro, children }) {
  const { compact, toggleCompact } = useContext(SheetContext);
  const [collapsed, setCollapsed] = useState([]);
  const allClosed = groups.every(group => collapsed.includes(group.id));

  function toggleGroup(id) {
    setCollapsed(current => current.includes(id) ? current.filter(key => key !== id) : [...current, id]);
  }

  return (
    <div className="command-list" data-compact={compact} id="reference" tabIndex={-1}>
      {children}
      {groups.map((group, index) => (
        <section className="command-group" key={group.id} id={group.id} aria-labelledby={`title-${group.id}`}>
          <div className="group-heading">
            <h2 id={`title-${group.id}`}>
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
                  className="density" onClick={toggleCompact}>Compact</button>
                <button type="button" onClick={() => setCollapsed(allClosed ? [] : groups.map(g => g.id))}>
                  <Icon name={allClosed ? 'expand' : 'collapse'} />
                  {allClosed ? 'Expand all' : 'Collapse all'}
                </button>
              </div>
            )}
          </div>
          {Intro && <Intro group={group} />}
          <div className="sheet-card" id={`list-${group.id}`} hidden={collapsed.includes(group.id)}>
            {group.items.map(command => <Row command={command} key={command.id} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
