import fs from "fs";
import path from "path";

export type BlogItem = {
  id: string;
  title: string;
  excerpt: string;
  cover: string;
  author: string;
  date: string;
  content: string;
};

export type InstaItem = {
  id: string;
  type: "single" | "carousel" | "video";
  media: string[];
  caption: string;
  permalink: string;
  timestamp: string;
};

type ContentShape = {
  blogs: BlogItem[];
  instagram: InstaItem[];
};

const DEFAULT_DATA: ContentShape = { blogs: [], instagram: [] };

// FS fallback store for local dev or environments without Netlify Blobs
class FsStore {
  base: string;
  file: string;
  constructor() {
    this.base = path.join(process.cwd(), ".data");
    if (!fs.existsSync(this.base)) fs.mkdirSync(this.base, { recursive: true });
    this.file = path.join(this.base, "content.json");
    if (!fs.existsSync(this.file)) fs.writeFileSync(this.file, JSON.stringify(DEFAULT_DATA, null, 2));
  }
  read(): ContentShape {
    try {
      const raw = fs.readFileSync(this.file, "utf8");
      const json = JSON.parse(raw);
      return { blogs: Array.isArray(json.blogs) ? json.blogs : [], instagram: Array.isArray(json.instagram) ? json.instagram : [] };
    } catch {
      return { ...DEFAULT_DATA };
    }
  }
  write(data: ContentShape) {
    fs.writeFileSync(this.file, JSON.stringify(data, null, 2));
  }
}

// Netlify Blobs store
class BlobsStore {
  private store: any | null = null;
  private initialized = false;
  async init() {
    if (this.initialized) return;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const mod = await import("@netlify/blobs");
      // @ts-expect-error runtime provided module types
      this.store = mod.getStore({ name: "content", consistency: "strong" });
      this.initialized = true;
    } catch {
      this.store = null;
      this.initialized = true;
    }
  }
  async read(): Promise<ContentShape> {
    await this.init();
    if (!this.store) return DEFAULT_DATA;
    try {
      const raw = await this.store.get("content.json");
      if (!raw) return DEFAULT_DATA;
      const json = JSON.parse(String(raw));
      return { blogs: Array.isArray(json.blogs) ? json.blogs : [], instagram: Array.isArray(json.instagram) ? json.instagram : [] };
    } catch {
      return DEFAULT_DATA;
    }
  }
  async write(data: ContentShape): Promise<void> {
    await this.init();
    if (!this.store) return;
    await this.store.set("content.json", JSON.stringify(data));
  }
}

const fsStore = new FsStore();
const blobsStore = new BlobsStore();

export async function getContent(): Promise<ContentShape> {
  if (process.env.NETLIFY) {
    const data = await blobsStore.read();
    if (data) return data;
  }
  return fsStore.read();
}

export async function setContent(data: ContentShape): Promise<void> {
  if (process.env.NETLIFY) {
    await blobsStore.write(data);
    return;
  }
  fsStore.write(data);
}

export async function listBlogs(): Promise<BlogItem[]> {
  const { blogs } = await getContent();
  return blogs.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export async function upsertBlog(item: BlogItem): Promise<BlogItem[]> {
  const data = await getContent();
  const idx = data.blogs.findIndex((b) => b.id === item.id);
  if (idx >= 0) data.blogs[idx] = item; else data.blogs.unshift(item);
  await setContent(data);
  return data.blogs;
}

export async function deleteBlog(id: string): Promise<BlogItem[]> {
  const data = await getContent();
  data.blogs = data.blogs.filter((b) => b.id !== id);
  await setContent(data);
  return data.blogs;
}

export async function listInsta(): Promise<InstaItem[]> {
  const { instagram } = await getContent();
  return instagram.sort((a, b) => +new Date(b.timestamp) - +new Date(a.timestamp));
}

export async function upsertInsta(item: InstaItem): Promise<InstaItem[]> {
  const data = await getContent();
  const idx = data.instagram.findIndex((p) => p.id === item.id);
  if (idx >= 0) data.instagram[idx] = item; else data.instagram.unshift(item);
  await setContent(data);
  return data.instagram;
}

export async function deleteInsta(id: string): Promise<InstaItem[]> {
  const data = await getContent();
  data.instagram = data.instagram.filter((p) => p.id !== id);
  await setContent(data);
  return data.instagram;
}
