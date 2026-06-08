import type { Lang } from '../../api/types';
import { cn } from '@/lib/utils';

const config: Record<Lang, { label: string; color: string; bg: string; emoji: string }> = {
  en: { label: 'English', color: 'text-en', bg: 'bg-en/10', emoji: 'EN' },
  ja: { label: '日本語', color: 'text-ja', bg: 'bg-ja/10', emoji: 'JA' },
  ko: { label: '한국어', color: 'text-ko', bg: 'bg-ko/10', emoji: 'KO' },
};

export default function LangBadge({ lang, className }: { lang: Lang; className?: string }) {
  const c = config[lang];
  return (
    <span className={cn('chip border border-white/10', c.bg, c.color, className)}>
      <span className="h-mono text-[10px]">{c.emoji}</span>
      {c.label}
    </span>
  );
}
