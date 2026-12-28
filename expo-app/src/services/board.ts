import { getPublicSupabase, getSupabase } from '@/lib/supabase';
import type { BoardPostsPage, BoardQueryFilters, Post } from '@/types/board';
import { isPostId, mapPost, parsePostLikeState, parsePostViewCount, type PostLikeState, type PostRow } from '@/utils/board-data';
import { getBoardPageInfo, POSTS_PER_PAGE } from '@/utils/post-list';

// Computed-field sorting needs the full posts row, just as in the existing web app.
const postSelect = '*,author:profiles!posts_author_id_fkey(id,nickname),comments(count)';

export async function getPostLikeStates(ids: string[], signal: AbortSignal, member = false) {
  const client = member ? getSupabase() : getPublicSupabase();
  const states = new Map<string, PostLikeState>();
  for (let offset = 0; offset < ids.length; offset += 100) {
    const batch = ids.slice(offset, offset + 100);
    const { data, error } = await client.rpc('get_post_like_states', { p_post_ids: batch }).abortSignal(signal);
    if (error || !Array.isArray(data)) throw new Error('공감 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
    for (const row of data) {
      const state = parsePostLikeState(row);
      if (batch.includes(state.post_id)) states.set(state.post_id, state);
    }
  }
  return states;
}

export async function setPostLike(postId: string, liked: boolean, viewerId: string): Promise<PostLikeState> {
  if (!isPostId(postId)) throw new Error('유효하지 않은 게시글입니다.');
  const client = getSupabase();
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  const session = sessionData.session;
  if (sessionError || !session || session.user.id !== viewerId) throw new Error('로그인이 만료되었습니다. 다시 로그인해주세요.');
  // Bind the write to the member who pressed the button, even if accounts switch.
  const { data, error } = await client.rpc('set_post_like', { p_post_id: postId, p_liked: liked })
    .setHeader('Authorization', `Bearer ${session.access_token}`).retry(false).single();
  if (error) {
    if (error.code === 'P0002') throw new Error('게시글이 없거나 삭제되었습니다.');
    if (['42501', 'PGRST301', 'PGRST302'].includes(error.code)) throw new Error('로그인이 만료되었거나 공감할 권한이 없습니다. 다시 로그인해주세요.');
    throw new Error('공감을 저장하지 못했습니다. 잠시 후 다시 시도해주세요.');
  }
  const state = parsePostLikeState(data);
  if (state.post_id !== postId) throw new Error('공감 응답을 확인하지 못했습니다.');
  return state;
}

export async function getBoardPostsPage(signal: AbortSignal, { board = 'all', sort = 'latest' }: BoardQueryFilters = {}, offset = 0): Promise<BoardPostsPage> {
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('유효하지 않은 게시글 페이지입니다.');
  const client = getPublicSupabase();
  let request = client.from('posts').select(postSelect, { count: 'exact' });
  if (board !== 'all') request = request.eq('board', board);
  if (sort === 'mostCommented') request = request.order('comment_count', { ascending: false });
  const ascending = sort === 'oldest';
  const { data, count, error } = await request.order('created_at', { ascending }).order('id', { ascending })
    .range(offset, offset + POSTS_PER_PAGE - 1).abortSignal(signal).returns<PostRow[]>();
  if (error) throw new Error('게시글 목록을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
  if (!Array.isArray(data)) throw new Error('게시글 목록 응답을 확인하지 못했습니다.');
  const pageInfo = getBoardPageInfo(offset, data.length, count);
  if (!data.length) return { ...pageInfo, posts: [] };

  const likes = await getPostLikeStates(data.map((row) => row.id), signal);
  return { ...pageInfo, posts: data.map((row) => mapPost(row, likes.get(row.id))) };
}

export async function getPostDetail(postId: string, signal: AbortSignal): Promise<Post | null> {
  if (!isPostId(postId)) return null;
  const { data, error } = await getPublicSupabase().from('posts').select(postSelect)
    .eq('id', postId).abortSignal(signal).maybeSingle<PostRow>();
  if (error) throw new Error('게시글을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
  if (!data) return null;
  const likes = await getPostLikeStates([data.id], signal);
  return mapPost(data, likes.get(data.id));
}

export async function incrementPostViewCount(postId: string): Promise<number | null> {
  if (!isPostId(postId)) throw new Error('유효하지 않은 게시글입니다.');
  // Retrying this non-idempotent RPC after a lost response could count a visit twice.
  const { data, error } = await getPublicSupabase().rpc('increment_post_view_count', { p_post_id: postId }).retry(false);
  if (error) throw new Error('조회수를 갱신하지 못했습니다.');
  return parsePostViewCount(data);
}
