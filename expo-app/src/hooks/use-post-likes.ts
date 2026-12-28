import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import { useAuthSession } from '@/hooks/use-auth-session';
import { getPostLikeStates } from '@/services/board';
import { createPostLikeStore } from '@/utils/post-like-store';
import type { PostLikeState } from '@/utils/board-data';

export const postLikeStore = createPostLikeStore();
const emptyStates: ReadonlyMap<string, PostLikeState> = new Map();

export function usePostLikes(postIds: string[]) {
  const { session, isLoading: isAuthLoading, isRecovering } = useAuthSession();
  const viewerId = session?.user.id ?? null;
  const snapshot = useSyncExternalStore(postLikeStore.subscribe, postLikeStore.getSnapshot, postLikeStore.getServerSnapshot);
  const [attempt, setAttempt] = useState(0);
  const idsKey = postIds.join(',');
  const epoch = snapshot.epoch;
  const request = useMemo(() => ({ viewerId, idsKey, attempt, epoch }), [viewerId, idsKey, attempt, epoch]);
  const [result, setResult] = useState<{ request: typeof request; error: string | null } | null>(null);
  const isAuthPending = isAuthLoading || isRecovering;

  useEffect(() => {
    if (isAuthPending || !idsKey || snapshot.viewerId !== viewerId) return;
    const controller = new AbortController();
    const ticket = postLikeStore.beginRead();
    void getPostLikeStates(idsKey.split(','), controller.signal, viewerId !== null).then((states) => {
      if (viewerId && idsKey.split(',').some((id) => !states.has(id))) throw new Error('공감 상태를 확인하지 못했습니다. 다시 확인해주세요.');
      if (controller.signal.aborted || !postLikeStore.applyRead(ticket, states.values())) return;
      setResult({ request, error: null });
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setResult({ request, error: cause instanceof Error ? cause.message : '공감 정보를 불러오지 못했습니다.' });
    });
    return () => controller.abort();
  }, [request, isAuthPending, idsKey, viewerId, snapshot.viewerId]);

  const current = result?.request === request ? result : null;
  return {
    viewerId, isAuthPending, states: snapshot.viewerId === viewerId ? snapshot.states : emptyStates,
    isLoading: Boolean(idsKey) && (isAuthPending || current === null), error: current?.error ?? null,
    pending: snapshot.pending, retry: () => setAttempt((value) => value + 1),
    source: request,
  };
}
