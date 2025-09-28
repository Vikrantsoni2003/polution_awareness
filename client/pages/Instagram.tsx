import Layout from "@/components/site/Layout";
import { useEffect, useMemo, useState } from "react";
import { useAdmin } from "@/lib/auth";
import { fetchInsta, removeInsta, saveInsta } from "@/lib/contentApi";
import type { InstaItem } from "@/types/content";

const USERNAME = "@awarenesspollution2025";
const PROFILE_URL = "https://www.instagram.com/awarenesspollution2025/?utm_source=ig_web_button_share_sheet&igsh=MWl3Nm44ZzF2aHhvZQ==";

export default function Instagram() {
  const { isAdmin } = useAdmin();
  const [items, setItems] = useState<InstaItem[]>([]);
  const [showEditor, setShowEditor] = useState(false);
  const [bulk, setBulk] = useState("");
  const [type, setType] = useState<InstaItem["type"]>("single");
  const [caption, setCaption] = useState("");
  const [permalink, setPermalink] = useState("");
  const [media, setMedia] = useState<string[]>([]);
  const [filter, setFilter] = useState("");

  useEffect(() => {
    fetchInsta().then(setItems).catch(() => setItems([]));
  }, []);

  const visible = useMemo(() => {
    if (!filter) return items;
    const q = filter.toLowerCase();
    return items.filter((i) => (i.caption + i.permalink).toLowerCase().includes(q));
  }, [items, filter]);

  const handleBulkImport = () => {
    const lines = bulk.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const now = Date.now();
    const newItems: InstaItem[] = lines.map((line, idx) => {
      const [mediaUrl, cap = "", link = ""] = line.split("|").map((p) => p.trim());
      return { id: `${now}-${idx}-${Math.random().toString(36).slice(2)}`, type: "single", media: [mediaUrl], caption: cap, permalink: link, timestamp: new Date().toISOString() };
    }).filter((it) => it.media[0]);
    if (newItems.length === 0) return;
    Promise.all(newItems.map((it) => saveInsta(it))).then(() => fetchInsta().then(setItems));
    setBulk("");
    setShowEditor(false);
  };

  const onFiles = (files: FileList | null, accept: "image" | "video") => {
    if (!files || files.length === 0) return;
    const proms = Array.from(files).map(
      (f) =>
        new Promise<string>((res) => {
          const reader = new FileReader();
          reader.onload = () => res(String(reader.result || ""));
          reader[accept === "image" ? "readAsDataURL" : "readAsDataURL"](f);
        }),
    );
    Promise.all(proms).then((urls) => setMedia((m) => [...m, ...urls]));
  };

  const handleAddPost = async () => {
    if (media.length === 0) return;
    if (!isAdmin) return; // Only admins can add posts
    
    const id = (crypto as any)?.randomUUID ? (crypto as any).randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const item: InstaItem = { id, type, media, caption, permalink, timestamp: new Date().toISOString() };
    const updated = await saveInsta(item);
    if (updated) setItems(updated);
    setType("single");
    setCaption("");
    setPermalink("");
    setMedia([]);
    setShowEditor(false);
  };

  const handleEdit = async (id: string, patch: Partial<InstaItem>) => {
    if (!isAdmin) return; // Only admins can edit posts
    const current = items.find((i) => i.id === id);
    if (!current) return;
    const updated = { ...current, ...patch } as InstaItem;
    const res = await saveInsta(updated);
    if (res) setItems(res);
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return; // Only admins can delete posts
    const res = await removeInsta(id);
    if (res) setItems(res);
  };

  const renderMedia = (it: InstaItem) => {
    if (it.type === "video") {
      return <video controls className="mb-2 w-full rounded-lg" src={it.media[0]} />;
    }
    if (it.type === "carousel") {
      return <Carousel urls={it.media} />;
    }
    return <img src={it.media[0]} alt={it.caption || "post"} className="mb-2 w-full rounded-lg object-cover" />;
  };

  return (
    <Layout>
      <section className="container py-10">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <img src="https://images.unsplash.com/photo-1502685104226-ee32379fefbe" alt="profile" className="h-16 w-16 rounded-full object-cover" />
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{USERNAME}</h1>
              <p className="text-muted-foreground">Spreading awareness for a pollution-free future 🌍🌱</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={PROFILE_URL} target="_blank" rel="noreferrer" className="rounded-md border px-4 py-2 text-sm">Open Instagram</a>
            {isAdmin && (
              <button onClick={() => setShowEditor((s) => !s)} className="rounded-md bg-primary px-4 py-2 text-primary-foreground text-sm">
                {showEditor ? "Close Editor" : "Update Posts"}
              </button>
            )}
          </div>
        </div>

        {showEditor && isAdmin && (
          <div className="mb-8 rounded-lg border p-4">
            <h2 className="mb-3 font-semibold">Add or Update Posts</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Post Type</label>
                <select value={type} onChange={(e) => setType(e.target.value as any)} className="w-full rounded-md border px-3 py-2 text-sm">
                  <option value="single">Single Image</option>
                  <option value="carousel">Carousel (multiple images)</option>
                  <option value="video">Video</option>
                </select>

                {type !== "video" && (
                  <>
                    <label className="text-sm font-medium">Upload {type === "single" ? "Image" : "Images"}</label>
                    <input type="file" accept="image/*" multiple={type === "carousel"} onChange={(e) => onFiles(e.target.files, "image")} className="w-full rounded-md border px-3 py-2 text-sm" />
                    <div className="text-xs text-muted-foreground">or paste image URL(s)</div>
                    <textarea value={media.join("\n")} onChange={(e) => setMedia(e.target.value.split(/\r?\n/).filter(Boolean))} rows={type === "carousel" ? 4 : 2} className="w-full rounded-md border px-3 py-2 text-sm" placeholder={type === "carousel" ? "https://...jpg\nhttps://...jpg" : "https://...jpg"} />
                  </>
                )}

                {type === "video" && (
                  <>
                    <label className="text-sm font-medium">Upload Video</label>
                    <input type="file" accept="video/*" onChange={(e) => onFiles(e.target.files, "video")} className="w-full rounded-md border px-3 py-2 text-sm" />
                    <div className="text-xs text-muted-foreground">or paste video URL</div>
                    <input value={media[0] ?? ""} onChange={(e) => setMedia([e.target.value])} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="https://...mp4" />
                  </>
                )}

                {media.length > 0 && (
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {media.map((m, i) => (
                      <div key={i} className="relative">
                        {type === "video" ? (
                          <video className="h-24 w-full rounded object-cover" src={m} />
                        ) : (
                          <img className="h-24 w-full rounded object-cover" src={m} />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <label className="text-sm font-medium">Caption</label>
                <input value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" />
                <label className="text-sm font-medium">Instagram Post URL (optional)</label>
                <input value={permalink} onChange={(e) => setPermalink(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" />
                <button onClick={handleAddPost} className="mt-1 rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">Add Post</button>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Bulk Import (one per line: mediaUrl | caption | permalink)</label>
                <textarea value={bulk} onChange={(e) => setBulk(e.target.value)} rows={7} className="w-full rounded-md border px-3 py-2 text-sm" placeholder="https://...jpg | Caption here | https://instagram.com/p/...\nhttps://...mp4 | Video caption | https://instagram.com/p/..." />
                <button onClick={handleBulkImport} className="rounded-md border px-3 py-2 text-sm">Import</button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-4 flex items-center gap-2">
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by caption or link..." className="w-full rounded-md border px-3 py-2 text-sm" />
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border p-6 text-sm text-muted-foreground">
            No posts yet. Click "Update Posts" to add your Instagram images, carousels, or videos.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 md:columns-3 gap-4 [column-fill:_balance]">
            <div className="space-y-4">
              {visible.map((it) => (
                <div key={it.id} className="group relative">
                  <a href={it.permalink || undefined} target={it.permalink ? "_blank" : undefined} rel={it.permalink ? "noreferrer" : undefined} className="block">
                    {renderMedia(it)}
                  </a>
                  <div className="mb-2 text-sm text-muted-foreground">{it.caption}</div>
                  {isAdmin && (
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => handleEdit(it.id, { caption: prompt("Edit caption", it.caption) ?? it.caption })} className="rounded-md border px-2 py-1 text-xs">Edit Caption</button>
                      <button onClick={() => handleEdit(it.id, { permalink: prompt("Edit Instagram URL", it.permalink) ?? it.permalink })} className="rounded-md border px-2 py-1 text-xs">Edit Link</button>
                      <button onClick={() => handleDelete(it.id)} className="rounded-md border px-2 py-1 text-xs text-red-600">Delete</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </Layout>
  );
}

function Carousel({ urls }: { urls: string[] }) {
  const [i, setI] = useState(0);
  const clamp = (n: number) => (n + urls.length) % urls.length;
  if (urls.length === 0) return null;
  return (
    <div className="mb-2 relative">
      <img src={urls[i]} className="w-full rounded-lg object-cover" />
      {urls.length > 1 && (
        <div className="absolute inset-0 flex items-center justify-between px-2">
          <button onClick={() => setI((v) => clamp(v - 1))} className="rounded-full bg-black/40 px-2 py-1 text-white">‹</button>
          <button onClick={() => setI((v) => clamp(v + 1))} className="rounded-full bg-black/40 px-2 py-1 text-white">›</button>
        </div>
      )}
      {urls.length > 1 && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
          {urls.map((_, idx) => (
            <span key={idx} className={`h-1.5 w-1.5 rounded-full ${idx === i ? "bg-white" : "bg-white/40"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
