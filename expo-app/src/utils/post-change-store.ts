export function createPostChangeStore() {
  const empty = { revision: 0, versions: new Map<string, number>() as ReadonlyMap<string, number>, deleted: new Set<string>() as ReadonlySet<string> };
  let snapshot = empty;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => empty,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    record: (postId: string, kind: 'created' | 'updated' | 'deleted') => {
      const revision = snapshot.revision + 1;
      const deleted = new Set(snapshot.deleted);
      if (kind === 'deleted') deleted.add(postId); else deleted.delete(postId);
      snapshot = { revision, versions: new Map(snapshot.versions).set(postId, revision), deleted };
      listeners.forEach((listener) => listener());
    },
  };
}
