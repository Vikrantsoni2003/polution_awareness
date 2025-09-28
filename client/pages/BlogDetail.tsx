import Layout from "@/components/site/Layout";
import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { fetchBlogs } from "@/lib/contentApi";
import { blogs } from "@/data/blogs";

type AnyPost = { id: string; title: string; cover: string; author: string; date: string; content?: string } | undefined;

export default function BlogDetail() {
  const { id } = useParams();
  const [post, setPost] = useState<AnyPost>(undefined);

  useEffect(() => {
    let active = true;
    if (!id) return;
    fetchBlogs()
      .then((items) => {
        if (!active) return;
        const fromServer = items.find((b) => b.id === id);
        if (fromServer) {
          setPost(fromServer);
          return;
        }
        // fallback to seeded content for old IDs
        const seed = blogs.find((b) => b.id === id);
        setPost(seed ? { id: seed.id, title: seed.title, cover: seed.cover, author: seed.author, date: seed.date, content: seed.content } : undefined);
      })
      .catch(() => setPost(undefined));
    return () => { active = false; };
  }, [id]);

  if (!post) {
    return (
      <Layout>
        <section className="container py-16">
          <p className="text-muted-foreground">Post not found.</p>
          <Link to="/blogs" className="text-primary">← Back to Blogs</Link>
        </section>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="container max-w-3xl py-10">
        <img src={post.cover} alt="" className="mb-6 rounded-xl" />
        <h1 className="text-3xl font-bold tracking-tight">{post.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">By {post.author} • {new Date(post.date).toLocaleDateString()}</p>
        <div className="mt-6 prose prose-slate max-w-none">
          {post.sections ? (
            post.sections.map((s) => (
              <section key={s.heading}>
                <h2>{s.heading}</h2>
                <p>{s.content}</p>
              </section>
            ))
          ) : (
            <p>{post.content}</p>
          )}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground">Share:</span>
          <a className="text-primary hover:underline" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer">Facebook</a>
          <a className="text-primary hover:underline" href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer">Twitter</a>
          <a className="text-primary hover:underline" href={`https://api.whatsapp.com/send?text=${encodeURIComponent(post.title + " " + window.location.href)}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>

        <BlogReactions postId={post.id} />
        <BlogComments postId={post.id} />
      </article>
    </Layout>
  );
}

import { addReaction, getReactions, type ReactionCounts, getComments, addComment } from "@/data/reactions";

function BlogReactions({ postId }: { postId: string }) {
  const [counts, setCounts] = useState<ReactionCounts>({ like: 0, love: 0, angry: 0, sad: 0 });
  useEffect(() => {
    setCounts(getReactions(postId));
  }, [postId]);
  return (
    <div className="mt-8">
      <h3 className="font-semibold">Reactions</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <button onClick={() => setCounts(addReaction(postId, 'like'))} className="rounded-full border px-3 py-1 text-sm hover:bg-accent">👍 Like ({counts.like})</button>
        <button onClick={() => setCounts(addReaction(postId, 'love'))} className="rounded-full border px-3 py-1 text-sm hover:bg-accent">❤️ Love ({counts.love})</button>
        <button onClick={() => setCounts(addReaction(postId, 'angry'))} className="rounded-full border px-3 py-1 text-sm hover:bg-accent">😠 Angry ({counts.angry})</button>
        <button onClick={() => setCounts(addReaction(postId, 'sad'))} className="rounded-full border px-3 py-1 text-sm hover:bg-accent">😢 Sad ({counts.sad})</button>
      </div>
    </div>
  );
}

function BlogComments({ postId }: { postId: string }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [list, setList] = useState(() => getComments(postId));
  return (
    <div className="mt-10">
      <h3 className="font-semibold">Comments</h3>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="rounded-md border px-3 py-2 text-sm" />
        <div className="sm:col-span-2 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a comment..." className="flex-1 rounded-md border px-3 py-2 text-sm" />
          <button onClick={() => { if (!text.trim()) return; setList(addComment(postId, name || 'Anonymous', text)); setText(""); }} className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">Post</button>
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {list.map((c) => (
          <li key={c.id} className="rounded-md border p-3">
            <div className="text-sm font-medium">{c.name} <span className="ml-2 text-xs text-muted-foreground">{new Date(c.time).toLocaleString()}</span></div>
            <div className="text-sm text-muted-foreground">{c.text}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
