import assert from 'node:assert/strict';
import { test } from 'node:test';

import { flattenCommentThreads, getCommentContentError, removeCommentBranch } from '../src/utils/comment-threads.ts';
import { createCommentCountStore } from '../src/utils/comment-count-store.ts';

const make = (id, parentId = null, author = id) => ({ id, parentId, postId: 'post', content: id, author: { id: author, nickname: author }, createdAt: '2026-12-28T00:00:00Z', updatedAt: '2026-12-28T00:00:00Z' });

test('comment validation rejects blank and overlong input using database-compatible character lengths', () => {
  assert.match(getCommentContentError(' \n\t'), /입력/);
  assert.equal(getCommentContentError('  댓글  '), undefined);
  assert.equal(getCommentContentError('가'.repeat(2000)), undefined);
  assert.match(getCommentContentError('가'.repeat(2001)), /2,000/);
  assert.equal(getCommentContentError('😀'.repeat(2000)), undefined);
  assert.match(getCommentContentError('😀'.repeat(2001)), /2,000/);
});

test('replies are ordered under parents and preserve the parent author at every level', () => {
  const rows = [make('root2'), make('child', 'root1'), make('grandchild', 'child'), make('root1')];
  const result = flattenCommentThreads(rows);
  assert.deepEqual(result.map(({ comment }) => comment.id), ['root1', 'child', 'grandchild', 'root2']);
  assert.deepEqual(result.map(({ depth }) => depth), [0, 1, 2, 0]);
  assert.equal(result[2].parentAuthor, 'child');
  assert.deepEqual(rows.map((row) => row.id), ['root2', 'child', 'grandchild', 'root1']);
});

test('legacy orphaned and cyclic branches remain finite and visible', () => {
  const rows = [make('orphan', 'missing'), make('a', 'b'), make('b', 'a'), make('self', 'self')];
  const result = flattenCommentThreads(rows);
  assert.equal(result.length, 4);
  assert.equal(new Set(result.map(({ comment }) => comment.id)).size, 4);
});

test('deep reply chains are processed iteratively and deletion removes the complete branch', () => {
  const rows = Array.from({ length: 3000 }, (_, index) => make(String(index).padStart(4, '0'), index ? String(index - 1).padStart(4, '0') : null));
  assert.equal(flattenCommentThreads(rows).length, 3000);
  assert.equal(flattenCommentThreads(rows).at(-1).depth, 2999);
  assert.equal(removeCommentBranch(rows, '0000').length, 0);
  assert.equal(removeCommentBranch(rows, '0010').length, 10);
});

test('branch deletion includes replies by other members but leaves sibling threads untouched', () => {
  const rows = [make('a'), make('b', 'a', 'other'), make('c', 'b', 'third'), make('d')];
  assert.deepEqual(removeCommentBranch(rows, 'a').map((row) => row.id), ['d']);
  assert.equal(rows.length, 4);
});

test('comment counts accept decreases and ignore reads started before a successful mutation', () => {
  const store = createCommentCountStore();
  let notifications = 0; store.subscribe(() => notifications++);
  store.applyRead(store.beginRead(), [['post', 5]]);
  const old = store.beginRead();
  store.recordMutation('post', 2);
  store.applyRead(old, [['post', 5]]);
  assert.equal(store.getSnapshot().get('post'), 2);
  store.applyRead(store.beginRead(), [['post', 0]]);
  assert.equal(store.getSnapshot().get('post'), 0);
  assert.equal(store.getServerSnapshot().size, 0);
  assert.equal(notifications, 4);
});
