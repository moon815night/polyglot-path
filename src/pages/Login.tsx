import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Toaster from '@/components/Toaster';
import { useAuth } from '@/store/auth';

export default function Login() {
  const navigate = useNavigate();
  const { login, loading, error } = useAuth();
  const [email, setEmail] = useState('demo@polyglot.path');
  const [password, setPassword] = useState('demo1234');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate('/profile');
    } catch {
      // surfaced via store
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <Navbar />
      <Toaster />
      <div className="absolute -top-40 -left-20 w-[480px] h-[480px] rounded-full bg-ko/20 blur-3xl" />
      <div className="absolute top-20 right-0 w-[420px] h-[420px] rounded-full bg-en/20 blur-3xl" />

      <main className="relative max-w-[1400px] mx-auto px-6 lg:px-10 py-20 grid lg:grid-cols-2 gap-16 items-center">
        <div className="hidden lg:block">
          <div className="chip bg-white/5 border border-white/10 text-mute-400">
            <Sparkles size={12} className="text-gold" />
            Welcome back to the studio
          </div>
          <h1 className="h-display text-6xl text-cream-100 mt-6 leading-tight">
            Pick up where
            <br />
            <span className="text-grad-ja">you left off.</span>
          </h1>
          <p className="text-mute-400 text-lg mt-6 max-w-md">
            Continue your streak, open today's recommended drill, and meet the community on the other side.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { label: 'Streak', value: '7 days' },
              { label: 'XP', value: '1,240' },
              { label: 'Words', value: '47' },
            ].map((s) => (
              <div key={s.label} className="card p-4">
                <div className="text-xs uppercase tracking-[0.2em] text-mute-400">{s.label}</div>
                <div className="h-display text-2xl text-cream-100 mt-1">{s.value}</div>
              </div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 max-w-md w-full mx-auto"
        >
          <h2 className="h-display text-3xl text-cream-100">Sign in</h2>
          <p className="text-mute-400 text-sm mt-1">Use the demo account or your own credentials.</p>

          <form onSubmit={submit} className="mt-8 space-y-4">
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
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent flex-1 outline-none text-cream-100 placeholder:text-mute-400"
                  placeholder="••••••••"
                />
              </div>
            </div>
            {error && <div className="text-sm text-rose-400">{error}</div>}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center text-base py-3 disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs text-mute-400">
            <div className="h-px flex-1 bg-white/10" />
            <span>or</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <Link to="/register" className="btn-ghost w-full justify-center">
            Create new account
          </Link>
          <div className="text-xs text-mute-400 text-center mt-4">
            Demo: <span className="h-mono text-cream-100">demo@polyglot.path / demo1234</span>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
