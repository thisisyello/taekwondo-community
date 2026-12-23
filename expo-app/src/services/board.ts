import { getPublicSupabase } from '@/lib/supabase';
import type { BoardPostsPage, BoardQueryFilters } from '@/types/board';
import { mapPost, parsePostLikeState, type PostRow } from '@/utils/board-data';
import { getBoardPageInfo, POSTS_PER_PAGE } from '@/utils/post-list';

// Computed-field sorting needs the full posts row, just as in the existing web app.
const postSelect = '*,author:profiles!posts_author_id_fkey(id,nickname),comments(count)';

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

  const { data: likeData, error: likeError } = await client.rpc('get_post_like_states', { p_post_ids: data.map((row) => row.id) }).abortSignal(signal);
  if (likeError) throw new Error('공감 정보를 불러오지 못했습니다. 잠시 후 다시 시도해주세요.');
  if (!Array.isArray(likeData)) throw new Error('공감 응답을 확인하지 못했습니다.');
  const likes = new Map(likeData.map(parsePostLikeState).map((state) => [state.post_id, state]));
  return { ...pageInfo, posts: data.map((row) => mapPost(row, likes.get(row.id))) };
}
