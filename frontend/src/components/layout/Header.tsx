import { Menu, Plus, Search, Sparkles } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface HeaderProps {
  title: string;
  subtitle: string;
  healthLabel: string;
  healthTone: 'success' | 'error' | 'info';
  onMenuClick: () => void;
  onNewChat: () => void;
  onToggleSidebar: () => void;
  onOpenCommandPalette: () => void;
}

const healthClasses = {
  success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100',
  error: 'border-rose-500/20 bg-rose-500/10 text-rose-100',
  info: 'border-white/10 bg-white/6 text-slate-200',
};

export function Header({
  title,
  subtitle,
  healthLabel,
  healthTone,
  onMenuClick,
  onNewChat,
  onToggleSidebar,
  onOpenCommandPalette,
}: HeaderProps) {
  return (
    <div className="flex flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3">
        <Button className="lg:hidden" variant="ghost" size="sm" onClick={onMenuClick} iconLeft={<Menu className="h-4 w-4" />}>
          Menu
        </Button>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">{title}</h1>
            <Badge className={cn('border', healthClasses[healthTone])}>{healthLabel}</Badge>
          </div>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">{subtitle}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onOpenCommandPalette} iconLeft={<Search className="h-4 w-4" />}>
          Command palette
        </Button>
        <Button variant="secondary" size="sm" onClick={onToggleSidebar} iconLeft={<Sparkles className="h-4 w-4" />}>
          Sidebar
        </Button>
        <Button variant="primary" size="sm" onClick={onNewChat} iconLeft={<Plus className="h-4 w-4" />}>
          New chat
        </Button>
      </div>
    </div>
  );
}