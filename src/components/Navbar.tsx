import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, BookOpen, Sparkles, BarChart3, Users, Trophy, User2, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/store/auth';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', label: 'Discover', icon: Home },
  { to: '/courses', label: 'Courses', icon: BookOpen },
  { to: '/learn/words', label: 'Learn', icon: Sparkles },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/profile', label: 'Profile', icon: User2 },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-ink-900/60 border-b border-white/5">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-en via-ja to-ko p-[1.5px]">
            <div className="w-full h-full rounded-[10px] bg-ink-900 flex items-center justify-center">
              <span className="h-display text-base text-cream-100">P</span>
            </div>
          </div>
          <div className="leading-none">
            <div className="h-display text-base text-cream-100">Polyglot Path</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-mute-400 mt-0.5">learn · drift · speak</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm transition-all',
                  active
                    ? 'bg-white/10 text-cream-100 shadow-soft'
                    : 'text-mute-400 hover:text-cream-100 hover:bg-white/5',
                )}
              >
                <Icon size={15} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden md:flex items-center gap-3 pl-3 pr-1 py-1 rounded-2xl bg-white/5 border border-white/5">
              <div
                className="w-7 h-7 rounded-full grid place-items-center text-[11px] font-semibold text-ink-900"
                style={{ background: user.avatarColor }}
              >
                {user.nickname.slice(0, 1).toUpperCase()}
              </div>
              <div className="leading-tight">
                <div className="text-xs text-cream-100">{user.nickname}</div>
                <div className="text-[10px] text-mute-400">Lv {user.level} · {user.xp} XP</div>
              </div>
              <button
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="p-1.5 rounded-lg text-mute-400 hover:text-cream-100 hover:bg-white/10"
                aria-label="Logout"
              >
                <LogOut size={14} />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/login" className="btn-ghost">Sign in</Link>
              <Link to="/register" className="btn-primary">Start free</Link>
            </div>
          )}

          <button
            className="md:hidden p-2 rounded-lg text-cream-100 bg-white/5 border border-white/10"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-white/5 bg-ink-900/95 backdrop-blur-xl">
          <div className="px-4 py-3 flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm',
                    active ? 'bg-white/10 text-cream-100' : 'text-mute-400',
                  )}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
            <div className="h-px bg-white/5 my-2" />
            {user ? (
              <button
                onClick={async () => {
                  setOpen(false);
                  await logout();
                  navigate('/');
                }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-mute-400"
              >
                <LogOut size={16} /> Sign out
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="btn-ghost w-full">Sign in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full">Start free</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
