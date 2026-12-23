export function createPostViewStore() {
  const empty: ReadonlyMap<string, number> = new Map();
  let snapshot = empty;
  const listeners = new Set<() => void>();

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => empty,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    record: (postId: string, count: number) => {
      if ((snapshot.get(postId) ?? -1) >= count) return;
      const next = new Map(snapshot);
      next.delete(postId);
      next.set(postId, count);
      // This cache only bridges detail/list screens, not long-term storage.
      if (next.size > 256) next.delete(next.keys().next().value!);
      snapshot = next;
      listeners.forEach((listener) => listener());
    },
  };
}
