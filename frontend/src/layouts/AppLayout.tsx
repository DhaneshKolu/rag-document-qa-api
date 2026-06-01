import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/utils/cn';

interface AppLayoutProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  rail?: ReactNode;
  mobileSidebarOpen: boolean;
  onCloseMobileSidebar: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export function AppLayout({
  sidebar,
  header,
  children,
  rail,
  mobileSidebarOpen,
  onCloseMobileSidebar,
  sidebarCollapsed,
  onToggleSidebar,
}: AppLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(34,176,176,0.14),_transparent_32%),radial-gradient(circle_at_90%_0%,_rgba(255,122,95,0.08),_transparent_28%),linear-gradient(180deg,#050816_0%,#070c18_100%)] text-slate-100">
      <div className="pointer-events-none absolute inset-0 grid-overlay opacity-50" />
      <div className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full bg-accent-400/10 blur-3xl animate-pulseGlow" />
      <div className="pointer-events-none absolute right-0 top-32 h-96 w-96 rounded-full bg-coral-500/10 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1920px]">
        <aside className={cn('hidden lg:flex lg:shrink-0', sidebarCollapsed ? 'w-[92px]' : 'w-[348px]')}>
          <div className="flex w-full flex-col border-r border-white/10 bg-ink-950/60 backdrop-blur-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4">
              <Button variant="ghost" size="sm" onClick={onToggleSidebar} iconLeft={sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}>
                {sidebarCollapsed ? '' : 'Collapse'}
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">{sidebar}</div>
          </div>
        </aside>

        <AnimatePresence>
          {mobileSidebarOpen ? (
            <motion.div
              className="fixed inset-0 z-50 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCloseMobileSidebar} />
              <motion.aside
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                className="absolute left-0 top-0 h-full w-[min(88vw,360px)] border-r border-white/10 bg-ink-950/95 p-4 shadow-soft"
              >
                {sidebar}
              </motion.aside>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="border-b border-white/10 bg-ink-950/35 backdrop-blur-2xl">{header}</div>
          <div className="flex min-h-0 flex-1 gap-4 p-4 sm:p-6">
            <div className="flex min-w-0 flex-1 flex-col">{children}</div>
            {rail ? <div className="hidden 2xl:block 2xl:w-[380px]">{rail}</div> : null}
          </div>
        </main>
      </div>
    </div>
  );
}