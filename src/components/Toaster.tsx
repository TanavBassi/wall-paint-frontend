import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { dismissToast, useToasts } from '../lib/toast';

export function Toaster() {
  const toasts = useToasts();
  return (
    <div
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
    >
      {toasts.map(({ id, tone, text }) => (
        <div
          key={id}
          role={tone === 'error' ? 'alert' : 'status'}
          className="glass rounded-control flex items-start gap-3 bg-white/90 p-3.5"
        >
          {tone === 'error' ? (
            <CircleAlert size={20} className="text-danger shrink-0" />
          ) : (
            <CircleCheck size={20} className="shrink-0 text-emerald-700" />
          )}
          <p className="flex-1 text-sm">{text}</p>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => dismissToast(id)}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
