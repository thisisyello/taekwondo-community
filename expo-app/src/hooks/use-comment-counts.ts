import { useSyncExternalStore } from 'react';

import { createCommentCountStore } from '@/utils/comment-count-store';

export const commentCountStore = createCommentCountStore();

export function useCommentCounts() {
  return useSyncExternalStore(commentCountStore.subscribe, commentCountStore.getSnapshot, commentCountStore.getServerSnapshot);
}
