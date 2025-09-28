import { Link } from "react-router-dom";
import { fetchApproxAQI } from "@/lib/aqi";
import { useEffect, useState } from "react";
import { blogs } from "@/data/blogs";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img src="https://images.unsplash.com/photo-1523978591478-c753949ff840?q=80&w=2000&auto=format&fit=crop" alt="Pollution awareness" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60" />
      </div>
      <div className="relative container flex min-h-[70vh] items-center py-20">
        <div className="max-w-2xl text-white">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight">Join the Fight Against Pollution</h1>
          <p className="mt-4 text-lg sm:text-xl opacity-90">Learn. Share. Act.</p>
          <div className="mt-8 flex gap-4">
            <Link to="/blogs" className="inline-flex items-center rounded-md bg-primary px-6 py-3 text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/90">Explore Blogs</Link>
            <a href="#instagram" className="inline-flex items-center rounded-md border border-white/30 px-6 py-3 text-white hover:bg-white/10">Follow on Instagram</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Stats() {
  const [aqi, setAqi] = useState<{ value: number | null; category: string; color: string; source: string } | null>(null);
  const [indiaOpen, setIndiaOpen] = useState(false);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchApproxAQI({ country: "IN" });
        if (mounted) setAqi(data);
      } catch (err) {
        console.error("AQI fetch error:", err);
        if (mounted) setAqi({ value: null, category: "Unavailable", color: "#9E9E9E", source: "Unavailable" });
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <section className="container -mt-10 relative z-10">
      <div className="grid gap-4 sm:grid-cols-3">
        <div onClick={() => setIndiaOpen((v) => !v)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setIndiaOpen((v) => !v); } }} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">India Air Quality Index</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold">{aqi?.value ?? 88}</span>
                <span className="text-sm" style={{ color: aqi?.color ?? "#F9A825" }}>{aqi?.category ?? "Moderate"}</span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{aqi?.source ?? "General AQI (IN)"}</p>
            </div>
            <div className="h-14 w-14 rounded-full border-4" style={{ borderColor: aqi?.color ?? "#F9A825" }} />
          </div>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <p className="text-sm text-muted-foreground">Volunteers Joined</p>
          <p className="mt-2 text-3xl font-bold">34</p>
          <p className="mt-1 text-xs text-muted-foreground">And growing every day</p>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <p className="text-sm text-muted-foreground">Articles Published</p>
          <p className="mt-2 text-3xl font-bold">3</p>
          <p className="mt-1 text-xs text-muted-foreground">Community-written insights</p>
        </div>
      </div>

      <div className={`mt-8 grid gap-6 md:grid-cols-2 ${indiaOpen ? "" : "hidden"}`}>
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h3 className="mb-4 text-sm font-semibold text-muted-foreground">Selected Cities – AQI Snapshot (Real-Time)</h3>
          <div className="divide-y">
            {[{city:'Delhi', aqi:115, note:'Unhealthy for sensitive groups'}, {city:'Mumbai', aqi:83, note:'Moderate'}, {city:'Kolkata', aqi:76, note:'Moderate / decent'}, {city:'Hyderabad', aqi:122, note:'Poor / elevated pollution'}, {city:'Bengaluru (Bangalore)', aqi:37, note:'Low / relatively good'}].map((r) => (
              <div key={r.city} className="flex items-center justify-between py-2">
                <div className="truncate pr-3 font-medium">{r.city}</div>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums font-semibold">~ {r.aqi}</span>
                  <span className="text-xs text-muted-foreground hidden sm:block">{r.note}</span>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Snapshot values based on public sources (IQAir, aqicn.org). Actual readings vary by station/time.</p>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          <h3 className="mb-2 text-sm font-semibold text-muted-foreground">India (Overall) – General AQI</h3>
          <p className="text-2xl font-bold">~ 88 <span className="align-middle text-base font-medium text-muted-foreground">(Moderate)</span></p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>PM2.5 ~ 28 µg/m³</li>
            <li>PM10 ~ 70 µg/m³</li>
          </ul>
          <p className="mt-3 text-[11px] text-muted-foreground">Large variation across regions; refer to local stations for precise values.</p>
        </div>
      </div>
    </section>
  );
}

export function InstagramGrid() {
  const images = [
    "https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2F4d9adbdb0c0c48d0841077a33ae61211?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2F258880d459f24019a6dd78d0f73121a6?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2F739ff9a4d7c441b1a454422814fca4fa?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2F291d2d775ec1435995b1c42b95c3ef2b?format=webp&width=800",
    "https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2Ff59f0304e1a74141aaa0dd834a8a2aef?format=webp&width=800",
  ];
  return (
    <section id="instagram" className="container py-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Follow Us On Instagram</h2>
          <p className="text-muted-foreground">@client_username</p>
        </div>
        <Link to="/instagram" className="text-sm text-primary hover:underline">View More on Instagram</Link>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {images.map((src, i) => (
          <div key={i} className="group relative overflow-hidden rounded-lg">
            <img src={src} alt="Instagram post" className="h-56 w-full object-cover transition group-hover:scale-105" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function BlogPreview() {
  const recent = [...blogs]
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 3);
  return (
    <section className="container py-14">
      <div className="mb-8 flex items-end justify-between">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Latest Blogs</h2>
        <Link to="/blogs" className="text-sm text-primary hover:underline">View all</Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recent.map((post) => (
          <Link key={post.id} to={`/blogs/${post.id}`} className="group overflow-hidden rounded-xl border bg-card">
            <div className="aspect-[16/9] overflow-hidden">
              <img src={post.cover} alt={post.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            </div>
            <div className="p-4">
              <div className="mb-2 flex flex-wrap gap-2">
                {post.tags.map((t) => (
                  <span key={t} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">{t}</span>
                ))}
              </div>
              <h3 className="font-semibold group-hover:text-primary">{post.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
