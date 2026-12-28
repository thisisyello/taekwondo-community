export function createCommentCountStore() {
  const empty: ReadonlyMap<string, number> = new Map();
  let snapshot = empty, clock = 0;
  const versions = new Map<string, number>(), listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());
  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => empty,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    beginRead: () => ++clock,
    applyRead: (ticket: number, values: Iterable<[string, number]>) => {
      const next = new Map(snapshot);
      for (const [id, count] of values) {
        if ((versions.get(id) ?? -1) > ticket) continue;
        versions.set(id, ticket); next.set(id, count);
      }
      snapshot = next; emit();
    },
    recordMutation: (id: string, count: number) => {
      versions.set(id, ++clock);
      snapshot = new Map(snapshot).set(id, count); emit();
    },
  };
}
