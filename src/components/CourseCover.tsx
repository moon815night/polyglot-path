import type { Lang } from '../../api/types';

const grads: Record<Lang, string> = {
  en: 'linear-gradient(135deg, #FF6B4A 0%, #F5C66A 50%, #FF6B4A 100%)',
  ja: 'linear-gradient(135deg, #E94B6A 0%, #FF8AB4 50%, #E94B6A 100%)',
  ko: 'linear-gradient(135deg, #7C5CFF 0%, #5CD8FF 50%, #7C5CFF 100%)',
};

export default function CourseCover({ lang, className = '' }: { lang: Lang; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{ background: grads[lang] }}
    >
      <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ background: 'radial-gradient(circle at 30% 20%, rgba(255,255,255,0.5), transparent 50%)' }} />
      <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 200 100" preserveAspectRatio="none">
        <path d="M0 80 Q50 40 100 70 T200 50 L200 100 L0 100 Z" fill="rgba(0,0,0,0.35)" />
        <path d="M0 60 Q60 20 120 50 T200 30 L200 100 L0 100 Z" fill="rgba(255,255,255,0.1)" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="h-display text-cream-100 text-3xl drop-shadow-lg tracking-tight">
          {lang === 'en' ? 'Aa' : lang === 'ja' ? 'あ' : '한'}
        </span>
      </div>
    </div>
  );
}
