import { CheckCircle2, Clock3, FileWarning, Loader2, Trash2 } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { UploadedDocument } from '@/types';
import { cn } from '@/utils/cn';
import { formatBytes, formatRelativeTime } from '@/utils/format';

interface UploadFileCardProps {
  document: UploadedDocument;
  onRemove?: (id: string) => void;
}

const statusMeta = {
  queued: { label: 'Queued', icon: Clock3, className: 'text-amber-100 border-amber-500/20 bg-amber-500/10' },
  processing: { label: 'Processing', icon: Loader2, className: 'text-accent-100 border-accent-500/20 bg-accent-500/10' },
  completed: { label: 'Ready', icon: CheckCircle2, className: 'text-emerald-100 border-emerald-500/20 bg-emerald-500/10' },
  failed: { label: 'Failed', icon: FileWarning, className: 'text-rose-100 border-rose-500/20 bg-rose-500/10' },
};

export function UploadFileCard({ document, onRemove }: UploadFileCardProps) {
  const meta = statusMeta[document.status];
  const Icon = meta.icon;

  return (
    <Card className="overflow-hidden border-white/10 bg-white/[0.035] p-3">
      <div className="flex items-start gap-3">
        <div className="ml-auto">
          <button
            type="button"
            aria-label={`Remove ${document.filename}`}
            onClick={() => onRemove?.(document.id)}
            className="text-slate-400 hover:text-rose-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className={cn('mt-1 flex h-10 w-10 items-center justify-center rounded-2xl border', meta.className)}>
          <Icon className={cn('h-4 w-4', document.status === 'processing' && 'animate-spin')} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="truncate text-sm font-semibold text-white">{document.filename}</p>
              <p className="mt-1 text-xs text-slate-400">{formatBytes(document.size)} • {formatRelativeTime(document.uploadedAt)}</p>
            </div>
            <Badge className={cn('shrink-0', meta.className)}>{meta.label}</Badge>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/8">
            <div className="h-full rounded-full bg-gradient-to-r from-accent-400 to-cyan-300 transition-all" style={{ width: `${document.progress}%` }} />
          </div>
          {document.error ? <p className="mt-2 text-xs leading-5 text-rose-200">{document.error}</p> : null}
        </div>
      </div>
    </Card>
  );
}