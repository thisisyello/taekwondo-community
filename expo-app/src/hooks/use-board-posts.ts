import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { getBoardPostsPage } from '@/services/board';
import { usePostViewCounts } from '@/hooks/use-post-view-counts';
import { usePostLikes } from '@/hooks/use-post-likes';
import { commentCountStore, useCommentCounts } from '@/hooks/use-comment-counts';
import { usePostChanges } from '@/hooks/use-post-changes';
import type { BoardPostsPage, BoardQueryFilters } from '@/types/board';
import { mergeBoardPostsPages } from '@/utils/post-list';

type Request = Required<BoardQueryFilters> & { attempt: number; revision: number; enabled: boolean };
type PageSession = { request: Request; controller: AbortController; nextOffset: number; hasMore: boolean; inFlight: boolean };
type PageResult = { request: Request; data: BoardPostsPage | null; error: string | null; isLoadingMore: boolean; loadMoreError: string | null };

export function useBoardPosts({ board = 'all', sort = 'latest', keyword = '', target = 'all' }: BoardQueryFilters = {}, enabled = true) {
  const [attempt, setAttempt] = useState(0);
  const changes = usePostChanges();
  const revision = changes.revision;
  const searchKeyword = keyword.trim();
  const request = useMemo(() => ({ board, sort, keyword: searchKeyword, target, attempt, revision, enabled }), [board, sort, searchKeyword, target, attempt, revision, enabled]);
  const [result, setResult] = useState<PageResult | null>(null);
  const sessionRef = useRef<PageSession | null>(null);
  const viewCounts = usePostViewCounts();
  const commentCounts = useCommentCounts();

  const fetchPage = useCallback(async (session: PageSession, append: boolean) => {
    const countRead = commentCountStore.beginRead();
    try {
      const page = await getBoardPostsPage(session.controller.signal, session.request, session.nextOffset);
      if (session.controller.signal.aborted || sessionRef.current !== session) return;
      commentCountStore.applyRead(countRead, page.posts.map((post) => [post.id, post.commentCount]));
      session.nextOffset = page.nextOffset;
      session.hasMore = page.hasMore;
      setResult((previous) => {
        if (session.controller.signal.aborted || sessionRef.current !== session) return previous;
        if (append && (previous?.request !== session.request || !previous.data)) return previous;
        return {
          request: session.request, data: append && previous?.data ? mergeBoardPostsPages(previous.data, page) : page,
          error: null, isLoadingMore: false, loadMoreError: null,
        };
      });
    } catch (cause) {
      if (session.controller.signal.aborted || sessionRef.current !== session) return;
      const message = cause instanceof Error ? cause.message : '게시글을 불러오지 못했습니다.';
      setResult((previous) => {
        if (session.controller.signal.aborted || sessionRef.current !== session) return previous;
        return append && previous?.request === session.request ? { ...previous, isLoadingMore: false, loadMoreError: message }
          : { request: session.request, data: null, error: message, isLoadingMore: false, loadMoreError: null };
      });
    } finally {
      session.inFlight = false;
    }
  }, []);

  useEffect(() => {
    if (!request.enabled) return;
    const session: PageSession = { request, controller: new AbortController(), nextOffset: 0, hasMore: false, inFlight: true };
    sessionRef.current = session;
    void fetchPage(session, false);
    return () => {
      session.controller.abort();
      if (sessionRef.current === session) sessionRef.current = null;
    };
  }, [request, fetchPage]);

  const loadMore = useCallback(() => {
    const session = sessionRef.current;
    if (!request.enabled || !session || session.request !== request || session.inFlight || !session.hasMore) return;
    session.inFlight = true;
    setResult((previous) => previous?.request === request ? { ...previous, isLoadingMore: true, loadMoreError: null } : previous);
    void fetchPage(session, true);
  }, [request, fetchPage]);

  // Hide the previous filter's results immediately, before effect cleanup runs.
  const current = request.enabled && result?.request === request ? result : null;
  const likes = usePostLikes(current?.data?.posts.map((post) => post.id) ?? []);
  return {
    data: current?.data ? {
      ...current.data,
      posts: current.data.posts.filter((post) => !changes.deleted.has(post.id)).map((post) => {
        const like = likes.states.get(post.id);
        return { ...post, viewCount: Math.max(post.viewCount, viewCounts.get(post.id) ?? 0), commentCount: commentCounts.get(post.id) ?? post.commentCount, likeCount: like?.like_count ?? post.likeCount, isLiked: like?.is_liked ?? false };
      }),
    } : null,
    isLoading: request.enabled && current === null, error: current?.error ?? null,
    isLoadingMore: current?.isLoadingMore ?? false, loadMoreError: current?.loadMoreError ?? null,
    hasMore: current?.data?.hasMore ?? false, loadMore, retry: () => setAttempt((value) => value + 1),
  };
}
