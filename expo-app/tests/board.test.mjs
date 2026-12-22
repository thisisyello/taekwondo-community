import assert from 'node:assert/strict';
import { test } from 'node:test';

import { samplePosts } from '../src/data/sample-posts.ts';
import { BOARD_FILTER_OPTIONS, POST_SORT_OPTIONS } from '../src/types/board.ts';
import { formatDate } from '../src/utils/date.ts';
import { POSTS_PER_PAGE, selectPosts } from '../src/utils/post-list.ts';

test('main screen fixtures cover every board and three five-item pages without duplicate IDs', () => {
  assert.equal(samplePosts.length, 15);
  assert.equal(new Set(samplePosts.map((post) => post.id)).size, 15);
  assert.equal(POSTS_PER_PAGE, 5);
  assert.equal(POST_SORT_OPTIONS.length, 3);
  for (const { type } of BOARD_FILTER_OPTIONS) {
    const posts = selectPosts(samplePosts, type, 'latest');
    assert.ok(posts.length > 0);
    if (type !== 'all') assert.ok(posts.every((post) => post.board === type));
  }
});

test('board sorting preserves fixture order and uses creation dates to resolve comment ties', () => {
  const originalIds = samplePosts.map((post) => post.id);
  const latest = selectPosts(samplePosts, 'all', 'latest');
  const oldest = selectPosts(samplePosts, 'all', 'oldest');
  assert.equal(latest[0].id, 'sample-15');
  assert.equal(oldest[0].id, 'sample-1');
  assert.deepEqual(latest.map((post) => post.id), oldest.map((post) => post.id).reverse());
  const commented = selectPosts(samplePosts, 'all', 'mostCommented');
  for (let index = 1; index < commented.length; index++) {
    const first = commented[index - 1], second = commented[index];
    assert.ok(first.commentCount >= second.commentCount);
    if (first.commentCount === second.commentCount) assert.ok(Date.parse(first.createdAt) >= Date.parse(second.createdAt));
  }
  assert.deepEqual(samplePosts.map((post) => post.id), originalIds);
});

test('five-item slices contain no overlap and the final slice has no remaining posts', () => {
  const posts = selectPosts(samplePosts, 'all', 'latest');
  const first = posts.slice(0, POSTS_PER_PAGE);
  const second = posts.slice(POSTS_PER_PAGE, POSTS_PER_PAGE * 2);
  const third = posts.slice(POSTS_PER_PAGE * 2, POSTS_PER_PAGE * 3);
  assert.equal(first.length, 5);
  assert.equal(second.length, 5);
  assert.equal(third.length, 5);
  assert.equal(new Set([...first, ...second, ...third].map((post) => post.id)).size, 15);
  assert.equal(posts.slice(POSTS_PER_PAGE * 3).length, 0);
});

test('board dates retain relative dates and always include a year on full dates', () => {
  const now = new Date(2026, 11, 22, 15, 0);
  assert.equal(formatDate(new Date(2026, 11, 22, 15, 0).toISOString(), now), '방금 전');
  assert.equal(formatDate(new Date(2026, 11, 22, 14, 30).toISOString(), now), '30분 전');
  assert.equal(formatDate(new Date(2026, 11, 22, 13, 0).toISOString(), now), '2시간 전');
  assert.equal(formatDate(new Date(2026, 11, 21, 10, 0).toISOString(), now), '어제');
  assert.equal(formatDate(new Date(2026, 11, 20).toISOString(), now), '2026.12.20');
  assert.equal(formatDate(new Date(2025, 11, 20).toISOString(), now), '2025.12.20');
  assert.equal(formatDate('invalid', now), '-');
});
