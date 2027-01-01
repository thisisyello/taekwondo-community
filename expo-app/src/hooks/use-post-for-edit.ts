import { useEffect, useMemo, useState } from 'react';

import { getPostForEdit } from '@/services/board';
import type { Post } from '@/types/board';

export function usePostForEdit(postId: string | null, viewerId: string | null) {
  const source = useMemo(() => ({ postId, viewerId }), [postId, viewerId]);
  const [attempt, setAttempt] = useState(0);
  const request = useMemo(() => ({ source, attempt }), [source, attempt]);
  const [result, setResult] = useState<{ request: typeof request; post: Post | null; error: string | null } | null>(null);
  useEffect(() => {
    if (!source.postId || !source.viewerId) return;
    const controller = new AbortController();
    void getPostForEdit(source.postId, controller.signal).then((post) => {
      if (!controller.signal.aborted) setResult({ request, post, error: null });
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setResult({ request, post: null, error: cause instanceof Error ? cause.message : '게시글을 불러오지 못했습니다.' });
    });
    return () => controller.abort();
  }, [request, source]);
  const current = result?.request === request ? result : null;
  return { post: current?.post ?? null, error: current?.error ?? null, isLoading: Boolean(postId && viewerId) && current === null, retry: () => setAttempt((value) => value + 1) };
}
