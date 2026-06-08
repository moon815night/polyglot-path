import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, User2, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import { useAuth } from '@/store/auth';
import type { Lang } from '../../api/types';

export default function Register() {
  const navigate = useNavigate();
  const { register, loading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [lang, setLang] = useState<Lang>('en');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ email, password, nickname, targetLang: lang });
      navigate('/profile');
    } catch {
      // surfaced via store
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <Navbar />
      <Toaster />
      <div className="absolute -top-40 -left-20 w-[480px] h-[480px] rounded-full bg-en/20 blur-3xl" />
      <div className="absolute top-20 right-0 w-[420px] h-[420px] rounded-full bg-ja/20 blur-3xl" />

      <main className="relative max-w-[1400px] mx-auto px-6 lg:px-10 py-20 grid lg:grid-cols-2 gap-16 items-center">
        <div className="hidden lg:block">
          <div className="chip bg-white/5 border border-white/10 text-mute-400">
            <Sparkles size={12} className="text-gold" />
            New to the studio
          </div>
          <h1 className="h-display text-6xl text-cream-100 mt-6 leading-tight">
            Start a tiny habit,
            <br />
            <span className="text-grad-ko">reap a huge shift.</span>
          </h1>
          <p className="text-mute-400 text-lg mt-6 max-w-md">
            Two minutes today. A whole new language a year from now. We'll tailor the path to your target language.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { l: 'English', c: 'en' as const, n: 'Aa' },
              { l: '日本語', c: 'ja' as const, n: 'あ' },
              { l: '한국어', c: 'ko' as const, n: '한' },
            ].map((card) => (
              <div key={card.l} className={`card p-4 ${lang === card.c ? 'ring-2 ring-white/20' : ''}`}>
                <div className={`h-display text-3xl ${card.c === 'en' ? 'text-en' : card.c === 'ja' ? 'text-ja' : 'text-ko'}`}>
                  {card.n}
                </div>
                <div className="text-sm text-cream-100 mt-2">{card.l}</div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 max-w-md w-full mx-auto"
        >
          <h2 className="h-display text-3xl text-cream-100">Create your account</h2>
          <p className="text-mute-400 text-sm mt-1">Free forever · No credit card · Local-first</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
            <div>
              <label className="text-xs uppercase tracking-[0.18em] text-mute-400">Nickname</label>
              <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus-within:border-white/30">
                <User2 size={16} className="text-mute-400" />
                <input
                  type="text"
                  required
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-cream-100 placeholder:text-mute-400"
                  placeholder="Akira"
                />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.18em] text-mute-400">Email</label>
              <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus-within:border-white/30">
                <Mail size={16} className="text-mute-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-cream-100 placeholder:text-mute-400"
                  placeholder="you@example.com"
                />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.18em] text-mute-400">Password</label>
              <div className="mt-2 flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 focus-within:border-white/30">
                <Lock size={16} className="text-mute-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-cream-100 placeholder:text-mute-400"
                  placeholder="At least 6 characters"
                />
              </div>
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.18em] text-mute-400">Target language</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(['en', 'ja', 'ko'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l)}
                    className={
                      'py-3 rounded-2xl text-sm border transition-all ' +
                      (lang === l
                        ? l === 'en'
                          ? 'bg-en/15 text-en border-en/40'
                          : l === 'ja'
                          ? 'bg-ja/15 text-ja border-ja/40'
                          : 'bg-ko/15 text-ko border-ko/40'
                        : 'bg-white/5 text-mute-400 border-white/10')
                    }
                  >
                    {l === 'en' ? 'English' : l === 'ja' ? '日本語' : '한국어'}
                  </button>
                ))}
              </div>
            </div>
            {error && <div className="text-sm text-rose-400">{error}</div>}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center text-base py-3 disabled:opacity-60"
            >
              {loading ? 'Creating…' : 'Create account'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="text-xs text-mute-400 text-center mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-cream-100 hover:underline">
              Sign in
            </Link>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
