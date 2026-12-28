import { getPublicSupabase, getSupabase } from '@/lib/supabase';
import type { Comment } from '@/types/board';
import { isPostId } from '@/utils/board-data';
import { getCommentContentError } from '@/utils/comment-threads';

type CommentRow = {
  id: string; post_id: string; parent_id: string | null; author_id: string | null;
  content: string; created_at: string; updated_at: string;
  author: { id: string; nickname: string } | null;
};

const select = 'id,post_id,parent_id,author_id,content,created_at,updated_at,author:profiles!comments_author_id_fkey(id,nickname)';
const mapComment = (row: CommentRow): Comment => ({
  id: row.id, postId: row.post_id, parentId: row.parent_id ?? null, content: row.content,
  author: { id: row.author_id, nickname: row.author?.nickname ?? '탈퇴한 회원' }, createdAt: row.created_at, updatedAt: row.updated_at,
});

function validateIds(postId: string, commentId?: string) {
  if (!isPostId(postId) || (commentId !== undefined && !isPostId(commentId))) throw new Error('유효하지 않은 게시글 또는 댓글입니다.');
}
function validateContent(content: string) {
  const error = getCommentContentError(content);
  if (error) throw new Error(error);
}
async function member(viewerId: string) {
  const client = getSupabase();
  const { data, error } = await client.auth.getSession();
  if (error || !data.session || data.session.user.id !== viewerId) throw new Error('로그인이 만료되었습니다. 다시 로그인해주세요.');
  return { client, authorization: `Bearer ${data.session.access_token}` };
}
function writeError(code: string) {
  if (code === '23503') return new Error('게시글 또는 상위 댓글이 없거나 삭제되었습니다.');
  if (['42501', 'PGRST301', 'PGRST302'].includes(code)) return new Error('권한이 없거나 로그인이 만료되었습니다. 다시 로그인해주세요.');
  return new Error('댓글 요청을 처리하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.');
}

export async function getPostComments(postId: string, signal: AbortSignal): Promise<Comment[]> {
  validateIds(postId);
  const comments: Comment[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await getPublicSupabase().from('comments').select(select).eq('post_id', postId)
      .order('created_at', { ascending: true }).order('id', { ascending: true }).range(offset, offset + 99).abortSignal(signal).returns<CommentRow[]>();
    if (error || !Array.isArray(data)) throw new Error('댓글을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
    comments.push(...data.map(mapComment));
    if (data.length < 100) return comments;
  }
}

export async function createComment(postId: string, content: string, parentId: string | null, viewerId: string) {
  validateIds(postId, parentId ?? undefined); validateContent(content);
  const { client, authorization } = await member(viewerId);
  const { data, error } = await client.from('comments').insert({ post_id: postId, parent_id: parentId, content: content.trim() })
    .select(select).setHeader('Authorization', authorization).retry(false).single<CommentRow>();
  if (error) throw writeError(error.code);
  return mapComment(data);
}

export async function updateComment(postId: string, commentId: string, content: string, viewerId: string) {
  validateIds(postId, commentId); validateContent(content);
  const { client, authorization } = await member(viewerId);
  const { data, error } = await client.from('comments').update({ content: content.trim() })
    .eq('id', commentId).eq('post_id', postId).eq('author_id', viewerId).select(select)
    .setHeader('Authorization', authorization).retry(false).maybeSingle<CommentRow>();
  if (error) throw writeError(error.code);
  if (!data) throw new Error('댓글이 삭제되었거나 수정할 권한이 없습니다.');
  return mapComment(data);
}

export async function deleteComment(postId: string, commentId: string, viewerId: string) {
  validateIds(postId, commentId);
  const { client, authorization } = await member(viewerId);
  const { data, error } = await client.from('comments').delete().eq('id', commentId).eq('post_id', postId).eq('author_id', viewerId)
    .select('id').setHeader('Authorization', authorization).retry(false).maybeSingle<{ id: string }>();
  if (error) throw writeError(error.code);
  if (!data) throw new Error('댓글이 삭제되었거나 삭제할 권한이 없습니다.');
}
