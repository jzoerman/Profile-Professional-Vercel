import { useContext } from 'react';
import CommandList, { CommandRow } from '../_components/cheat-sheet/command-list';
import { SheetContext } from '../_components/cheat-sheet/examples';
import Icon from '../_components/cheat-sheet/sheet-icon';
import { example, selectExample } from './commands.mjs';
import { topics } from './reference.mjs';

function GitCommand({ command }) {
  const { cmd } = command;
  const name = cmd.split(' ')[1];
  const docs = 'https://git-scm.com/docs/git' + (name.startsWith('--') ? '' : '-' + name);
  return (
    <CommandRow command={command} original={example(command)} selectExample={selectExample}
      docs={<a href={docs} target="_blank" rel="noreferrer noopener">Git docs <Icon name="external" /></a>}>
      {cmd.split(/(^git\b|<[\w-]+>)/).map((part, i) => {
        if (part === 'git') return <span className="git" key={i}>{part}</span>;
        if (part.startsWith('<')) return <span className="argument" key={i}>{part}</span>;
        return part;
      })}
    </CommandRow>
  );
}

export default function GitCommandList({ groups, topic, query, onTopic }) {
  const { favorites } = useContext(SheetContext);
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  const noFavorites = topic === 'fav' && !favorites.size;
  const filter = topic === 'fav' ? 'Favorites' : topics.find(group => group.id === topic)?.name;

  return (
    <CommandList groups={groups} Row={GitCommand}>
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
    </CommandList>
  );
}
