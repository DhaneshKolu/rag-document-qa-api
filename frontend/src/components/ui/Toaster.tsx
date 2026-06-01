import { AnimatePresence, motion } from 'framer-motion';

import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

const toneStyles = {
  success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-50',
  error: 'border-rose-500/20 bg-rose-500/10 text-rose-50',
  info: 'border-white/10 bg-white/8 text-slate-100',
};

export function Toaster() {
  const { toasts, dismissToast } = useToast();

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[70] flex w-[min(100vw-2rem,24rem)] flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className={cn('pointer-events-auto rounded-2xl border px-4 py-3 shadow-soft backdrop-blur-xl', toneStyles[toast.tone || 'info'])}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description ? <p className="mt-1 text-sm/6 text-slate-300">{toast.description}</p> : null}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                Close
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}