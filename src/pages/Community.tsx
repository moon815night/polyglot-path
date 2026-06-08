import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, Plus, X, Search, Send } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import { api } from '@/lib/api';
import { useAuth } from '@/store/auth';
import { useUI } from '@/store/ui';
import type { Post } from '../../api/types';

const tags = ['All', 'English', 'Japanese', 'Korean', 'Habits', 'Speaking'];

export default function Community() {
  const { user } = useAuth();
  const { pushToast } = useUI();
  const [posts, setPosts] = useState<Post[]>([]);
  const [tag, setTag] = useState('All');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ title: '', content: '', tag: 'English' });
  const [loading, setLoading] = useState(false);

  const load = () => {
    if (!user) return;
    const url = tag === 'All' ? '/api/community/posts' : `/api/community/posts?tag=${encodeURIComponent(tag)}`;
    api.get<Post[]>(url).then(setPosts).catch(() => undefined);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, tag]);

  const like = async (id: string) => {
    try {
      const { likes, liked } = await api.post<{ likes: number; liked: boolean }>(`/api/community/posts/${id}/like`);
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, likes, liked } : p)));
    } catch {
      // ignore
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.content.trim()) return;
    setLoading(true);
    try {
      await api.post('/api/community/posts', draft);
      pushToast({ title: 'Posted!', description: 'Your voice is now in the studio.', tone: 'success' });
      setDraft({ title: '', content: '', tag: 'English' });
      setOpen(false);
      load();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to post';
      pushToast({ title: 'Failed', description: message, tone: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filtered = posts.filter((p) =>
    search ? `${p.title} ${p.content} ${p.authorName}`.toLowerCase().includes(search.toLowerCase()) : true,
  );

  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-mute-400">Community</div>
            <h1 className="h-display text-5xl text-cream-100 mt-2">Around the studio</h1>
            <p className="text-mute-400 mt-2 max-w-xl">Share your wins, ask for help, and meet fellow language obsessives.</p>
          </div>
          {user && (
            <button onClick={() => setOpen(true)} className="btn-primary">
              <Plus size={14} /> New post
            </button>
          )}
        </div>

        <div className="card p-4 mt-8 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 flex-1 min-w-[200px]">
            <Search size={14} className="text-mute-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts…"
              className="bg-transparent flex-1 outline-none text-sm text-cream-100 placeholder:text-mute-400"
            />
          </div>
          <div className="flex items-center gap-1 flex-wrap">
            {tags.map((t) => (
              <button
                key={t}
                onClick={() => setTag(t)}
                className={`px-3 py-1.5 rounded-xl text-xs border ${tag === t ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10 hover:border-white/20'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {!user && (
          <div className="card p-6 mt-6 text-center text-mute-400">
            <div className="h-display text-xl text-cream-100">Sign in to join the conversation</div>
            <div className="mt-3 flex items-center justify-center gap-3">
              <Link to="/login" className="btn-primary">Sign in</Link>
              <Link to="/register" className="btn-ghost">Create account</Link>
            </div>
          </div>
        )}

        <div className="grid gap-4 mt-6">
          {filtered.length === 0 && (
            <div className="card p-12 text-center text-mute-400">No posts in this view yet.</div>
          )}
          {filtered.map((p) => (
            <article key={p.id} className="card p-5 group hover:shadow-soft transition-all">
              <div className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-2xl grid place-items-center text-ink-900 text-sm font-semibold flex-shrink-0"
                  style={{ background: p.authorColor }}
                >
                  {p.authorName.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-cream-100 text-sm font-medium">{p.authorName}</span>
                    <span className="chip bg-white/5 text-mute-400 border border-white/10">{p.tag}</span>
                    <span className="text-xs text-mute-400">· {new Date(p.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="h-display text-2xl text-cream-100 mt-2 group-hover:text-grad-en transition-all">{p.title}</h3>
                  <p className="text-mute-400 mt-2 leading-relaxed text-sm">{p.content}</p>
                  <div className="mt-4 flex items-center gap-3 text-xs text-mute-400">
                    <button
                      onClick={() => user && like(p.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all ${
                        p.liked
                          ? 'bg-ja/15 text-ja border-ja/40'
                          : 'bg-white/5 text-mute-400 border-white/10 hover:border-white/20'
                      }`}
                    >
                      <Heart size={12} className={p.liked ? 'fill-current' : ''} /> {p.likes}
                    </button>
                    <button className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border bg-white/5 text-mute-400 border-white/10">
                      <MessageSquare size={12} /> 3
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Compose modal */}
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 backdrop-blur-sm p-4">
          <form onSubmit={submit} className="card p-6 max-w-lg w-full relative">
            <button type="button" onClick={() => setOpen(false)} className="absolute top-4 right-4 text-mute-400 hover:text-cream-100">
              <X size={18} />
            </button>
            <div className="h-display text-2xl text-cream-100">New post</div>
            <p className="text-mute-400 text-sm">Share a tip, a win, or ask a question.</p>
            <div className="mt-5 space-y-3">
              <input
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                placeholder="Title"
                className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-cream-100 focus:border-white/30"
              />
              <textarea
                value={draft.content}
                onChange={(e) => setDraft((d) => ({ ...d, content: e.target.value }))}
                placeholder="Tell your story…"
                rows={5}
                className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 outline-none text-cream-100 focus:border-white/30 resize-none"
              />
              <div className="flex items-center gap-2 flex-wrap">
                {['English', 'Japanese', 'Korean', 'Habits', 'Speaking'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, tag: t }))}
                    className={`px-3 py-1.5 rounded-xl text-xs border ${draft.tag === t ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                <Send size={14} /> {loading ? 'Posting…' : 'Post'}
              </button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}
