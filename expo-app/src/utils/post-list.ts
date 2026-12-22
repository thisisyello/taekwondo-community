import type { BoardFilterType, Post, PostSortType } from '../types/board';

export const POSTS_PER_PAGE = 5;

export function selectPosts(posts: readonly Post[], board: BoardFilterType, sort: PostSortType) {
  return posts.filter((post) => board === 'all' || post.board === board).sort((first, second) => {
    if (sort === 'mostCommented' && second.commentCount !== first.commentCount) {
      return second.commentCount - first.commentCount;
    }
    const difference = Date.parse(second.createdAt) - Date.parse(first.createdAt);
    return (sort === 'oldest' ? -difference : difference) || first.id.localeCompare(second.id);
  });
}
