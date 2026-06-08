import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Sparkles, Mic, Headphones, Trophy, BookOpenCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import LangBadge from '@/components/LangBadge';
import { useAuth } from '@/store/auth';
import { api } from '@/lib/api';
import type { Course, Recommendation, Achievement } from '../../api/types';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    if (!user) return;
    api
      .get<Recommendation>('/api/progress/recommend/all')
      .then(setRec)
      .catch(() => undefined);
    api.get<Achievement[]>('/api/progress/achievements/all').then(setAchievements).catch(() => undefined);
  }, [user]);

  useEffect(() => {
    if (!rec) return;
    api.get<Course>(`/api/courses/${rec.suggestedCourseId}`).then(setCourse).catch(() => undefined);
  }, [rec]);

  if (!user) {
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
          <div className="card p-12 text-center">
            <div className="h-display text-3xl text-cream-100">Sign in to see your path</div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <Link to="/login" className="btn-primary">Sign in</Link>
              <Link to="/register" className="btn-ghost">Create account</Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const setLang = (lang: 'en' | 'ja' | 'ko') => {
    updateUser({ ...user, targetLang: lang });
  };

  const unlocked = achievements.filter((a) => a.unlocked).length;

  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="grid lg:grid-cols-[1fr,2fr] gap-8">
          <div className="card p-6">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-2xl grid place-items-center text-ink-900 text-2xl font-semibold"
                style={{ background: user.avatarColor }}
              >
                {user.nickname.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <div className="h-display text-2xl text-cream-100">{user.nickname}</div>
                <div className="text-sm text-mute-400">{user.email}</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white/5 p-3 text-center">
                <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Level</div>
                <div className="h-display text-xl text-cream-100 mt-1 h-mono">{user.level}</div>
              </div>
              <div className="rounded-2xl bg-white/5 p-3 text-center">
                <div className="text-xs uppercase tracking-[0.18em] text-mute-400">XP</div>
                <div className="h-display text-xl text-cream-100 mt-1 h-mono">{user.xp}</div>
              </div>
              <div className="rounded-2xl bg-white/5 p-3 text-center">
                <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Streak</div>
                <div className="h-display text-xl text-cream-100 mt-1 h-mono">{user.streak}d</div>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Target language</div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['en', 'ja', 'ko'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setLang(l)}
                    className={`py-2.5 rounded-2xl text-sm border ${
                      user.targetLang === l
                        ? l === 'en'
                          ? 'bg-en/15 text-en border-en/40'
                          : l === 'ja'
                          ? 'bg-ja/15 text-ja border-ja/40'
                          : 'bg-ko/15 text-ko border-ko/40'
                        : 'bg-white/5 text-mute-400 border-white/10'
                    }`}
                  >
                    {l === 'en' ? 'English' : l === 'ja' ? '日本語' : '한국어'}
                  </button>
                ))}
              </div>
            </div>

            <Link to="/achievements" className="mt-6 card p-4 flex items-center gap-3 hover:bg-white/10">
              <Trophy size={18} className="text-gold" />
              <div className="flex-1">
                <div className="text-sm text-cream-100">Achievement wall</div>
                <div className="text-xs text-mute-400">{unlocked} / {achievements.length} unlocked</div>
              </div>
              <ArrowRight size={14} className="text-mute-400" />
            </Link>
          </div>

          <div>
            {rec && (
              <div className="card p-6 relative overflow-hidden">
                <div className="absolute -right-12 -top-12 w-64 h-64 rounded-full bg-gold/10 blur-3xl" />
                <div className="text-xs uppercase tracking-[0.18em] text-gold">Today's path</div>
                <h2 className="h-display text-3xl text-cream-100 mt-2">A 5-minute ritual</h2>
                <p className="text-mute-400 mt-1 max-w-md">{rec.reason}</p>

                <div className="grid md:grid-cols-3 gap-4 mt-6">
                  <Link to="/learn/words" className="card p-4 hover:-translate-y-1 transition-all">
                    <div className="text-xs uppercase tracking-[0.18em] text-en">Word</div>
                    <div className="h-display text-xl text-cream-100 mt-1">{rec.dailyWord.word}</div>
                    <div className="text-xs text-mute-400 mt-1">{rec.dailyWord.meaning}</div>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs text-en">Open <ArrowRight size={10} /></div>
                  </Link>
                  <Link to="/learn/grammar" className="card p-4 hover:-translate-y-1 transition-all">
                    <div className="text-xs uppercase tracking-[0.18em] text-ja">Grammar</div>
                    <div className="text-base text-cream-100 mt-1 line-clamp-3">{rec.dailyGrammar.prompt}</div>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs text-ja">Open <ArrowRight size={10} /></div>
                  </Link>
                  <Link to="/learn/listening" className="card p-4 hover:-translate-y-1 transition-all">
                    <div className="text-xs uppercase tracking-[0.18em] text-ko">Listening</div>
                    <div className="text-base text-cream-100 mt-1 line-clamp-3">{rec.dailyListening.audioText}</div>
                    <div className="mt-3 inline-flex items-center gap-1 text-xs text-ko">Open <ArrowRight size={10} /></div>
                  </Link>
                </div>
              </div>
            )}

            {course && (
              <div className="card p-6 mt-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Suggested course</div>
                  <LangBadge lang={course.lang} />
                </div>
                <h3 className="h-display text-2xl text-cream-100">{course.title}</h3>
                <p className="text-mute-400 text-sm mt-1">{course.subtitle}</p>
                <div className="mt-4 flex items-center gap-3">
                  <Link to={`/courses/${course.id}`} className="btn-primary">
                    <BookOpenCheck size={14} /> View course
                  </Link>
                  <Link to="/learn/words" className="btn-ghost">
                    <BookOpen size={14} /> Word drill
                  </Link>
                </div>
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-3 mt-6">
              <Link to="/learn/speaking" className="card p-4 hover:-translate-y-1 transition-all">
                <Mic size={18} className="text-ko" />
                <div className="h-display text-base text-cream-100 mt-2">Speaking</div>
                <div className="text-xs text-mute-400">Shadowing</div>
              </Link>
              <Link to="/learn/listening" className="card p-4 hover:-translate-y-1 transition-all">
                <Headphones size={18} className="text-en" />
                <div className="h-display text-base text-cream-100 mt-2">Listening</div>
                <div className="text-xs text-mute-400">Pick what you heard</div>
              </Link>
              <Link to="/community" className="card p-4 hover:-translate-y-1 transition-all">
                <Sparkles size={18} className="text-ja" />
                <div className="h-display text-base text-cream-100 mt-2">Community</div>
                <div className="text-xs text-mute-400">Talk with learners</div>
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
