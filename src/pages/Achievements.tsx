import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { Sparkles, Lock, Trophy, BookOpen, Library, Mic, Headphones, Puzzle, Flame, Star, Crown, MessageSquare } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import { useAuth } from '@/store/auth';
import { api } from '@/lib/api';
import type { Achievement } from '../../api/types';

const iconMap: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  book: BookOpen,
  library: Library,
  flame: Flame,
  star: Star,
  trophy: Trophy,
  crown: Crown,
  mic: Mic,
  headphones: Headphones,
  puzzle: Puzzle,
  message: MessageSquare,
};

export default function Achievements() {
  const { user } = useAuth();
  const [list, setList] = useState<Achievement[]>([]);

  useEffect(() => {
    if (!user) return;
    api.get<Achievement[]>('/api/progress/achievements/all').then(setList).catch(() => undefined);
  }, [user]);

  const unlocked = list.filter((a) => a.unlocked);
  const locked = list.filter((a) => !a.unlocked);

  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="text-xs uppercase tracking-[0.2em] text-mute-400">Studio</div>
        <h1 className="h-display text-5xl text-cream-100 mt-2">Achievement wall</h1>
        <p className="text-mute-400 mt-2 max-w-xl">Small, intentional wins, made visible.</p>

        {!user && (
          <div className="card p-12 mt-10 text-center">
            <div className="h-display text-2xl text-cream-100">Sign in to start collecting</div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <Link to="/login" className="btn-primary">Sign in</Link>
              <Link to="/register" className="btn-ghost">Create account</Link>
            </div>
          </div>
        )}

        {user && (
          <>
            <div className="mt-10">
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400 mb-4">
                Unlocked · {unlocked.length}
              </div>
              <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {unlocked.length === 0 && (
                  <div className="col-span-full card p-10 text-center text-mute-400">
                    Complete a drill to start your first badge.
                  </div>
                )}
                {unlocked.map((a) => {
                  const Icon = iconMap[a.icon] ?? Sparkles;
                  return (
                    <div
                      key={a.id}
                      className="card p-4 group relative overflow-hidden"
                      style={{ background: 'linear-gradient(135deg, rgba(245,198,106,0.1), rgba(255,107,74,0.08))' }}
                    >
                      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-gold/20 blur-2xl" />
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold to-en grid place-items-center text-ink-900 mb-3">
                        <Icon size={20} />
                      </div>
                      <div className="h-display text-base text-cream-100">{a.title}</div>
                      <div className="text-xs text-mute-400 mt-1">{a.description}</div>
                      {a.unlockedAt && (
                        <div className="text-[10px] h-mono text-mute-400 mt-2">
                          {new Date(a.unlockedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-12">
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400 mb-4">Locked · {locked.length}</div>
              <div className="grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {locked.map((a) => {
                  const Icon = iconMap[a.icon] ?? Lock;
                  const pct = Math.min(100, (a.progress / a.threshold) * 100);
                  return (
                    <div key={a.id} className="card p-4 relative">
                      <div className="w-12 h-12 rounded-2xl bg-white/5 grid place-items-center text-mute-400 mb-3">
                        {pct > 0 ? <Icon size={20} /> : <Lock size={18} />}
                      </div>
                      <div className="h-display text-base text-cream-100">{a.title}</div>
                      <div className="text-xs text-mute-400 mt-1">{a.description}</div>
                      <div className="mt-3 h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-en to-ja"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="text-[10px] h-mono text-mute-400 mt-1.5">
                        {a.progress} / {a.threshold}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
