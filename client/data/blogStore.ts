export type BlogLocal = {
  id: string;
  title: string;
  excerpt: string; // caption
  cover: string; // data URL or external URL
  author: string;
  date: string; // ISO
  content: string;
};

const KEY = "blogs_local_v1";

export function loadLocalBlogs(): BlogLocal[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(Boolean);
  } catch {
    return [];
  }
}

export function saveLocalBlogs(items: BlogLocal[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
}

export function addLocalBlog(item: Omit<BlogLocal, "id" | "date" | "author"> & { author?: string; date?: string }): BlogLocal[] {
  const newItem: BlogLocal = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    author: item.author ?? "You",
    date: item.date ?? new Date().toISOString(),
    title: item.title,
    excerpt: item.excerpt,
    cover: item.cover,
    content: item.content,
  };
  const items = [newItem, ...loadLocalBlogs()];
  saveLocalBlogs(items);
  return items;
}

export function getLocalBlogById(id: string): BlogLocal | undefined {
  return loadLocalBlogs().find((b) => b.id === id);
}
