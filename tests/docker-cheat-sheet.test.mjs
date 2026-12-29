import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commands, filterCommands } from '../app/tools/docker-cheat-sheet/commands.mjs';
import { topics } from '../app/tools/docker-cheat-sheet/reference.mjs';

test('Docker reference keeps its section order, links, examples and cautions', () => {
  assert.deepEqual(topics.map(({ id, items }) => [id, items.length]), [
    ['image-cleanup', 6], ['system-cleanup', 11], ['containers', 11],
    ['images', 15], ['compose', 14], ['debug', 10],
    ['volumes', 9], ['networks', 7], ['engine', 7],
  ]);
  for (const { docs, intro, items } of topics) {
    assert.match(docs, /^https:\/\/docs\.docker\.com\/reference\/cli\/docker\//);
    assert.ok(intro);
    for (const { id, cmd, brief } of items) {
      assert.ok(id && brief);
      assert.match(cmd, /^docker /);
    }
  }
  assert.equal(commands.size, 90);
  assert.equal(new Set([...commands.values()].map(item => item.cmd)).size, 90);
  assert.equal(commands.get('image-prune-week').cmd, 'docker image prune --filter "until=168h"');
  assert.equal(commands.get('inspect-oom').cmd, "docker inspect -f '{{.State.OOMKilled}}' api");
  assert.deepEqual([...commands.values()].filter(item => item.warn).map(item => item.id), [
    'image-prune-all', 'container-prune', 'container-prune-week', 'system-prune',
    'system-prune-all', 'system-prune-volumes', 'rm', 'push', 'compose-down',
    'compose-down-volumes', 'volume-rm', 'volume-prune', 'volume-prune-all',
  ]);
});

test('Docker search matches section names, task aliases, flags and saved commands together', () => {
  const ids = (query, saved) => filterCommands(query, saved).flatMap(group => group.items.map(item => item.id));
  assert.deepEqual(filterCommands('  '), topics);
  assert.deepEqual(ids('  PRUNING    images  '), ids('prune image'));
  assert.deepEqual(ids('pruned   older  7'), ['image-prune-week']);
  assert.deepEqual(ids('debugging 137'), ['inspect-oom']);
  assert.deepEqual(ids('--filter'), ['image-prune-week', 'container-prune-week', 'ps-ancestor', 'ps-volume']);
  assert.deepEqual(ids('docker compose down -v'), ['compose-down-volumes']);
  assert.deepEqual(ids('docker volume prune -a'), ['volume-prune-all', 'system-prune-all']);
  assert.deepEqual(ids('--no-such-option'), []);

  const saved = new Set(['volume-prune-all', 'image-prune', 'build', 'unknown']);
  assert.deepEqual(ids('', saved), ['image-prune', 'build', 'volume-prune-all']);
  assert.deepEqual(ids('pruning', saved), ['image-prune', 'volume-prune-all']);
  assert.deepEqual(ids('container', new Set()), []);
  assert.equal(ids('').length, 90);
});

test('exact Docker commands rank first for the Enter shortcut', () => {
  for (const { id, cmd } of commands.values()) {
    for (const query of [cmd, cmd.slice('docker '.length)]) {
      assert.equal(filterCommands(query)[0]?.items[0].id, id, query);
    }
  }
});
