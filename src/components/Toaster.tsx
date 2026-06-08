import { useUI } from '@/store/ui';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useEffect } from 'react';

export default function Toaster() {
  const { toasts, dismissToast } = useUI();

  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => dismissToast(toasts[0].id), 3500);
    return () => clearTimeout(timer);
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((t) => {
        const Icon = t.tone === 'error' ? AlertTriangle : t.tone === 'info' ? Info : CheckCircle2;
        const accent =
          t.tone === 'error' ? 'text-rose-400' : t.tone === 'info' ? 'text-ko' : 'text-emerald-400';
        return (
          <div
            key={t.id}
            className="card px-4 py-3 flex items-start gap-3 min-w-[280px] max-w-sm animate-in fade-in slide-in-from-bottom-2"
          >
            <Icon size={18} className={accent} />
            <div className="flex-1">
              <div className="text-sm font-medium text-cream-100">{t.title}</div>
              {t.description && <div className="text-xs text-mute-400 mt-0.5">{t.description}</div>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="text-mute-400 hover:text-cream-100">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
