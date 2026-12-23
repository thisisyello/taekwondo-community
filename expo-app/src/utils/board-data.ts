import type { BoardType, Post } from '../types/board';

export type PostRow = {
  id: string;
  author_id: string | null;
  board: BoardType;
  title: string;
  content: string;
  view_count: number;
  created_at: string;
  updated_at: string;
  author: { id: string; nickname: string } | null;
  comments: { count: number }[];
};

export type PostLikeState = { post_id: string; like_count: number; is_liked: boolean };

export function isPostId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function parsePostViewCount(value: unknown): number | null {
  if (value === null) return null;
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new Error('조회수 응답을 확인하지 못했습니다.');
  }
  return value;
}

export function parsePostLikeState(value: unknown): PostLikeState {
  if (typeof value !== 'object' || value === null ||
    !('post_id' in value) || typeof value.post_id !== 'string' ||
    !isPostId(value.post_id) ||
    !('like_count' in value) || typeof value.like_count !== 'number' || !Number.isSafeInteger(value.like_count) || value.like_count < 0 ||
    !('is_liked' in value) || typeof value.is_liked !== 'boolean') {
    throw new Error('공감 응답을 확인하지 못했습니다.');
  }
  return { post_id: value.post_id, like_count: value.like_count, is_liked: value.is_liked };
}

export function mapPost(row: PostRow, likes?: PostLikeState): Post {
  return {
    id: row.id, board: row.board, title: row.title, content: row.content,
    author: { id: row.author_id, nickname: row.author?.nickname ?? '탈퇴한 회원' },
    createdAt: row.created_at, updatedAt: row.updated_at,
    viewCount: row.view_count, commentCount: row.comments[0]?.count ?? 0,
    likeCount: likes?.like_count ?? 0, isLiked: likes?.is_liked ?? false,
  };
}
