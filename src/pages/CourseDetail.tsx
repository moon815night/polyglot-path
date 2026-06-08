import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, Circle, PlayCircle, Sparkles, Mic, Headphones } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import LangBadge from '@/components/LangBadge';
import CourseCover from '@/components/CourseCover';
import { api } from '@/lib/api';
import type { Course } from '../../api/types';

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    if (!id) return;
    api.get<Course>(`/api/courses/${id}`).then(setCourse).catch(() => setCourse(null));
  }, [id]);

  if (!course) {
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20 text-mute-400">Loading course…</main>
        <Footer />
      </div>
    );
  }

  const totalDuration = course.chapters.reduce((s, ch) => s + ch.duration, 0);

  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <Link to="/courses" className="inline-flex items-center gap-2 text-mute-400 hover:text-cream-100 text-sm">
          <ArrowLeft size={14} /> Back to library
        </Link>

        <div className="mt-6 grid lg:grid-cols-[1.2fr,1fr] gap-10">
          <div>
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <LangBadge lang={course.lang} />
              <span className="chip bg-white/5 text-mute-400 border border-white/10 h-mono">{course.level}</span>
              <span className="chip bg-white/5 text-mute-400 border border-white/10">{course.topic}</span>
            </div>
            <h1 className="h-display text-5xl text-cream-100 leading-tight">{course.title}</h1>
            <p className="text-mute-400 mt-3 max-w-xl text-lg leading-relaxed">{course.subtitle}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/learn/words" className="btn-primary text-base px-6 py-3">
                <PlayCircle size={16} /> Start learning
              </Link>
              <Link to="/learn/grammar" className="btn-ghost">
                <Sparkles size={14} /> Grammar drill
              </Link>
              <Link to="/learn/listening" className="btn-ghost">
                <Headphones size={14} /> Listening
              </Link>
              <Link to="/learn/speaking" className="btn-ghost">
                <Mic size={14} /> Speaking
              </Link>
            </div>

            <div className="mt-10 card p-6">
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Curriculum</div>
                <div className="text-xs text-mute-400 h-mono">{course.chapters.length} chapters · {totalDuration} min</div>
              </div>
              <ol className="mt-4 space-y-2">
                {course.chapters.map((ch, i) => {
                  const Icon = ch.status === 'done' ? CheckCircle2 : ch.status === 'doing' ? PlayCircle : Circle;
                  const accent = ch.status === 'done' ? 'text-emerald-400' : ch.status === 'doing' ? 'text-en' : 'text-mute-400';
                  return (
                    <li key={ch.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/5">
                      <div className="text-xs h-mono text-mute-400 w-6">{String(i + 1).padStart(2, '0')}</div>
                      <Icon size={16} className={accent} />
                      <div className="flex-1 text-sm text-cream-100">{ch.title}</div>
                      <div className="text-xs text-mute-400 h-mono">{ch.duration} min</div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <div>
            <CourseCover lang={course.cover} className="h-72" />
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { label: 'Level', value: course.level },
                { label: 'Chapters', value: String(course.chapters.length) },
                { label: 'Hours', value: `${(totalDuration / 60).toFixed(1)}h` },
              ].map((s) => (
                <div key={s.label} className="card p-4">
                  <div className="text-xs uppercase tracking-[0.18em] text-mute-400">{s.label}</div>
                  <div className="h-display text-2xl text-cream-100 mt-1 h-mono">{s.value}</div>
                </div>
              ))}
            </div>
            <div className="card p-6 mt-6">
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400">You'll learn</div>
              <ul className="mt-3 space-y-2 text-sm text-cream-100">
                <li className="flex items-start gap-2">
                  <BookOpen size={14} className="text-en mt-0.5" /> Core vocabulary with spaced repetition
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles size={14} className="text-ja mt-0.5" /> Pattern-based grammar with daily drills
                </li>
                <li className="flex items-start gap-2">
                  <Mic size={14} className="text-ko mt-0.5" /> Speaking shadowing with timing
                </li>
                <li className="flex items-start gap-2">
                  <Headphones size={14} className="text-en mt-0.5" /> Listening comprehension at natural speed
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
