import type { PostLikeState } from './board-data';

type Ticket = { epoch: number; version: number };
type Mutation = Ticket & { postId: string };

export function createPostLikeStore() {
  const empty = { viewerId: null as string | null, epoch: 0, states: new Map<string, PostLikeState>() as ReadonlyMap<string, PostLikeState>, pending: new Set<string>() as ReadonlySet<string> };
  let snapshot = empty;
  let clock = 0;
  const versions = new Map<string, number>();
  const mutations = new Map<string, Mutation>();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((listener) => listener());

  return {
    getSnapshot: () => snapshot,
    getServerSnapshot: () => empty,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    setViewer: (viewerId: string | null) => {
      if (snapshot.viewerId === viewerId) return;
      versions.clear();
      mutations.clear();
      snapshot = { viewerId, epoch: snapshot.epoch + 1, states: new Map(), pending: new Set() };
      emit();
    },
    beginRead: (): Ticket => ({ epoch: snapshot.epoch, version: ++clock }),
    applyRead: (ticket: Ticket, values: Iterable<PostLikeState>) => {
      if (ticket.epoch !== snapshot.epoch) return false;
      const states = new Map(snapshot.states);
      for (const value of values) {
        // A delayed read must not overwrite a completed or in-flight mutation.
        if (mutations.has(value.post_id) || (versions.get(value.post_id) ?? -1) > ticket.version) continue;
        versions.set(value.post_id, ticket.version);
        states.set(value.post_id, value);
      }
      snapshot = { ...snapshot, states };
      emit();
      return true;
    },
    beginMutation: (postId: string, viewerId: string): Mutation | null => {
      if (snapshot.viewerId !== viewerId || mutations.has(postId)) return null;
      const ticket = { postId, epoch: snapshot.epoch, version: ++clock };
      mutations.set(postId, ticket);
      snapshot = { ...snapshot, pending: new Set(mutations.keys()) };
      emit();
      return ticket;
    },
    finishMutation: (ticket: Mutation, value?: PostLikeState) => {
      if (ticket.epoch !== snapshot.epoch || mutations.get(ticket.postId) !== ticket) return false;
      mutations.delete(ticket.postId);
      const states = new Map(snapshot.states);
      if (value) {
        states.set(value.post_id, value);
        versions.set(value.post_id, ++clock);
      }
      snapshot = { ...snapshot, states, pending: new Set(mutations.keys()) };
      emit();
      return true;
    },
  };
}
