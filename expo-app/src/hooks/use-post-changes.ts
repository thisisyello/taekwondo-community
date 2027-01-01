import { useSyncExternalStore } from 'react';

import { createPostChangeStore } from '@/utils/post-change-store';

export const postChangeStore = createPostChangeStore();

export function usePostChanges() {
  return useSyncExternalStore(postChangeStore.subscribe, postChangeStore.getSnapshot, postChangeStore.getServerSnapshot);
}
