import { forwardRef, useRef } from 'react';
import { ArrowUp, Paperclip, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/utils/cn';

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => Promise<void> | void;
  onUpload: (file: File) => Promise<void> | void;
  isSubmitting: boolean;
}

export const ChatComposer = forwardRef<HTMLTextAreaElement, ChatComposerProps>(function ChatComposer(
  { value, onChange, onSubmit, onUpload, isSubmitting },
  ref,
) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <Card className="overflow-hidden border-white/10 bg-white/[0.035] p-3 sm:p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-400/15 to-cyan-300/10 text-accent-300">
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative rounded-[1.5rem] border border-white/10 bg-ink-900/70 px-3 py-3 shadow-soft transition focus-within:border-accent-400/30 focus-within:shadow-glow">
            <textarea
              ref={ref}
              rows={3}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={async (event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  await onSubmit(value);
                }
              }}
              placeholder="Ask a question about your uploaded PDFs..."
              className={cn(
                'min-h-[88px] w-full resize-none bg-transparent text-sm leading-6 text-white outline-none placeholder:text-slate-500',
                'scrollbar-thin',
              )}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()} iconLeft={<Paperclip className="h-4 w-4" />}>
                Attach PDF
              </Button>
              <p className="text-xs text-slate-500">Shift + Enter for a new line</p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => void onSubmit(value)}
              disabled={isSubmitting || !value.trim()}
              iconRight={<ArrowUp className="h-4 w-4" />}
            >
              {isSubmitting ? 'Processing' : 'Ask'}
            </Button>
          </div>
        </div>
      </div>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (file) {
            await onUpload(file);
          }
          event.target.value = '';
        }}
      />
    </Card>
  );
});