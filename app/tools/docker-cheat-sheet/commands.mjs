import { topics } from './reference.mjs';

export const commands = new Map(topics.flatMap(topic => topic.items.map(item => [item.id, item])));

const aliases = new Map([
  ['pruning', 'prune'], ['pruned', 'prune'], ['images', 'image'],
  ['networks', 'network'], ['containers', 'container'], ['volumes', 'volume'],
  ['builds', 'build'], ['deleting', 'delete'], ['cleaning', 'clean'],
]);

export function filterCommands(query, saved = null) {
  const search = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!search && !saved) return topics;
  const terms = search.split(' ').map(term => aliases.get(term) ?? term);
  // Enter opens the first result. Prefer literal commands over matches in descriptions.
  const prefix = 'docker ' + search.replace(/^docker /, '');
  const rank = ({ cmd }) => {
    const value = cmd.toLowerCase();
    return value === prefix ? 2 : value.startsWith(prefix) ? 1 : 0;
  };
  return topics.map(topic => ({
    ...topic,
    items: topic.items.filter(({ id, cmd, brief, keywords, warn }) => {
      if (saved && !saved.has(id)) return false;
      const text = [topic.name, cmd, brief, keywords, warn && 'caution'].join(' ').toLowerCase().replaceAll('`', '');
      return terms.every(term => text.includes(term));
    }).sort((a, b) => rank(b) - rank(a)),
  })).filter(topic => topic.items.length)
    .sort((a, b) => rank(b.items[0]) - rank(a.items[0]));
}
