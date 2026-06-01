import { useState } from 'react';
import { ChevronDown, ChevronRight, TimerReset, X } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Tag } from '@/components/ui/Tag';
import type { RetrievalDebugResponse } from '@/types';
import { formatDuration, getChunkPreview, getPageNumber, scoreToLabel } from '@/utils/format';
import { cn } from '@/utils/cn';

interface RetrievalDebugPanelProps {
  open: boolean;
  onClose: () => void;
  onRunDebug: (question: string) => Promise<void> | void;
  debugResult: RetrievalDebugResponse | null;
  activeQuestion: string;
  onClear: () => void;
}

export function RetrievalDebugPanel({ open, onClose, onRunDebug, debugResult, activeQuestion, onClear }: RetrievalDebugPanelProps) {
  const [expanded, setExpanded] = useState(false);

  if (!open) {
    return (
      <Card className="border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">Retrieval debug</p>
            <p className="mt-1 text-sm text-slate-400">Open the panel to inspect scores, latency, and retrieved chunks.</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onClose} iconLeft={<ChevronRight className="h-4 w-4" />}>
            Open
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="h-full border-white/10 bg-white/[0.04] p-4">
      <div className="flex h-full flex-col gap-4">
        <SectionHeading
          eyebrow="Engineering"
          title="Retrieval debug panel"
          description="Demonstrates the hybrid search path, ranking signals, and latency breakdown."
          action={
            <Button variant="ghost" size="sm" onClick={onClose} iconLeft={<X className="h-4 w-4" />}>
              Close
            </Button>
          }
        />

        <div className="space-y-3 rounded-2xl border border-white/10 bg-ink-900/70 p-4">
          <Tag>Question</Tag>
          <p className="mt-2 text-sm leading-6 text-slate-200">{activeQuestion || 'Ask a question to inspect retrieval details.'}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" size="sm" onClick={() => void onRunDebug(activeQuestion)} disabled={!activeQuestion} iconLeft={<TimerReset className="h-4 w-4" />}>
              Run debug
            </Button>
            <Button variant="ghost" size="sm" onClick={onClear}>
              Clear
            </Button>
          </div>
        </div>

        {debugResult ? (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Top K</p>
                <p className="mt-2 text-lg font-semibold text-white">{debugResult.top_k}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Retrieval</p>
                <p className="mt-2 text-lg font-semibold text-white">{formatDuration(debugResult.retrieval_latency_ms)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Chunks</p>
                <p className="mt-2 text-lg font-semibold text-white">{debugResult.chunks.length}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
              <button type="button" onClick={() => setExpanded((current) => !current)} className="flex w-full items-center justify-between gap-3 text-left">
                <div>
                  <p className="text-sm font-semibold text-white">Retrieved chunks</p>
                  <p className="mt-1 text-sm text-slate-400">Inspect the rank, score, and preview for each chunk.</p>
                </div>
                <ChevronDown className={cn('h-4 w-4 text-slate-400 transition', expanded && 'rotate-180')} />
              </button>
              {expanded ? (
                <div className="mt-3 space-y-3">
                  {debugResult.chunks.map((chunk, index) => (
                    <div key={`${getPageNumber(chunk.metadata)}-${index}`} className="rounded-2xl border border-white/10 bg-ink-900/70 p-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge>Rank {index + 1}</Badge>
                        <Badge>Page {getPageNumber(chunk.metadata)}</Badge>
                        {typeof chunk.score === 'number' ? <Badge>Score {scoreToLabel(chunk.score)}</Badge> : null}
                        {typeof chunk.hybrid_score === 'number' ? <Badge>Hybrid {scoreToLabel(chunk.hybrid_score)}</Badge> : null}
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-200">{getChunkPreview(chunk.content, 260)}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        )}
      </div>
    </Card>
  );
}