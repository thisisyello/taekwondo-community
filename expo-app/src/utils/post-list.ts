import type { BoardFilterType, BoardPostsPage, Post, PostSortType } from '../types/board';

export const POSTS_PER_PAGE = 5;

export function getBoardPageInfo(offset: number, receivedCount: number, totalCount: number | null) {
  if (!Number.isSafeInteger(offset) || offset < 0 ||
    !Number.isInteger(receivedCount) || receivedCount < 0 || receivedCount > POSTS_PER_PAGE ||
    (totalCount !== null && (!Number.isSafeInteger(totalCount) || totalCount < 0))) {
    throw new Error('게시글 페이지 응답을 확인하지 못했습니다.');
  }
  const nextOffset = offset + receivedCount;
  return { totalCount, nextOffset, hasMore: receivedCount === POSTS_PER_PAGE && (totalCount === null || nextOffset < totalCount) };
}

export function mergeBoardPostsPages(previous: BoardPostsPage, next: BoardPostsPage): BoardPostsPage {
  const posts = new Map(previous.posts.map((post) => [post.id, post]));
  for (const post of next.posts) posts.set(post.id, post);
  // Advance by consumed server rows, not the deduplicated list length.
  return { ...next, totalCount: next.totalCount ?? previous.totalCount, posts: [...posts.values()] };
}

export function selectPosts(posts: readonly Post[], board: BoardFilterType, sort: PostSortType) {
  return posts.filter((post) => board === 'all' || post.board === board).sort((first, second) => {
    if (sort === 'mostCommented' && second.commentCount !== first.commentCount) {
      return second.commentCount - first.commentCount;
    }
    const difference = Date.parse(second.createdAt) - Date.parse(first.createdAt);
    return (sort === 'oldest' ? -difference : difference) || first.id.localeCompare(second.id);
  });
}
