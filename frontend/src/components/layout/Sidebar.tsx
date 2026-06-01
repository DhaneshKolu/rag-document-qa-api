import { FolderOpen, History, Plus, Settings2, Sparkles, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { UploadDropzone } from '@/components/upload/UploadDropzone';
import { UploadFileCard } from '@/components/upload/UploadFileCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/utils/cn';
import { formatRelativeTime } from '@/utils/format';
import type { ChatSession, HealthResponse, UploadedDocument } from '@/types';

interface SidebarProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onUpload: (file: File) => Promise<void> | void;
  onRemove?: (id: string) => void;
  onOpenCommandPalette: () => void;
  onToggleDebug: () => void;
  debugPanelOpen: boolean;
  documents: UploadedDocument[];
  sessions: ChatSession[];
  activeSessionId: string;
  health: HealthResponse | null;
  healthLoading: boolean;
}

export function Sidebar({
  sidebarCollapsed,
  onToggleSidebar,
  onNewChat,
  onSelectChat,
  onUpload,
  onRemove,
  onOpenCommandPalette,
  onToggleDebug,
  debugPanelOpen,
  documents,
  sessions,
  activeSessionId,
  health,
  healthLoading,
}: SidebarProps) {
  const selectedDocuments = documents.slice(0, 4);
  const recentSessions = sessions.slice(0, 6);

  if (sidebarCollapsed) {
    return (
      <div className="flex h-full flex-col items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onToggleSidebar} iconLeft={<PanelLeftOpen className="h-4 w-4" />}>
          Expand
        </Button>
        <Button variant="primary" size="sm" onClick={onNewChat} iconLeft={<Plus className="h-4 w-4" />} />
        <Button variant="secondary" size="sm" onClick={onOpenCommandPalette} iconLeft={<Settings2 className="h-4 w-4" />} />
        <div className="mt-2 flex flex-col gap-2">
          {documents.slice(0, 3).map((document) => (
            <div key={document.id} className="h-2 w-2 rounded-full bg-accent-300" title={document.filename} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      <Card className="overflow-hidden border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-400 to-cyan-300 text-slate-950 shadow-glow">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">RAG PDF QA</p>
                <p className="text-xs text-slate-400">Premium document intelligence</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge className={cn('border', health?.status === 'ok' ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-100' : 'border-white/10 bg-white/6 text-slate-200')}>
                {healthLoading ? 'Checking health' : health?.status === 'ok' ? 'Healthy' : 'Attention needed'}
              </Badge>
              <Badge>{health?.database === 'up' ? 'DB connected' : 'DB offline'}</Badge>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onToggleSidebar} iconLeft={<PanelLeftClose className="h-4 w-4" />}>
            Collapse
          </Button>
        </div>
      </Card>

      <UploadDropzone onFileSelected={onUpload} />

      <Card className="min-h-0 flex-1 overflow-hidden border-white/10 bg-white/[0.04] p-4">
        <SectionHeading
          eyebrow="Documents"
          title="Uploaded PDFs"
          description="Current uploads and ingestion states."
          action={
            <Button variant="ghost" size="sm" onClick={onOpenCommandPalette} iconLeft={<Settings2 className="h-4 w-4" />}>
              Actions
            </Button>
          }
        />
        <div className="mt-4 space-y-3 overflow-y-auto pr-1">
          {selectedDocuments.length ? (
                selectedDocuments.map((document) => (
                  <UploadFileCard key={document.id} document={document} onRemove={onRemove} />
                ))
              ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-4 text-sm text-slate-400">
              No PDFs uploaded yet. Drop one above to start ingesting.
            </div>
          )}
        </div>
      </Card>

      <Card className="min-h-0 border-white/10 bg-white/[0.04] p-4">
        <SectionHeading eyebrow="History" title="Recent conversations" description="Continue where you left off." />
        <div className="mt-4 space-y-2">
          {recentSessions.length ? (
            recentSessions.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => onSelectChat(session.id)}
                className={cn(
                  'w-full rounded-2xl border px-3 py-3 text-left transition hover:border-accent-400/25 hover:bg-accent-400/8',
                  activeSessionId === session.id ? 'border-accent-400/25 bg-accent-400/10' : 'border-white/10 bg-white/5',
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-medium text-white">{session.title}</p>
                  <History className="h-4 w-4 text-slate-500" />
                </div>
                <div className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                  <span>{session.messages.filter((message) => message.role === 'user').length} turns</span>
                  <span>•</span>
                  <span>{formatRelativeTime(session.updatedAt)}</span>
                </div>
              </button>
            ))
          ) : (
            <Skeleton className="h-20 w-full" />
          )}
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Button variant={debugPanelOpen ? 'primary' : 'secondary'} size="sm" onClick={onToggleDebug} iconLeft={<FolderOpen className="h-4 w-4" />}>
            Retrieval debug
          </Button>
          <Button variant="ghost" size="sm" onClick={onNewChat} iconLeft={<Plus className="h-4 w-4" />}>
            New chat
          </Button>
        </div>
      </Card>
    </div>
  );
}