import { useEffect, useState } from "react";

export async function getMe(): Promise<{ authenticated: boolean }> {
  const r = await fetch("/api/admin/me", { credentials: "include" });
  if (!r.ok) return { authenticated: false };
  return r.json();
}

export async function login(username: string, password: string): Promise<boolean> {
  const r = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ username, password }) });
  return r.ok;
}

export async function logout(): Promise<void> {
  await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
}

export function useAdmin() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    let active = true;
    getMe().then((m) => { if (active) { setIsAdmin(!!m.authenticated); setLoading(false); } });
    const onFocus = () => { getMe().then((m) => { if (active) setIsAdmin(!!m.authenticated); }); };
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.removeEventListener("focus", onFocus); };
  }, []);
  return { loading, isAdmin, refresh: async () => { const m = await getMe(); setIsAdmin(!!m.authenticated); } };
}
