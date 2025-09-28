import type { RequestHandler } from "express";
import { clearSessionCookie, getSession, requireAdmin, setSessionCookie } from "../utils/auth";
import { deleteBlog, deleteInsta, listBlogs, listInsta, upsertBlog, upsertInsta } from "../storage/contentStore";

function safeBody<T>(req: any): T {
  return (req && req.body) as T;
}

export const postLogin: RequestHandler = async (req, res) => {
  const { username, password } = safeBody<{ username?: string; password?: string }>(req);
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) return res.status(500).json({ error: "ADMIN_USERNAME/ADMIN_PASSWORD not set" });
  if (!username || typeof username !== "string" || !password || typeof password !== "string") {
    return res.status(400).json({ error: "Invalid credentials" });
  }
  const userOk = username.length === expectedUser.length && username.split("").every((c, i) => c === expectedUser[i]);
  const passOk = password.length === expectedPass.length && password.split("").every((c, i) => c === expectedPass[i]);
  if (!userOk || !passOk) return res.status(401).json({ error: "Unauthorized" });
  setSessionCookie(res, { role: "admin", username });
  res.json({ ok: true });
};

export const getMe: RequestHandler = async (req, res) => {
  const sess = getSession(req);
  res.json({ authenticated: Boolean(sess) });
};

export const postLogout: RequestHandler = async (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
};

// Content APIs
export const getBlogs: RequestHandler = async (_req, res) => {
  const items = await listBlogs();
  res.json({ items });
};

export const upsertBlogItem: RequestHandler = async (req, res) => {
  const body = safeBody<any>(req);
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Invalid body" });
  if (!body.id || !body.title || !body.excerpt || !body.cover || !body.content) return res.status(400).json({ error: "Missing fields" });
  const item = {
    id: String(body.id),
    title: String(body.title),
    excerpt: String(body.excerpt),
    cover: String(body.cover),
    author: String(body.author || "Admin"),
    date: String(body.date || new Date().toISOString()),
    content: String(body.content),
  };
  const items = await upsertBlog(item);
  res.json({ items });
};

export const deleteBlogItem: RequestHandler = async (req, res) => {
  const id = String(req.params.id || "");
  if (!id) return res.status(400).json({ error: "Missing id" });
  const items = await deleteBlog(id);
  res.json({ items });
};

export const getInsta: RequestHandler = async (_req, res) => {
  const items = await listInsta();
  res.json({ items });
};

export const upsertInstaItem: RequestHandler = async (req, res) => {
  const body = safeBody<any>(req);
  if (!body || typeof body !== "object") return res.status(400).json({ error: "Invalid body" });
  if (!body.id || !body.type || !Array.isArray(body.media)) return res.status(400).json({ error: "Missing fields" });
  const item = {
    id: String(body.id),
    type: body.type === "video" ? "video" : body.type === "carousel" ? "carousel" : "single",
    media: body.media.map((m: any) => String(m)).filter(Boolean),
    caption: String(body.caption || ""),
    permalink: String(body.permalink || ""),
    timestamp: String(body.timestamp || new Date().toISOString()),
  };
  const items = await upsertInsta(item);
  res.json({ items });
};

export const deleteInstaItem: RequestHandler = async (req, res) => {
  const id = String(req.params.id || "");
  if (!id) return res.status(400).json({ error: "Missing id" });
  const items = await deleteInsta(id);
  res.json({ items });
};

export const requireAdminMiddleware = requireAdmin;
