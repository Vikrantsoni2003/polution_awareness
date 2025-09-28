import type { BlogItem, InstaItem } from "@/types/content";

export async function fetchBlogs(): Promise<BlogItem[]> {
  try {
    const r = await fetch("/api/content/blogs", { credentials: "include" });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j.items) ? j.items : [];
  } catch { return []; }
}

export async function saveBlog(item: BlogItem): Promise<BlogItem[] | null> {
  try {
    const r = await fetch("/api/content/blogs", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(item) });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.items) ? j.items : [];
  } catch { return null; }
}

export async function removeBlog(id: string): Promise<BlogItem[] | null> {
  try {
    const r = await fetch(`/api/content/blogs/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "include" });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.items) ? j.items : [];
  } catch { return null; }
}

export async function fetchInsta(): Promise<InstaItem[]> {
  try {
    const r = await fetch("/api/content/instagram", { credentials: "include" });
    if (!r.ok) return [];
    const j = await r.json();
    return Array.isArray(j.items) ? j.items : [];
  } catch { return []; }
}

export async function saveInsta(item: InstaItem): Promise<InstaItem[] | null> {
  try {
    const r = await fetch("/api/content/instagram", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify(item) });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.items) ? j.items : [];
  } catch { return null; }
}

export async function removeInsta(id: string): Promise<InstaItem[] | null> {
  try {
    const r = await fetch(`/api/content/instagram/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "include" });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.items) ? j.items : [];
  } catch { return null; }
}
