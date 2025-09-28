export type ReactionCounts = { like: number; love: number; angry: number; sad: number };
export type Comment = { id: string; name: string; text: string; time: string };

const REACTIONS_KEY = (id: string) => `blog_reactions_v1_${id}`;
const COMMENTS_KEY = (id: string) => `blog_comments_v1_${id}`;

export function getReactions(id: string): ReactionCounts {
  try {
    const raw = localStorage.getItem(REACTIONS_KEY(id));
    if (!raw) return { like: 0, love: 0, angry: 0, sad: 0 };
    const data = JSON.parse(raw);
    return { like: 0, love: 0, angry: 0, sad: 0, ...data } as ReactionCounts;
  } catch {
    return { like: 0, love: 0, angry: 0, sad: 0 };
  }
}

export function setReactions(id: string, counts: ReactionCounts) {
  localStorage.setItem(REACTIONS_KEY(id), JSON.stringify(counts));
}

export function addReaction(id: string, key: keyof ReactionCounts) {
  const c = getReactions(id);
  c[key] += 1;
  setReactions(id, c);
  return c;
}

export function getComments(id: string): Comment[] {
  try {
    const raw = localStorage.getItem(COMMENTS_KEY(id));
    if (!raw) return [];
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export function addComment(id: string, name: string, text: string) {
  const list = getComments(id);
  const item: Comment = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, name, text, time: new Date().toISOString() };
  const next = [item, ...list];
  localStorage.setItem(COMMENTS_KEY(id), JSON.stringify(next));
  return next;
}
