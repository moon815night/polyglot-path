import { Link } from 'react-router-dom';
import { useAuth } from '@/store/auth';

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-10 grid gap-8 md:grid-cols-4 text-sm text-mute-400">
        <div className="md:col-span-2">
          <div className="h-display text-cream-100 text-lg">Polyglot Path</div>
          <p className="mt-2 max-w-md leading-relaxed">
            An immersive multi-language learning studio. English · Japanese · Korean — built for curious minds.
          </p>
        </div>
        <div>
          <div className="text-cream-100 text-xs uppercase tracking-[0.18em] mb-3">Explore</div>
          <ul className="space-y-2">
            <li><Link to="/courses" className="hover:text-cream-100">Courses</Link></li>
            <li><Link to="/learn/words" className="hover:text-cream-100">Daily drills</Link></li>
            <li><Link to="/progress" className="hover:text-cream-100">Progress</Link></li>
            <li><Link to="/community" className="hover:text-cream-100">Community</Link></li>
          </ul>
        </div>
        <div>
          <div className="text-cream-100 text-xs uppercase tracking-[0.18em] mb-3">Studio</div>
          <ul className="space-y-2">
            <li>{user ? user.email : 'demo@polyglot.path'}</li>
            <li>v0.1.0 — Night studio</li>
            <li>© 2026 Polyglot Path</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
