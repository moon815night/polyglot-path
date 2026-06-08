import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart3, Clock, Flame, Star, Sparkles, Trophy, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import { useAuth } from '@/store/auth';
import { api } from '@/lib/api';
import type { Progress, Achievement } from '../../api/types';

const moduleColors: Record<string, string> = {
  words: '#FF6B4A',
  grammar: '#E94B6A',
  speaking: '#7C5CFF',
  listening: '#5CD8FF',
};

export default function ProgressPage() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    if (!user) return;
    api
      .get<Progress>('/api/progress')
      .then(setProgress)
      .catch(() => undefined);
    api
      .get<Achievement[]>('/api/progress/achievements/all')
      .then(setAchievements)
      .catch(() => undefined);
  }, [user]);

  if (!user) {
    return (
      <div>
        <Navbar />
        <Toaster />
        <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-20">
          <div className="card p-12 text-center">
            <div className="h-display text-3xl text-cream-100">Sign in to track progress</div>
            <p className="text-mute-400 mt-2">Your drills, streak and XP are waiting.</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link to="/login" className="btn-primary">Sign in <ArrowRight size={14} /></Link>
              <Link to="/register" className="btn-ghost">Create account</Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const weekData = (progress?.weekMinutes ?? Array(7).fill(0)).map((m, i) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
    minutes: m,
  }));

  const distribution = progress
    ? (Object.entries(progress.moduleDistribution) as [keyof typeof moduleColors, number][])
        .filter(([, v]) => v > 0)
        .map(([k, v]) => ({ name: k, value: v }))
    : [];

  const nextLevelXp = (() => {
    if (user.xp < 500) return 500;
    if (user.xp < 1200) return 1200;
    if (user.xp < 2000) return 2000;
    if (user.xp < 3000) return 3000;
    return 5000;
  })();
  const xpPercent = Math.min(100, (user.xp / nextLevelXp) * 100);

  const unlocked = achievements.filter((a) => a.unlocked).length;

  return (
    <div>
      <Navbar />
      <Toaster />
      <main className="max-w-[1400px] mx-auto px-6 lg:px-10 py-12">
        <div className="text-xs uppercase tracking-[0.2em] text-mute-400">Studio</div>
        <h1 className="h-display text-5xl text-cream-100 mt-2">Your progress</h1>
        <p className="text-mute-400 mt-2 max-w-xl">A bird's eye view of your practice. Tiny, consistent, undeniable.</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          {[
            { icon: Star, label: 'Total XP', value: `${user.xp}`, sub: `to next level ${nextLevelXp}`, color: 'text-en' },
            { icon: Flame, label: 'Streak', value: `${user.streak} days`, sub: 'keep it lit', color: 'text-ja' },
            { icon: Clock, label: 'Today', value: `${progress?.minutesToday ?? 0}m`, sub: 'of practice', color: 'text-ko' },
            { icon: Trophy, label: 'Badges', value: `${unlocked}/${achievements.length}`, sub: 'unlocked', color: 'text-gold' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="card p-5">
                <div className={`w-10 h-10 rounded-xl bg-white/5 grid place-items-center ${s.color} mb-3`}>
                  <Icon size={18} />
                </div>
                <div className="text-xs uppercase tracking-[0.18em] text-mute-400">{s.label}</div>
                <div className="h-display text-3xl text-cream-100 mt-1 h-mono">{s.value}</div>
                <div className="text-xs text-mute-400 mt-1">{s.sub}</div>
              </div>
            );
          })}
        </div>

        {/* XP bar */}
        <div className="card p-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Level</div>
              <div className="h-display text-2xl text-cream-100 mt-1">
                {user.level} <span className="text-mute-400 text-base">/ next tier {nextLevelXp} XP</span>
              </div>
            </div>
            <div className="text-xs h-mono text-mute-400">{user.xp} XP</div>
          </div>
          <div className="mt-3 h-2 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-en via-ja to-ko"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mt-6">
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Last 7 days</div>
              <BarChart3 size={14} className="text-mute-400" />
            </div>
            <div className="h-64 mt-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekData} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7C5CFF" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#7C5CFF" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="day" stroke="#7A7A88" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#7A7A88" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#1B1B26', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#F5F1E8' }}
                    cursor={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />
                  <Area type="monotone" dataKey="minutes" stroke="#7C5CFF" strokeWidth={2} fill="url(#grad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Drill mix</div>
              <Sparkles size={14} className="text-mute-400" />
            </div>
            <div className="h-64 mt-3">
              {distribution.length === 0 ? (
                <div className="h-full grid place-items-center text-mute-400 text-sm">
                  No drills yet — try a module.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={distribution} dataKey="value" innerRadius={50} outerRadius={90} paddingAngle={3}>
                      {distribution.map((d) => (
                        <Cell key={d.name} fill={moduleColors[d.name]} stroke="none" />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ color: '#9A9AA8', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="card p-6 mt-6">
          <div className="text-xs uppercase tracking-[0.18em] text-mute-400">Words learned</div>
          <div className="h-display text-4xl text-cream-100 mt-1 h-mono">{progress?.wordsLearned ?? 0}</div>
          <div className="text-sm text-mute-400 mt-1">+{(progress?.wordsLearned ?? 0) > 0 ? '5' : '0'} this week</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
