import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createPostLikeStore } from '../src/utils/post-like-store.ts';

const value = (liked, count = 2) => ({ post_id: 'post', like_count: count, is_liked: liked });

test('member reads and completed mutations share authoritative state with every subscriber', () => {
  const store = createPostLikeStore();
  store.setViewer('member');
  let changes = 0; store.subscribe(() => changes++);
  store.applyRead(store.beginRead(), [value(false)]);
  const before = store.getSnapshot();
  const ticket = store.beginMutation('post', 'member');
  assert.ok(ticket); assert.ok(store.getSnapshot().pending.has('post'));
  assert.equal(store.finishMutation(ticket, value(true, 3)), true);
  assert.equal(store.getSnapshot().states.get('post').is_liked, true);
  assert.equal(store.getSnapshot().states.get('post').like_count, 3);
  assert.equal(store.getSnapshot().pending.size, 0);
  assert.equal(before.states.get('post').is_liked, false);
  assert.equal(changes, 3);
  assert.equal(store.getServerSnapshot().states.size, 0);
});

test('only one mutation per post can be in flight and a failure preserves the previous state', () => {
  const store = createPostLikeStore(); store.setViewer('member');
  store.applyRead(store.beginRead(), [value(false)]);
  const ticket = store.beginMutation('post', 'member');
  assert.equal(store.beginMutation('post', 'member'), null);
  store.finishMutation(ticket);
  assert.equal(store.getSnapshot().states.get('post').like_count, 2);
  assert.ok(store.beginMutation('post', 'member'));
  assert.equal(store.beginMutation('other', 'different-member'), null);
});

test('reads started before or during a mutation cannot undo its server result', () => {
  const store = createPostLikeStore(); store.setViewer('member');
  const oldRead = store.beginRead();
  const ticket = store.beginMutation('post', 'member');
  const during = store.beginRead();
  store.applyRead(during, [value(false)]);
  assert.equal(store.getSnapshot().states.has('post'), false);
  store.finishMutation(ticket, value(true, 3));
  store.applyRead(oldRead, [value(false)]);
  store.applyRead(during, [value(false)]);
  assert.equal(store.getSnapshot().states.get('post').is_liked, true);
  store.applyRead(store.beginRead(), [value(false, 1)]);
  assert.equal(store.getSnapshot().states.get('post').like_count, 1);
});

test('logout and signing back in invalidate pending reads, mutations and personal flags', () => {
  const store = createPostLikeStore(); store.setViewer('member');
  store.applyRead(store.beginRead(), [value(true, 3)]);
  const oldRead = store.beginRead(), oldMutation = store.beginMutation('post', 'member');
  store.setViewer(null);
  assert.equal(store.getSnapshot().states.size, 0);
  store.setViewer('member');
  assert.equal(store.applyRead(oldRead, [value(true, 3)]), false);
  assert.equal(store.finishMutation(oldMutation, value(false)), false);
  assert.equal(store.getSnapshot().states.size, 0);
});

test('unchanged viewer notifications keep current flags and another account starts empty', () => {
  const store = createPostLikeStore(); store.setViewer('member');
  store.applyRead(store.beginRead(), [value(true)]);
  const snapshot = store.getSnapshot(); store.setViewer('member');
  assert.strictEqual(store.getSnapshot(), snapshot);
  store.setViewer('another-member');
  assert.equal(store.getSnapshot().states.size, 0);
  assert.equal(store.getSnapshot().pending.size, 0);
});
