import { useEffect, useMemo, useState } from 'react';

import { getPostDetail } from '@/services/board';
import type { Post } from '@/types/board';

type Result = { request: { postId: string | null; attempt: number }; post: Post | null; error: string | null };

export function usePostDetail(postId: string | null) {
  const [attempt, setAttempt] = useState(0);
  const request = useMemo(() => ({ postId, attempt }), [postId, attempt]);
  const [result, setResult] = useState<Result | null>(null);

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
  return {
    post: current?.post ?? null, error: current?.error ?? null,
    isLoading: postId !== null && current === null, retry: () => setAttempt((value) => value + 1),
  };
}
