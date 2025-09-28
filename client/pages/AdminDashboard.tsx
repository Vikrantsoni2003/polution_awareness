import Layout from "@/components/site/Layout";
import { Link } from "react-router-dom";
import { useAdmin } from "@/lib/auth";

export default function AdminDashboard() {
  const { isAdmin } = useAdmin();
  return (
    <Layout>
      <section className="container py-10">
        <h1 className="mb-6 text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        {!isAdmin ? (
          <div className="rounded-md border p-4 text-sm text-muted-foreground">You are not logged in. <Link to="/admin/login" className="text-primary">Login</Link></div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Link to="/blogs" className="rounded-lg border p-6 hover:border-primary">
              <h2 className="font-semibold">Manage Blogs</h2>
              <p className="mt-1 text-sm text-muted-foreground">Create, edit, or delete blog posts</p>
            </Link>
            <Link to="/instagram" className="rounded-lg border p-6 hover:border-primary">
              <h2 className="font-semibold">Manage Instagram Posts</h2>
              <p className="mt-1 text-sm text-muted-foreground">Add images, carousels, and videos</p>
            </Link>
          </div>
        )}
      </section>
    </Layout>
  );
}
