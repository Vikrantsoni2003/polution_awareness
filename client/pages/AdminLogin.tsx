import Layout from "@/components/site/Layout";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { login } from "@/lib/auth";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const nav = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const ok = await login(username, password);
    setLoading(false);
    if (ok) {
      nav("/admin", { replace: true });
    } else {
      setError("Invalid password or server not configured");
    }
  };

  return (
    <Layout>
      <section className="container max-w-md py-16">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Admin Login</h1>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm font-medium">Username</label>
            <input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Password</label>
            <input autoComplete="current-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm" />
          </div>
          {error && <div className="text-sm text-red-600">{error}</div>}
          <button disabled={loading} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-60">{loading ? "Signing in..." : "Sign in"}</button>
        </form>
        
      </section>
    </Layout>
  );
}
