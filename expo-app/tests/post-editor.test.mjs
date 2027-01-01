import assert from 'node:assert/strict';
import test from 'node:test';

import { createPostChangeStore } from '../src/utils/post-change-store.ts';
import { getPostFormErrors } from '../src/utils/post-validation.ts';

test('post fields reject whitespace and validate trimmed code-point limits', () => {
  assert.ok(getPostFormErrors(' \n', ' \t').title);
  assert.ok(getPostFormErrors(' \n', ' \t').content);
  assert.deepEqual(getPostFormErrors(` ${'😀'.repeat(200)} `, ` ${'가'.repeat(20000)} `), { title: undefined, content: undefined });
  assert.ok(getPostFormErrors('😀'.repeat(201), '내용').title);
  assert.ok(getPostFormErrors('제목', '가'.repeat(20001)).content);
});

test('post mutations invalidate queries without mutating older snapshots', () => {
  const store = createPostChangeStore();
  const initial = store.getSnapshot();
  let calls = 0;
  const unsubscribe = store.subscribe(() => calls++);
  store.record('a', 'created');
  const created = store.getSnapshot();
  store.record('b', 'updated');
  assert.equal(store.getSnapshot().versions.get('a'), 1);
  store.record('a', 'deleted');
  assert.equal(store.getSnapshot().revision, 3);
  assert.equal(store.getSnapshot().deleted.has('a'), true);
  assert.equal(initial.revision, 0);
  assert.equal(initial.versions.size, 0);
  assert.equal(created.deleted.has('a'), false);
  assert.equal(created.versions.get('a'), 1);
  assert.equal(calls, 3);
  unsubscribe();
  store.record('a', 'updated');
  assert.equal(calls, 3);
  assert.equal(store.getSnapshot().deleted.has('a'), false);
  assert.equal(store.getServerSnapshot(), initial);
});
