import { useEffect, useMemo, useRef, useState } from 'react';

import { recordPostViewCount, usePostViewCounts } from '@/hooks/use-post-view-counts';
import { getPostDetail, incrementPostViewCount } from '@/services/board';
import type { Post } from '@/types/board';

type Result = { request: { postId: string | null; attempt: number }; post: Post | null; error: string | null };

export function usePostDetail(postId: string | null) {
  const [attempt, setAttempt] = useState(0);
  const request = useMemo(() => ({ postId, attempt }), [postId, attempt]);
  const [result, setResult] = useState<Result | null>(null);
  const viewedIds = useRef(new Set<string>());
  const viewCounts = usePostViewCounts();

  useEffect(() => {
    if (!request.postId) return;
    const controller = new AbortController();
    void getPostDetail(request.postId, controller.signal).then((post) => {
      if (!controller.signal.aborted) setResult({ request, post, error: null });
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setResult({ request, post: null, error: cause instanceof Error ? cause.message : '게시글을 불러오지 못했습니다.' });
    });
    return () => controller.abort();
  }, [request]);

  const current = result?.request === request ? result : null;
  const loadedPostId = current?.post?.id;

  useEffect(() => {
    if (!loadedPostId || viewedIds.current.has(loadedPostId)) return;
    viewedIds.current.add(loadedPostId);
    // Let a completed write update the list even if the detail screen has closed.
    void incrementPostViewCount(loadedPostId).then((count) => {
      if (count !== null) recordPostViewCount(loadedPostId, count);
    }).catch(() => {
      // Counting is best-effort; preserve the readable post and its stored count.
    });
  }, [loadedPostId]);

  return {
    post: current?.post ? { ...current.post, viewCount: Math.max(current.post.viewCount, viewCounts.get(current.post.id) ?? 0) } : null,
    error: current?.error ?? null,
    isLoading: postId !== null && current === null, retry: () => setAttempt((value) => value + 1),
  };
}
