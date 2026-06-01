import { AnimatePresence, motion } from 'framer-motion';
import { Keyboard, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { CommandItem } from '@/types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  commands: CommandItem[];
}

export function CommandPalette({ open, onClose, commands }: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  const filteredCommands = useMemo(
    () => commands.filter((command) => `${command.label} ${command.description}`.toLowerCase().includes(query.toLowerCase())),
    [commands, query],
  );

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ y: 18, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 12, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-2xl"
          >
            <Card className="overflow-hidden border-white/12 bg-ink-900/95 shadow-soft">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-white">Command palette</p>
                  <p className="text-xs text-slate-400">Quick actions and navigation</p>
                </div>
                <Button variant="ghost" size="sm" onClick={onClose} iconLeft={<X className="h-4 w-4" />}>
                  Close
                </Button>
              </div>
              <div className="border-b border-white/10 px-4 py-3">
                <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/6 px-3 py-2">
                  <Keyboard className="h-4 w-4 text-slate-400" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search actions..."
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>
              <div className="max-h-[50vh] overflow-y-auto p-2">
                {filteredCommands.length ? (
                  filteredCommands.map((command) => (
                    <button
                      key={command.id}
                      type="button"
                      onClick={() => {
                        command.action();
                        onClose();
                      }}
                      className="flex w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition hover:bg-white/6"
                    >
                      <div className="mt-0.5 h-2 w-2 rounded-full bg-accent-300 shadow-[0_0_0_4px_rgba(34,176,176,0.12)]" />
                      <div>
                        <p className="text-sm font-medium text-white">{command.label}</p>
                        <p className="mt-1 text-sm text-slate-400">{command.description}</p>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-10 text-center text-sm text-slate-400">No actions match that search.</div>
                )}
              </div>
            </Card>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}