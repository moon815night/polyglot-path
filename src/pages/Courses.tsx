import { Link } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { Search, Star, Clock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import LangBadge from '@/components/LangBadge';
import CourseCover from '@/components/CourseCover';
import { api } from '@/lib/api';
import type { Course, Lang, Level } from '../../api/types';

const levels: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [lang, setLang] = useState<Lang | 'all'>('all');
  const [level, setLevel] = useState<Level | 'all'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get<Course[]>('/api/courses').then(setCourses).catch(() => undefined);
  }, []);

  const filtered = useMemo(() => {
    return courses.filter((c) => {
      if (lang !== 'all' && c.lang !== lang) return false;
      if (level !== 'all' && c.level !== level) return false;
      if (search && !`${c.title} ${c.subtitle} ${c.topic}`.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [courses, lang, level, search]);

  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="text-xs uppercase tracking-[0.2em] text-mute-400">Library</div>
        <h1 className="h-display text-5xl text-cream-100 mt-2">Courses for every tongue</h1>
        <p className="text-mute-400 mt-2 max-w-xl">
          Browse the catalog, filter by language and level, then dive into a course to start training.
        </p>

        <div className="card p-4 mt-8 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 flex-1 min-w-[200px]">
            <Search size={14} className="text-mute-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, topic…"
              className="bg-transparent flex-1 outline-none text-sm text-cream-100 placeholder:text-mute-400"
            />
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLang('all')}
              className={`px-3 py-1.5 rounded-xl text-xs border ${lang === 'all' ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10'}`}
            >
              All langs
            </button>
            {(['en', 'ja', 'ko'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1.5 rounded-xl text-xs border ${lang === l ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10'}`}
              >
                {l === 'en' ? 'English' : l === 'ja' ? '日本語' : '한국어'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setLevel('all')}
              className={`px-3 py-1.5 rounded-xl text-xs border ${level === 'all' ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10'}`}
            >
              All levels
            </button>
            {levels.map((lv) => (
              <button
                key={lv}
                onClick={() => setLevel(lv)}
                className={`px-3 py-1.5 rounded-xl text-xs border h-mono ${level === lv ? 'bg-white/10 text-cream-100 border-white/20' : 'bg-transparent text-mute-400 border-white/10'}`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          {filtered.length === 0 && (
            <div className="col-span-full card p-12 text-center text-mute-400">No courses match those filters.</div>
          )}
          {filtered.map((c) => {
            const totalDuration = c.chapters.reduce((s, ch) => s + ch.duration, 0);
            return (
              <Link
                key={c.id}
                to={`/courses/${c.id}`}
                className="card p-5 group transition-all hover:-translate-y-1 hover:shadow-soft"
              >
                <CourseCover lang={c.cover} className="h-40 mb-4" />
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <LangBadge lang={c.lang} />
                  <span className="chip bg-white/5 text-mute-400 border border-white/10 h-mono">{c.level}</span>
                  <span className="chip bg-white/5 text-mute-400 border border-white/10">{c.topic}</span>
                </div>
                <div className="h-display text-xl text-cream-100">{c.title}</div>
                <div className="text-sm text-mute-400 mt-1 line-clamp-2">{c.subtitle}</div>
                <div className="mt-4 flex items-center justify-between text-xs text-mute-400">
                  <span className="inline-flex items-center gap-1">
                    <Star size={12} className="text-gold" /> 4.{7 + (c.popularity % 3)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} /> {totalDuration} min
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
