import { useState } from 'react';
import { ChevronDown, ChevronUp, FileText } from 'lucide-react';

import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import type { SourceChunk } from '@/types';
import { cn } from '@/utils/cn';
import { getChunkPreview, getPageNumber, scoreToLabel } from '@/utils/format';

interface SourceCardProps {
  source: SourceChunk;
  index: number;
}

export function SourceCard({ source, index }: SourceCardProps) {
  const [open, setOpen] = useState(index === 0);
  const pageNumber = getPageNumber(source.metadata);
  const preview = getChunkPreview(source.content, 220);

  return (
    <Card className="overflow-hidden border-white/10 bg-white/[0.04]">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-start justify-between gap-4 px-4 py-4 text-left transition hover:bg-white/5"
      >
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-400/10 text-xs font-semibold text-accent-100">
            {index + 1}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-white">Page {pageNumber}</p>
              <Badge>{scoreToLabel(source.hybrid_score ?? source.score)}</Badge>
              {typeof source.score === 'number' ? <Badge>Confidence {scoreToLabel(source.score)}</Badge> : null}
            </div>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-300">{preview}</p>
          </div>
        </div>
        <div className="mt-1 text-slate-400">{open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}</div>
      </button>

      {open ? (
        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <Badge className="border-white/10 bg-white/6 text-slate-300">
              <FileText className="mr-1 h-3.5 w-3.5" />
              Source chunk
            </Badge>
            {typeof source.hybrid_score === 'number' ? <Badge>Hybrid {scoreToLabel(source.hybrid_score)}</Badge> : null}
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-200">{source.content}</p>
        </div>
      ) : null}
    </Card>
  );
}