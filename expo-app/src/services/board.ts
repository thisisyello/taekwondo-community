import { getPublicSupabase, getSupabase } from '@/lib/supabase';
import { BOARD_LABELS, type BoardPostsPage, type BoardQueryFilters, type Post, type PostFormData } from '@/types/board';
import { isPostId, mapPost, parsePostLikeState, parsePostViewCount, type PostLikeState, type PostRow } from '@/utils/board-data';
import { getBoardPageInfo, POSTS_PER_PAGE } from '@/utils/post-list';
import { getPostFormErrors } from '@/utils/post-validation';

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

export async function getBoardPostsPage(signal: AbortSignal, { board = 'all', sort = 'latest', keyword = '', target = 'all' }: BoardQueryFilters = {}, offset = 0): Promise<BoardPostsPage> {
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('유효하지 않은 게시글 페이지입니다.');
  const client = getPublicSupabase();
  const searchKeyword = keyword.trim();
  let request = searchKeyword
    ? client.rpc('search_board_posts', { p_board: board, p_target: target, p_keyword: searchKeyword }, { count: 'exact' }).select(postSelect)
    : client.from('posts').select(postSelect, { count: 'exact' });
  if (!searchKeyword && board !== 'all') request = request.eq('board', board);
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

function validatePostForm(form: PostFormData) {
  const errors = getPostFormErrors(form.title, form.content);
  if (errors.title || errors.content) throw new Error(errors.title ?? errors.content);
  if (!Object.hasOwn(BOARD_LABELS, form.board)) throw new Error('게시판을 선택해주세요.');
}

async function postMember(viewerId: string) {
  const client = getSupabase();
  const { data, error } = await client.auth.getSession();
  if (error || !data.session || data.session.user.id !== viewerId) throw new Error('로그인이 만료되었습니다. 다시 로그인해주세요.');
  return { client, authorization: `Bearer ${data.session.access_token}` };
}

function postWriteError(code: string) {
  if (['42501', 'PGRST301', 'PGRST302'].includes(code)) return new Error('권한이 없거나 로그인이 만료되었습니다. 다시 로그인해주세요.');
  return new Error('게시글 요청을 처리하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.');
}

export async function getPostForEdit(postId: string, signal: AbortSignal): Promise<Post | null> {
  if (!isPostId(postId)) return null;
  const { data, error } = await getPublicSupabase().from('posts').select(postSelect).eq('id', postId).abortSignal(signal).maybeSingle<PostRow>();
  if (error) throw new Error('게시글을 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
  return data ? mapPost(data) : null;
}

export async function createPost(form: PostFormData, viewerId: string): Promise<string> {
  validatePostForm(form);
  const { client, authorization } = await postMember(viewerId);
  const { data, error } = await client.from('posts').insert({ title: form.title.trim(), content: form.content.trim(), board: form.board })
    .select('id').setHeader('Authorization', authorization).retry(false).single<{ id: string }>();
  if (error) throw postWriteError(error.code);
  if (!data || !isPostId(data.id)) throw new Error('게시글 저장 결과를 확인하지 못했습니다.');
  return data.id;
}

export async function updatePost(postId: string, form: PostFormData, viewerId: string): Promise<string> {
  if (!isPostId(postId)) throw new Error('유효하지 않은 게시글입니다.');
  validatePostForm(form);
  const { client, authorization } = await postMember(viewerId);
  const { data, error } = await client.from('posts').update({ title: form.title.trim(), content: form.content.trim(), board: form.board })
    .eq('id', postId).eq('author_id', viewerId).select('id').setHeader('Authorization', authorization).retry(false).maybeSingle<{ id: string }>();
  if (error) throw postWriteError(error.code);
  if (!data) throw new Error('게시글이 삭제되었거나 수정할 권한이 없습니다.');
  if (data.id !== postId) throw new Error('게시글 수정 결과를 확인하지 못했습니다.');
  return data.id;
}

export async function deletePost(postId: string, viewerId: string): Promise<void> {
  if (!isPostId(postId)) throw new Error('유효하지 않은 게시글입니다.');
  const { client, authorization } = await postMember(viewerId);
  const { data, error } = await client.from('posts').delete().eq('id', postId).eq('author_id', viewerId).select('id')
    .setHeader('Authorization', authorization).retry(false).maybeSingle<{ id: string }>();
  if (error) throw postWriteError(error.code);
  if (!data || data.id !== postId) throw new Error('게시글이 삭제되었거나 삭제할 권한이 없습니다.');
}
