import { cn } from '@/utils/cn';

interface StatusPillProps {
  tone: 'success' | 'error' | 'info' | 'warning';
  children: string;
}

const toneStyles = {
  success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100',
  error: 'border-rose-500/20 bg-rose-500/10 text-rose-100',
  info: 'border-white/10 bg-white/6 text-slate-200',
  warning: 'border-amber-500/20 bg-amber-500/10 text-amber-100',
};

export function StatusPill({ tone, children }: StatusPillProps) {
  return <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium', toneStyles[tone])}>{children}</span>;
}