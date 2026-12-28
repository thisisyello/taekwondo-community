import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { commentCountStore } from '@/hooks/use-comment-counts';
import { createComment, deleteComment, getPostComments, updateComment } from '@/services/comments';
import type { Comment } from '@/types/board';
import { removeCommentBranch } from '@/utils/comment-threads';

type Result = { source: { postId: string }; comments: Comment[] | null; error: string | null; refreshing: boolean };

export function usePostComments(postId: string) {
  const source = useMemo(() => ({ postId }), [postId]);
  const [result, setResult] = useState<Result | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const mounted = useRef(true), lock = useRef(false);
  const generation = useRef(0), rows = useRef<Comment[]>([]);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const load = useCallback(() => {
    controller.current?.abort();
    const pending = new AbortController();
    controller.current = pending;
    const version = ++generation.current, countRead = commentCountStore.beginRead();
    void getPostComments(source.postId, pending.signal).then((comments) => {
      if (!mounted.current || pending.signal.aborted || generation.current !== version) return;
      rows.current = comments;
      commentCountStore.applyRead(countRead, [[source.postId, comments.length]]);
      setResult({ source, comments, error: null, refreshing: false });
    }).catch((cause: unknown) => {
      if (!mounted.current || pending.signal.aborted || generation.current !== version) return;
      const error = cause instanceof Error ? cause.message : '댓글을 불러오지 못했습니다.';
      setResult((previous) => ({ source, comments: previous?.source === source ? previous.comments : null, error, refreshing: false }));
    });
  }, [source]);

  useEffect(() => {
    load();
    return () => { controller.current?.abort(); };
  }, [load]);

  const mutate = async <T,>(operation: () => Promise<T>, apply: (comments: Comment[], value: T) => Comment[]) => {
    if (lock.current) throw new Error('댓글 요청을 처리하고 있습니다. 잠시 후 다시 시도해주세요.');
    lock.current = true;
    setIsMutating(true);
    try {
      const value = await operation();
      controller.current?.abort();
      generation.current++;
      const next = apply(rows.current, value);
      rows.current = next;
      commentCountStore.recordMutation(source.postId, next.length);
      if (mounted.current) {
        setResult({ source, comments: next, error: null, refreshing: true });
        // A failed refresh must not turn a successful write into a failed submission.
        load();
      }
    } finally {
      lock.current = false;
      if (mounted.current) setIsMutating(false);
    }
  };

  const requireOwner = (commentId: string, viewerId: string) => {
    if (!rows.current.some((comment) => comment.id === commentId && comment.author.id === viewerId)) throw new Error('댓글을 수정하거나 삭제할 권한이 없습니다.');
  };
  const current = result?.source === source ? result : null;
  return {
    comments: current?.comments ?? null, error: current?.error ?? null,
    isLoading: current === null || (current.comments === null && !current.error), isRefreshing: current?.refreshing ?? false, isMutating,
    retry: () => { setResult((previous) => previous?.source === source ? { ...previous, error: null, refreshing: true } : previous); load(); },
    add: (content: string, parentId: string | null, viewerId: string) => mutate(
      () => createComment(source.postId, content, parentId, viewerId),
      (comments, value) => [...comments.filter((comment) => comment.id !== value.id), value],
    ),
    update: (commentId: string, content: string, viewerId: string) => {
      requireOwner(commentId, viewerId);
      return mutate(() => updateComment(source.postId, commentId, content, viewerId), (comments, value) => comments.map((comment) => comment.id === value.id ? value : comment));
    },
    remove: (commentId: string, viewerId: string) => {
      requireOwner(commentId, viewerId);
      return mutate(() => deleteComment(source.postId, commentId, viewerId), (comments) => removeCommentBranch(comments, commentId));
    },
  };
}
