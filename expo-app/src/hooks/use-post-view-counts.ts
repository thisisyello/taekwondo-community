import { useSyncExternalStore } from 'react';

import { createPostViewStore } from '@/utils/post-view-store';

const store = createPostViewStore();

export const recordPostViewCount = store.record;

export function usePostViewCounts() {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
