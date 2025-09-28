export type InstaLocalItem = {
  id: string;
  type: "single" | "carousel" | "video";
  media: string[];
  caption: string;
  permalink: string;
  timestamp: string; // ISO
};

const KEY = "instagram_posts_v1";

export function loadPosts(): InstaLocalItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter(Boolean)
      .map((it: any) =>
        it && Array.isArray(it.media)
          ? (it as InstaLocalItem)
          : ({ id: it.id, type: "single", media: [it.mediaUrl], caption: it.caption ?? "", permalink: it.permalink ?? "", timestamp: it.timestamp ?? new Date().toISOString() } as InstaLocalItem),
      );
  } catch {
    return [];
  }
}

export function savePosts(items: InstaLocalItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function upsertPost(item: InstaLocalItem) {
  const items = loadPosts();
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx >= 0) items[idx] = item; else items.unshift(item);
  savePosts(items);
  return items;
}

export function deletePost(id: string) {
  const items = loadPosts().filter((i) => i.id !== id);
  savePosts(items);
  return items;
}

export function importBulk(text: string) {
  // Each line: mediaUrl | caption | permalink
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  const now = Date.now();
  const newItems: InstaLocalItem[] = lines
    .map((line, idx) => {
      const parts = line.split("|").map((p) => p.trim());
      const [mediaUrl, caption = "", permalink = ""] = parts;
      if (!mediaUrl) return null;
      return {
        id: `${now}-${idx}-${Math.random().toString(36).slice(2)}`,
        type: "single",
        media: [mediaUrl],
        caption,
        permalink,
        timestamp: new Date().toISOString(),
      } as InstaLocalItem;
    })
    .filter(Boolean) as InstaLocalItem[];

  if (newItems.length === 0) return loadPosts();
  const merged = [...newItems, ...loadPosts()];
  savePosts(merged);
  return merged;
}
