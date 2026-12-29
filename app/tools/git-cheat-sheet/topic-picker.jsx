import { Fragment } from 'react';
import { commands } from './commands.mjs';
import Icon from '../_components/cheat-sheet/sheet-icon';
import { topics, undoCases, workflows } from './reference.mjs';

export default function TopicPicker({ mode, selected, onSelect, favoriteCount }) {
  const main = mode === 'commands';
  const workflow = mode === 'workflows';
  const label = main ? 'Filter commands by topic' : workflow ? 'Choose workflow' : 'Choose an undo scenario';
  const items = main ? [
    { id: 'all', icon: 'all', name: 'All commands', count: commands.size },
    { id: 'fav', icon: 'star', name: 'Favorites', count: favoriteCount },
    ...topics.map(({ id, icon, name, items }) => ({ id, icon, name, count: items.length })),
  ] : (workflow ? workflows : undoCases).map(({ short, icon }, id) => ({ id, name: short, icon }));

  return (
    <>
      <nav className="topics" aria-label={label}>
        {!main && <h2>{workflow ? 'Workflows' : 'What happened?'}</h2>}
        {items.map(({ id, icon, name, count }, i) => (
          <Fragment key={id}>
            {main && i === 2 && <h2>Topics</h2>}
            <button type="button" aria-pressed={id === selected} onClick={() => onSelect(id)}>
              <Icon name={icon} />{name}
              {main && <span>{count}</span>}
            </button>
          </Fragment>
        ))}
      </nav>
      <div className="topic-picker">
        <label>
          <Icon name="sliders" />
          <select aria-label={main ? 'Choose topic' : label} value={selected}
            onChange={event => onSelect(main ? event.target.value : Number(event.target.value))}>
            {items.map(({ id, name, count }) => (
              <option value={id} key={id}>{name}{main && ` (${count})`}</option>
            ))}
          </select>
          <Icon name="down" />
        </label>
        {main && <button type="button" className="sheet-button" aria-label="Show favorites"
          aria-pressed={selected === 'fav'} onClick={() => onSelect(selected === 'fav' ? 'all' : 'fav')}>
          <Icon name="star" />{favoriteCount}
        </button>}
      </div>
    </>
  );
}
