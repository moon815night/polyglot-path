import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Sparkles, Mic, Headphones, Quote, Compass, Flame, Star, Globe2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import LangBadge from '@/components/LangBadge';
import CourseCover from '@/components/CourseCover';
import { useAuth } from '@/store/auth';
import { api } from '@/lib/api';
import type { Course, Recommendation } from '../../api/types';

const dailyQuotes = [
  { text: 'A different language is a different vision of life.', author: 'Federico Fellini' },
  { text: '言語は魂の鏡である。', author: '古い諺' },
  { text: '언어는 생각의 집이다.', author: '속담' },
];

export default function Home() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [rec, setRec] = useState<Recommendation | null>(null);
  const [activeLang, setActiveLang] = useState<'en' | 'ja' | 'ko'>(user?.targetLang ?? 'en');

  useEffect(() => {
    api.get<Course[]>('/api/courses').then(setCourses).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!user) {
      setRec(null);
      return;
    }
    api
      .get<Recommendation>('/api/progress/recommend/all')
      .then(setRec)
      .catch(() => undefined);
  }, [user]);

  useEffect(() => {
    if (user?.targetLang) setActiveLang(user.targetLang);
  }, [user]);

  const quote = dailyQuotes[new Date().getDate() % dailyQuotes.length];
  const filtered = courses.filter((c) => c.lang === activeLang);

  return (
    <div className="relative">
      <Navbar />
      <Toaster />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-overlay opacity-60" />
        <div className="absolute -top-32 -left-20 w-[480px] h-[480px] rounded-full bg-en/20 blur-3xl" />
        <div className="absolute top-20 right-0 w-[420px] h-[420px] rounded-full bg-ko/20 blur-3xl" />

        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-20 pb-24 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 chip bg-white/5 border border-white/10 text-mute-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              New · Personalized path engine v2
            </div>

            <h1 className="h-display text-6xl md:text-8xl text-cream-100 leading-[0.95] mt-6">
              Learn a tongue,
              <br />
              <span className="text-grad-en">taste a world.</span>
            </h1>
            <p className="text-mute-400 text-lg max-w-xl mt-6 leading-relaxed">
              An immersive studio for English, Japanese, and Korean. Graded courses, daily drills, real progress — designed to be opened at midnight, and finished at sunrise.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={user ? '/profile' : '/register'} className="btn-primary text-base px-6 py-3">
                {user ? 'Open my path' : 'Start your first word'}
                <ArrowRight size={16} />
              </Link>
              <Link to="/courses" className="btn-ghost text-base px-6 py-3">
                <Compass size={16} /> Browse courses
              </Link>
            </div>

            {/* Lang switch */}
            <div className="mt-10 flex flex-wrap items-center gap-2">
              <span className="text-xs uppercase tracking-[0.2em] text-mute-400 mr-2">Pick a language</span>
              {(['en', 'ja', 'ko'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setActiveLang(l)}
                  className={
                    'px-4 py-2 rounded-2xl text-sm border transition-all ' +
                    (activeLang === l
                      ? l === 'en'
                        ? 'bg-en/15 text-en border-en/40'
                        : l === 'ja'
                        ? 'bg-ja/15 text-ja border-ja/40'
                        : 'bg-ko/15 text-ko border-ko/40'
                      : 'bg-white/5 text-mute-400 border-white/10 hover:border-white/20')
                  }
                >
                  {l === 'en' ? 'English' : l === 'ja' ? '日本語' : '한국어'}
                </button>
              ))}
              <span className="ml-3 text-xs text-mute-400">
                <Globe2 size={12} className="inline mr-1" /> 3 languages · 6 levels · 24/7
              </span>
            </div>
          </motion.div>

          {/* Quote strip */}
          <div className="mt-14 card p-6 flex items-start gap-4 max-w-3xl">
            <Quote size={20} className="text-gold flex-shrink-0 mt-1" />
            <div>
              <div className="h-display text-xl text-cream-100 italic">"{quote.text}"</div>
              <div className="text-xs text-mute-400 mt-2 h-mono">— {quote.author}</div>
            </div>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MODULES */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-mute-400">The studio</div>
            <h2 className="h-display text-3xl md:text-4xl text-cream-100 mt-2">Four ways to train, every day</h2>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { to: '/learn/words', title: 'Word memory', desc: 'Flashcards with spaced repetition', icon: BookOpen, color: 'en' as const },
            { to: '/learn/grammar', title: 'Grammar drills', desc: 'Pattern-based, mistake-tolerant', icon: Sparkles, color: 'ja' as const },
            { to: '/learn/speaking', title: 'Speaking shadowing', desc: 'Read aloud, get scored', icon: Mic, color: 'ko' as const },
            { to: '/learn/listening', title: 'Listening lab', desc: 'Hear it, choose it, type it', icon: Headphones, color: 'en' as const },
          ].map((m, i) => {
            const Icon = m.icon;
            const ring = m.color === 'en' ? 'hover:shadow-glow' : m.color === 'ja' ? 'hover:shadow-glow-ja' : 'hover:shadow-glow-ko';
            const accent = m.color === 'en' ? 'text-en' : m.color === 'ja' ? 'text-ja' : 'text-ko';
            return (
              <Link
                key={m.to}
                to={m.to}
                className={`card p-5 group transition-all hover:-translate-y-1 ${ring}`}
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className={`w-10 h-10 rounded-xl bg-white/5 grid place-items-center ${accent} mb-4`}>
                  <Icon size={18} />
                </div>
                <div className="h-display text-xl text-cream-100">{m.title}</div>
                <div className="text-sm text-mute-400 mt-1">{m.desc}</div>
                <div className="mt-4 flex items-center gap-1 text-xs text-mute-400 group-hover:text-cream-100">
                  Open drill <ArrowRight size={12} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* POPULAR COURSES */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="flex items-end justify-between mb-8">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-mute-400">In the studio</div>
            <h2 className="h-display text-3xl md:text-4xl text-cream-100 mt-2">Popular courses</h2>
          </div>
          <Link to="/courses" className="text-sm text-mute-400 hover:text-cream-100">View all →</Link>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.slice(0, 3).map((c) => (
            <Link key={c.id} to={`/courses/${c.id}`} className="card p-5 group transition-all hover:-translate-y-1 hover:shadow-soft">
              <CourseCover lang={c.cover} className="h-40 mb-4" />
              <div className="flex items-center gap-2 mb-2">
                <LangBadge lang={c.lang} />
                <span className="chip bg-white/5 text-mute-400 border border-white/10">{c.level}</span>
                <span className="chip bg-white/5 text-mute-400 border border-white/10">{c.topic}</span>
              </div>
              <div className="h-display text-xl text-cream-100">{c.title}</div>
              <div className="text-sm text-mute-400 mt-1 line-clamp-2">{c.subtitle}</div>
              <div className="mt-4 flex items-center justify-between text-xs text-mute-400">
                <span className="inline-flex items-center gap-1"><Star size={12} className="text-gold" /> 4.{7 + (c.popularity % 3)}</span>
                <span>{c.chapters.length} chapters · {c.chapters.reduce((s, ch) => s + ch.duration, 0)} min</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* DAILY RECOMMENDATIONS */}
      {rec && (
        <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
          <div className="card p-8 relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-72 h-72 rounded-full bg-gold/10 blur-3xl" />
            <div className="text-xs uppercase tracking-[0.2em] text-gold">Today's path</div>
            <h2 className="h-display text-3xl text-cream-100 mt-2 mb-2">A 5-minute ritual</h2>
            <p className="text-mute-400 max-w-xl mb-8">{rec.reason}</p>

            <div className="grid md:grid-cols-3 gap-4">
              <Link to="/learn/words" className="card p-5 hover:-translate-y-1 transition-all">
                <div className="text-xs uppercase tracking-[0.18em] text-en">Word</div>
                <div className="h-display text-2xl text-cream-100 mt-2">{rec.dailyWord.word}</div>
                <div className="text-xs text-mute-400 mt-1 h-mono">{rec.dailyWord.phonetic}</div>
                <div className="text-sm text-mute-400 mt-3 line-clamp-2">{rec.dailyWord.meaning}</div>
              </Link>
              <Link to="/learn/grammar" className="card p-5 hover:-translate-y-1 transition-all">
                <div className="text-xs uppercase tracking-[0.18em] text-ja">Grammar</div>
                <div className="text-base text-cream-100 mt-2 line-clamp-3">{rec.dailyGrammar.prompt}</div>
                <div className="text-sm text-mute-400 mt-3 line-clamp-2 italic">{rec.dailyGrammar.translation}</div>
              </Link>
              <Link to="/learn/listening" className="card p-5 hover:-translate-y-1 transition-all">
                <div className="text-xs uppercase tracking-[0.18em] text-ko">Listening</div>
                <div className="text-base text-cream-100 mt-2 line-clamp-3">{rec.dailyListening.audioText}</div>
                <div className="text-sm text-mute-400 mt-3 line-clamp-2 italic">{rec.dailyListening.translation}</div>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ACHIEVEMENT BANNER */}
      <section className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { icon: Flame, label: 'Daily streak', value: user ? `${user.streak} days` : 'Start today' },
            { icon: Star, label: 'Total XP', value: user ? `${user.xp} XP` : '0 XP' },
            { icon: Sparkles, label: 'Words learned', value: user ? '47 words' : '0 words' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold to-en grid place-items-center text-ink-900">
                  <Icon size={20} />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-mute-400">{stat.label}</div>
                  <div className="h-display text-2xl text-cream-100 mt-1">{stat.value}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
