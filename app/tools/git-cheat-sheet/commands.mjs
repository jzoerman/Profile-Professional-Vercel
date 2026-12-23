import { topics } from './reference.mjs';

export const commands = new Map(topics.flatMap(topic => topic.items.map(item => [item.id, item])));

const samples = {
  file: 'README.md', url: 'https://github.com/octocat/Hello-World.git', branch: 'feature/login',
  message: 'Fix login redirect', name: 'Alex Morgan', email: 'alex@example.com', command: 'rebase',
  old: 'notes.md', new: 'docs/notes.md', base: 'origin/main', from: 'HEAD~2', to: 'HEAD',
  tag: 'v1.2.0', commit: 'a1b2c3d', text: 'LoginService', good: 'v1.1.0',
  dir: '../login', archive: 'release.zip',
};

const overrides = {
  stash: { message: 'WIP login form' },
  stashAll: { message: 'WIP login form' },
  tag: { message: 'Release 1.2.0' },
  show: { commit: 'HEAD' },
  revert: { commit: 'HEAD' },
  message: { text: 'login' },
  ignore: { file: 'build/output.log' },
  untrack: { file: 'local.settings.json' },
  hard: { commit: 'HEAD' },
  rename: { branch: 'feature/sign-in' },
};

export function example({ id, cmd }) {
  return cmd.replace(/<([\w-]+)>/g, (_, key) => overrides[id]?.[key] ?? samples[key]);
}

export function selectExample(field, command) {
  const param = command.cmd.match(/<([\w-]+)>/);
  if (param && field.value === example(command)) {
    const value = overrides[command.id]?.[param[1]] ?? samples[param[1]];
    field.setSelectionRange(param.index, param.index + value.length);
  } else {
    field.select();
  }
}

const stopWords = new Set(['i', 'my', 'a', 'the', 'how', 'do', 'to', 'can', 'is']);
const aliases = new Map([
  ['unstage', ['unstage', 'mixed']],
  ['git checkout -b', ['new']],
]);

export function filterCommands(topic, query, favorites) {
  const search = query.trim().replace(/\?+$/, '');
  const terms = search.split(/\s+/).filter(term => !stopWords.has(term.toLowerCase()));
  const alias = aliases.get(terms.join(' ').toLowerCase());

  function matches(group, command) {
    if (topic === 'fav' && !favorites.has(command.id)) return false;
    if (!search) return true;
    if (alias) return alias.includes(command.id);
    const text = [command.cmd, command.brief, command.keywords, command.warn, group.name].join(' ').toLowerCase();
    return terms.every(term => term.startsWith('-')
      ? command.cmd.split(/\s+/).some(flag => flag === term || flag.startsWith(term + '=') ||
        (term.length > 2 && flag.startsWith(term)))
      : text.includes(term.toLowerCase()));
  }

  return topics
    .filter(group => topic === 'all' || topic === 'fav' || topic === group.id)
    .map(group => ({ ...group, items: group.items.filter(command => matches(group, command)) }))
    .filter(group => group.items.length);
}
