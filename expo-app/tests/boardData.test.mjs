import assert from 'node:assert/strict';
import { test } from 'node:test';

import { samplePosts } from '../src/data/sample-posts.ts';
import { isPostId, mapPost, parsePostLikeState, parsePostViewCount } from '../src/utils/board-data.ts';
import { getBoardPageInfo, mergeBoardPostsPages } from '../src/utils/post-list.ts';

const id = '00000000-0000-0000-0000-000000000001';
const row = {
  id, author_id: id, board: 'free', title: 'DB title', content: 'DB content',
  view_count: 23, created_at: '2026-12-23T00:00:00Z', updated_at: '2026-12-23T01:00:00Z',
  author: { id, nickname: 'DB author' }, comments: [{ count: 7 }],
};

test('view RPC accepts nonnegative integer counts and a deleted-row null result', () => {
  assert.equal(parsePostViewCount(0), 0);
  assert.equal(parsePostViewCount(24), 24);
  assert.equal(parsePostViewCount(null), null);
  for (const value of [undefined, '24', -1, 1.5, NaN, Infinity, {}, [], Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => parsePostViewCount(value), /조회수 응답/);
  }
});

test('detail IDs accept UUIDs and reject sample IDs, partial and malformed paths', () => {
  assert.equal(isPostId(id), true);
  assert.equal(isPostId('ABCDEF00-0000-0000-0000-000000000001'), true);
  for (const value of ['', '1', 'sample-1', 'invalid', `${id}/extra`, `${id} `, id.replaceAll('-', '')]) {
    assert.equal(isPostId(value), false);
  }
});

test('detail mapping preserves complete titles, body line breaks and edited dates', () => {
  const title = '긴 게시글 제목 '.repeat(20), content = '첫 번째 줄\n\n두 번째 줄\n' + '본문'.repeat(200);
  const post = mapPost({ ...row, title, content });
  assert.equal(post.title, title);
  assert.equal(post.content, content);
  assert.notEqual(post.createdAt, post.updatedAt);
});

test('database posts map author, dates, views, comments and aggregate likes without sample values', () => {
  const likes = parsePostLikeState({ post_id: id, like_count: 9, is_liked: false });
  assert.deepEqual(mapPost(row, likes), {
    id, board: 'free', title: 'DB title', content: 'DB content', author: { id, nickname: 'DB author' },
    createdAt: row.created_at, updatedAt: row.updated_at, viewCount: 23, commentCount: 7, likeCount: 9, isLiked: false,
  });
  const deleted = mapPost({ ...row, author_id: null, author: null, comments: [] });
  assert.deepEqual(deleted.author, { id: null, nickname: '탈퇴한 회원' });
  assert.equal(deleted.commentCount, 0);
  assert.equal(deleted.likeCount, 0);
});

test('malformed aggregate like responses fail instead of displaying untrusted counts', () => {
  for (const value of [null, {}, { post_id: 'invalid', like_count: 0, is_liked: false },
    { post_id: id, like_count: -1, is_liked: false }, { post_id: id, like_count: '9', is_liked: false },
    { post_id: id, like_count: 1.5, is_liked: false }, { post_id: id, like_count: 9, is_liked: 'false' }]) {
    assert.throws(() => parsePostLikeState(value), /공감 응답/);
  }
});

test('server pagination stops for exact totals, short or empty pages and handles missing totals', () => {
  assert.deepEqual(getBoardPageInfo(0, 5, 12), { totalCount: 12, nextOffset: 5, hasMore: true });
  assert.deepEqual(getBoardPageInfo(5, 5, 10), { totalCount: 10, nextOffset: 10, hasMore: false });
  assert.equal(getBoardPageInfo(10, 2, 12).hasMore, false);
  assert.equal(getBoardPageInfo(0, 0, 0).hasMore, false);
  assert.equal(getBoardPageInfo(0, 5, null).hasMore, true);
  assert.equal(getBoardPageInfo(5, 4, null).hasMore, false);
  for (const args of [[-1, 5, 12], [0, 6, 12], [0, 2.5, 12], [0, 5, -1]]) {
    assert.throws(() => getBoardPageInfo(...args), /페이지 응답/);
  }
});

test('merging pages removes overlap, refreshes repeated posts and retains the server offset', () => {
  const previous = { posts: samplePosts.slice(0, 5), totalCount: 12, nextOffset: 5, hasMore: true };
  const updated = { ...samplePosts[4], viewCount: 99 };
  const next = { posts: [updated, ...samplePosts.slice(5, 9)], totalCount: null, nextOffset: 10, hasMore: true };
  const merged = mergeBoardPostsPages(previous, next);
  assert.equal(merged.posts.length, 9);
  assert.equal(merged.posts[4].viewCount, 99);
  assert.equal(merged.nextOffset, 10);
  assert.equal(merged.totalCount, 12);
  assert.equal(previous.posts[4].viewCount, samplePosts[4].viewCount);
});
