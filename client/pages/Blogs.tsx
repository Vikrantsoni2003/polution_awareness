import Layout from "@/components/site/Layout";
import { blogs } from "@/data/blogs";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/lib/auth";
import { fetchBlogs, saveBlog } from "@/lib/contentApi";
import type { BlogItem } from "@/types/content";

export default function Blogs() {
  const { isAdmin } = useAdmin();
  const [serverBlogs, setServerBlogs] = useState<BlogItem[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string>("");

  useEffect(() => {
    fetchBlogs().then(setServerBlogs).catch(() => setServerBlogs([]));
  }, []);

  useEffect(() => {
    if (!coverFile) return;
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(String(reader.result || ""));
    reader.readAsDataURL(coverFile);
  }, [coverFile]);

  const combined = useMemo(() => {
    const seed = blogs.map((b) => ({
      id: b.id,
      title: b.title,
      excerpt: b.excerpt,
      cover: b.cover,
      author: b.author,
      date: b.date,
      content: b.content || "",
    }));
    const all = [...serverBlogs, ...seed].sort((a, b) => +new Date(b.date) - +new Date(a.date));
    return all;
  }, [serverBlogs]);

  const handleAdd = async () => {
    const cover = coverPreview || coverUrl;
    if (!title || !excerpt || !content || !cover) return;
    if (!isAdmin) return; // Only admins can add blogs
    
    const id = (crypto as any)?.randomUUID ? (crypto as any).randomUUID() : `b-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const item: BlogItem = { id, title, excerpt, cover, author: "Admin", date: new Date().toISOString(), content };
    const updated = await saveBlog(item);
    if (updated) setServerBlogs(updated);
    
    setTitle("");
    setExcerpt("");
    setContent("");
    setCoverUrl("");
    setCoverFile(null);
    setCoverPreview("");
    setShowEditor(false);
  };

  return (
    <Layout>
      <section className="container py-10">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Blogs</h1>
            <p className="text-muted-foreground">Insights and actions to fight pollution</p>
          </div>
          <div className="flex gap-2">
            {isAdmin && (
              <button onClick={() => setShowEditor((s) => !s)} className="rounded-md bg-primary px-4 py-2 text-primary-foreground text-sm">
                {showEditor ? "Close" : "Update Blogs"}
              </button>
            )}
          </div>
        </div>

        {showEditor && isAdmin && (
          <div className="mb-8 rounded-lg border p-4">
            <h2 className="mb-3 font-semibold">Add New Blog</h2>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="Blog title" />
                <label className="text-sm font-medium">Caption (Excerpt)</label>
                <input value={excerpt} onChange={(e) => setExcerpt(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="Short summary" />
                <label className="text-sm font-medium">Content</label>
                <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={6} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="Full blog content" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Cover Image</label>
                <input type="file" accept="image/*" onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)} className="w-full rounded-md border px-3 py-2 text-sm" />
                <div className="text-xs text-muted-foreground">or paste image URL</div>
                <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="https://..." />
                { (coverPreview || coverUrl) && <img src={coverPreview || coverUrl} alt="preview" className="mt-2 h-40 w-full rounded-md object-cover" /> }
                <button onClick={handleAdd} className="mt-3 rounded-md border px-3 py-2 text-sm">Add Blog</button>
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {combined.map((post) => (
            <Link key={post.id} to={`/blogs/${post.id}`} className="group overflow-hidden rounded-xl border bg-card">
              <div className="aspect-[16/9] overflow-hidden">
                <img src={post.cover} alt={post.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
              </div>
              <div className="p-4">
                <h3 className="font-semibold group-hover:text-primary">{post.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
}
