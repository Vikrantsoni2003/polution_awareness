import crypto from "crypto";
import type { Request, Response, NextFunction } from "express";

const SESSION_COOKIE = "admin_session";

function base64url(input: Buffer | string) {
  return Buffer.from(input).toString("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function getSecret() {
  if (process.env.ADMIN_SESSION_SECRET) return process.env.ADMIN_SESSION_SECRET;
  // ephemeral dev secret
  if (!globalThis.__ADMIN_DEV_SECRET) {
    // @ts-ignore
    globalThis.__ADMIN_DEV_SECRET = crypto.randomBytes(32).toString("hex");
  }
  // @ts-ignore
  return globalThis.__ADMIN_DEV_SECRET as string;
}

export function signToken(payload: Record<string, any>, expSec: number) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + expSec };
  const h = base64url(JSON.stringify(header));
  const b = base64url(JSON.stringify(body));
  const data = `${h}.${b}`;
  const sig = crypto.createHmac("sha256", getSecret()).update(data).digest("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${data}.${sig}`;
}

export function verifyToken(token: string): null | Record<string, any> {
  try {
    const [h, b, s] = token.split(".");
    if (!h || !b || !s) return null;
    const data = `${h}.${b}`;
    const sig = crypto.createHmac("sha256", getSecret()).update(data).digest("base64").replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
    if (!crypto.timingSafeEqual(Buffer.from(s), Buffer.from(sig))) return null;
    const body = JSON.parse(Buffer.from(b, "base64").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (typeof body.exp === "number" && body.exp < now) return null;
    return body;
  } catch {
    return null;
  }
}

export function getSession(req: Request) {
  const raw = req.headers.cookie || "";
  const match = raw.split(/;\s*/).map((c) => c.trim()).find((c) => c.startsWith(`${SESSION_COOKIE}=`));
  const token = match ? decodeURIComponent(match.split("=")[1] || "") : "";
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  if (payload.role !== "admin") return null;
  return payload;
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const sess = getSession(req);
  if (!sess) return res.status(401).json({ error: "Unauthorized" });
  // @ts-ignore
  req.admin = sess;
  next();
}

export function setSessionCookie(res: Response, payload: Record<string, any>) {
  const token = signToken(payload, 60 * 60 * 8); // 8 hours
  const secure = process.env.NODE_ENV === "production";
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`,
  );
}

export function clearSessionCookie(res: Response) {
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax`);
}
