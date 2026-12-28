import type { Comment } from '../types/board';

export function flattenCommentThreads(comments: Comment[]) {
  const byId = new Map(comments.map((comment) => [comment.id, comment]));
  const children = new Map<string | null, Comment[]>();
  const ordered = [...comments].sort((first, second) => Date.parse(first.createdAt) - Date.parse(second.createdAt) || first.id.localeCompare(second.id));
  for (const comment of ordered) {
    const parent = comment.parentId && byId.has(comment.parentId) ? comment.parentId : null;
    const siblings = children.get(parent) ?? [];
    siblings.push(comment);
    children.set(parent, siblings);
  }
  const result: { comment: Comment; depth: number; parentAuthor: string | null }[] = [];
  const visited = new Set<string>();
  const walk = (roots: Comment[]) => {
    const stack = roots.map((comment) => ({ comment, depth: 0 })).reverse();
    while (stack.length) {
      const item = stack.pop()!;
      if (visited.has(item.comment.id)) continue;
      visited.add(item.comment.id);
      result.push({ ...item, parentAuthor: byId.get(item.comment.parentId ?? '')?.author.nickname ?? null });
      for (const child of [...(children.get(item.comment.id) ?? [])].reverse()) stack.push({ comment: child, depth: item.depth + 1 });
    }
  };
  walk(children.get(null) ?? []);
  // Keep malformed legacy branches visible without recursive loops.
  walk(ordered.filter((comment) => !visited.has(comment.id)));
  return result;
}

export function removeCommentBranch(comments: Comment[], rootId: string): Comment[] {
  const children = new Map<string, string[]>();
  for (const comment of comments) {
    if (!comment.parentId) continue;
    const siblings = children.get(comment.parentId) ?? [];
    siblings.push(comment.id);
    children.set(comment.parentId, siblings);
  }
  const removed = new Set<string>(), stack = [rootId];
  while (stack.length) {
    const id = stack.pop()!;
    if (removed.has(id)) continue;
    removed.add(id);
    stack.push(...(children.get(id) ?? []));
  }
  return comments.filter((comment) => !removed.has(comment.id));
}

export function getCommentContentError(content: string): string | undefined {
  if (!content.trim()) return '댓글 내용을 입력해주세요.';
  if (Array.from(content.trim()).length > 2000) return '댓글은 2,000자 이내로 입력해주세요.';
}
