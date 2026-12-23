import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createPostViewStore } from '../src/utils/post-view-store.ts';

test('view-count updates publish immutable snapshots to list and detail subscribers', () => {
  const store = createPostViewStore();
  const initial = store.getSnapshot();
  let listUpdates = 0, detailUpdates = 0;
  const stopList = store.subscribe(() => listUpdates++);
  const stopDetail = store.subscribe(() => detailUpdates++);
  store.record('post-1', 24);
  assert.equal(store.getSnapshot().get('post-1'), 24);
  assert.equal(initial.size, 0);
  assert.equal(listUpdates, 1);
  assert.equal(detailUpdates, 1);
  assert.strictEqual(store.getServerSnapshot(), initial);
  stopDetail();
  store.record('post-1', 25);
  assert.equal(listUpdates, 2);
  assert.equal(detailUpdates, 1);
  stopList();
});

test('late or repeated RPC responses cannot reduce a newer count or trigger extra notifications', () => {
  const store = createPostViewStore();
  let updates = 0;
  store.subscribe(() => updates++);
  store.record('post-1', 25);
  const current = store.getSnapshot();
  store.record('post-1', 24);
  store.record('post-1', 25);
  assert.strictEqual(store.getSnapshot(), current);
  assert.equal(updates, 1);
  store.record('post-2', 0);
  assert.equal(store.getSnapshot().get('post-2'), 0);
});

test('the synchronization cache is bounded and never persists data into the server snapshot', () => {
  const store = createPostViewStore();
  for (let index = 0; index < 300; index++) store.record(`post-${index}`, index);
  assert.equal(store.getSnapshot().size, 256);
  assert.equal(store.getSnapshot().has('post-0'), false);
  assert.equal(store.getSnapshot().get('post-299'), 299);
  assert.equal(store.getServerSnapshot().size, 0);
});
