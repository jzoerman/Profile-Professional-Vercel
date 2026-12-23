import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commands, example, filterCommands } from '../app/tools/git-cheat-sheet/commands.mjs';
import { topics, undoCases, workflows } from '../app/tools/git-cheat-sheet/reference.mjs';

test('Git reference preserves unique topics, commands, warnings and complete examples', () => {
  assert.equal(topics.length, 12);
  assert.equal(new Set(topics.map(topic => topic.id)).size, topics.length);
  assert.equal(topics.flatMap(topic => topic.items).length, 100);
  assert.equal(commands.size, 100);
  assert.equal([...commands.values()].filter(item => item.warn).length, 20);
  for (const command of commands.values()) {
    assert.ok(command.brief && command.detail);
    assert.match(example(command), /^git /);
    assert.doesNotMatch(example(command), /<|>|undefined/);
  }
  assert.equal(example(commands.get('hard')), 'git reset --hard HEAD');
  assert.ok(commands.get('hard').warn);
  assert.equal(example(commands.get('tag')), 'git tag -a v1.2.0 -m "Release 1.2.0"');
});

test('Git search combines topic, favorites, task aliases and case-sensitive flags', () => {
  const favorites = new Set(['status', 'unstage', 'staged']);
  const ids = (query, topic = 'all') => filterCommands(topic, query, favorites)
    .flatMap(group => group.items.map(command => command.id));

  assert.deepEqual(ids('git checkout -b'), ['new']);
  assert.deepEqual(ids('How do I unstage?'), ['unstage', 'mixed']);
  assert.deepEqual(ids('-S'), ['pickaxe']);
  assert.deepEqual(ids('-s'), []);
  assert.deepEqual(ids('--force'), ['lease']);
  assert.deepEqual(ids('--staged'), ['staged', 'unstage']);
  assert.deepEqual(ids('--staged', 'daily'), ['staged']);
  assert.deepEqual(ids('', 'fav'), ['status', 'staged', 'unstage']);
  assert.deepEqual(ids('unstage', 'fav'), ['unstage']);
  assert.deepEqual(ids('not-a-command'), []);
});

test('Git workflows and recovery options reference valid commands and retain warnings', () => {
  assert.equal(workflows.length, 7);
  assert.equal(undoCases.length, 6);
  for (const flow of workflows) {
    assert.ok(flow.steps.length);
    for (const step of flow.steps) assert.match(step.command, /^git /);
  }
  const options = undoCases.flatMap(scenario => scenario.options);
  assert.equal(options.length, 14);
  for (const option of options) {
    assert.ok(option.commands.length && option.outcome);
    for (const item of option.commands) {
      assert.ok(commands.has(item.id), item.id);
      if (item.example) assert.match(item.example, /^git /);
    }
  }
  const discard = undoCases[0].options[1].commands.at(-1);
  assert.equal(commands.get(discard.id).warn, 'Overwrites local edits');
});
