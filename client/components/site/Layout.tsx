import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAdmin, logout } from "@/lib/auth";

function Header() {
  const location = useLocation();
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2Fbca783d09bb74f259653c2302611e455?format=webp&width=800" alt="Pollution Awareness" className="h-8 w-8 rounded object-cover" />
          <span className="text-lg font-extrabold tracking-tight">Pollution Awareness</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium">
          <NavLink to="/" className={({ isActive }) => cn("transition-colors hover:text-primary", isActive && "text-primary")}>Home</NavLink>
          <NavLink to="/blogs" className={({ isActive }) => cn("transition-colors hover:text-primary", isActive && "text-primary")}>Blogs</NavLink>
          <NavLink to="/instagram" className={({ isActive }) => cn("transition-colors hover:text-primary", isActive && "text-primary")}>Instagram</NavLink>
        </nav>
        <div className="hidden sm:flex items-center gap-3">
          <Link to="/blogs" className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-white shadow hover:bg-primary/90">Explore Blogs</Link>
          <AuthLinks />
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="container py-10 grid gap-6 md:grid-cols-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <img src="https://cdn.builder.io/api/v1/image/assets%2F39c620586f2a4ddba1e757abbf824cb6%2Fbca783d09bb74f259653c2302611e455?format=webp&width=800" alt="Pollution Awareness" className="h-7 w-7 rounded object-cover" />
            <span className="font-semibold">Pollution Awareness Campaign</span>
          </div>
          <p className="text-sm text-muted-foreground">Learn. Share. Act. Together we can reduce pollution and build healthier communities.</p>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
            <li><Link to="/blogs" className="hover:text-primary">Blogs</Link></li>
            <li><a href="#instagram" className="hover:text-primary">Instagram</a></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 font-semibold">Follow</h4>
          <div className="flex gap-3 text-muted-foreground">
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-primary">Twitter</a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-primary">Facebook</a>
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-primary">Instagram</a>
          </div>
        </div>
      </div>
      <div className="border-t py-4 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Pollution Awareness Campaign</div>
    </footer>
  );
}

function AuthLinks() {
  const { isAdmin, loading, refresh } = useAdmin();
  if (loading) return null;
  if (isAdmin) {
    return (
      <div className="flex items-center gap-3">
        <Link to="/admin" className="text-sm hover:text-primary">Admin</Link>
        <button onClick={async () => { await logout(); await refresh(); }} className="text-sm text-muted-foreground hover:text-primary">Logout</button>
      </div>
    );
  }
  return <Link to="/admin/login" className="text-sm hover:text-primary">Login</Link>;
}

export default function Layout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen font-sans">
      <Header />
      <main>{children ?? <Outlet />}</main>
      <Footer />
    </div>
  );
}
