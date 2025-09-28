import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleAqi } from "./routes/aqi";
import { handleInstagram } from "./routes/instagram";
import { deleteBlogItem, deleteInstaItem, getBlogs, getInsta, getMe, postLogin, postLogout, requireAdminMiddleware, upsertBlogItem, upsertInstaItem } from "./routes/admin";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);
  app.get("/api/aqi", handleAqi);
  app.get("/api/instagram", handleInstagram);

  // Admin auth routes
  app.post("/api/admin/login", postLogin);
  app.get("/api/admin/me", getMe);
  app.post("/api/admin/logout", postLogout);

  // Content routes
  app.get("/api/content/blogs", getBlogs);
  app.get("/api/content/instagram", getInsta);
  app.post("/api/content/blogs", requireAdminMiddleware, upsertBlogItem);
  app.delete("/api/content/blogs/:id", requireAdminMiddleware, deleteBlogItem);
  app.post("/api/content/instagram", requireAdminMiddleware, upsertInstaItem);
  app.delete("/api/content/instagram/:id", requireAdminMiddleware, deleteInstaItem);

  return app;
}
