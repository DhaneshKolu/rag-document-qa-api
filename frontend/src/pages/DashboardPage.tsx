import { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, FileText, Layers3 } from 'lucide-react';

import { AppLayout } from '@/layouts/AppLayout';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { CommandPalette } from '@/components/command/CommandPalette';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { ChatEmptyState } from '@/components/chat/ChatEmptyState';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { RetrievalDebugPanel } from '@/components/sources/RetrievalDebugPanel';
import { Skeleton } from '@/components/ui/Skeleton';
import { checkHealth, debugRetrieval } from '@/services/api';
import { useDashboard } from '@/hooks/useDashboard';
import { useToast } from '@/hooks/useToast';
import type { HealthResponse } from '@/types';

const EXAMPLE_PROMPTS = [
  'Summarize the most important points from this PDF.',
  'Which page supports the answer best?',
  'List the key metrics with source references.',
  'What does the document say about deployment?',
];

function healthTone(status?: HealthResponse | null) {
  if (!status) return 'info' as const;
  if (status.status === 'ok' && status.database === 'up') return 'success' as const;
  if (status.database === 'down') return 'error' as const;
  return 'info' as const;
}

export function DashboardPage() {
  const {
    sessions,
    documents,
    activeSession,
    activeSessionId,
    sidebarCollapsed,
    debugPanelOpen,
    debugResult,
    currentQuestion,
    isThinking,
    setCurrentQuestion,
    toggleSidebar,
    setSidebarCollapsed,
    activateSession,
    createSession,
    clearDebug,
    sendQuestion,
    regenerateLastAnswer,
    uploadDocument,
    removeDocument,
    setDebugResult,
    setDebugPanelOpen,
  } = useDashboard();
  const { toast } = useToast();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    void checkHealth()
      .then((response) => setHealth(response))
      .catch(() => setHealth({ status: 'degraded', database: 'down', checks: { app: 'up', database: 'down' } }))
      .finally(() => setHealthLoading(false));
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k';
      if (isShortcut) {
        event.preventDefault();
        setCommandPaletteOpen((current) => !current);
      }

      if (event.key === 'Escape') {
        setCommandPaletteOpen(false);
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeSession.messages.length, activeSessionId]);

  const handleAsk = async (question: string) => {
    try {
      await sendQuestion(question);
      toast({
        title: 'Answer generated',
        description: 'The response is now attached with sources and metrics.',
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Query failed',
        description: error instanceof Error ? error.message : 'The backend could not complete the request.',
        tone: 'error',
      });
    }
  };

  const handleUpload = async (file: File) => {
    try {
      const result = await uploadDocument(file);
      createSession(`Upload: ${result.filename}`, {
        starterMessage: `Uploaded ${result.filename}. Ask me anything about it.`,
        followUps: [
          'What is this document about?',
          'Summarize the key points from the upload',
          'Show the best supporting page references',
        ],
      });
      toast({
        title: 'PDF uploaded',
        description: `${result.filename} was accepted for ingestion.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : 'The file could not be uploaded.',
        tone: 'error',
      });
    }
  };

  const commands = useMemo(
    () => [
      {
        id: 'new-chat',
        label: 'New chat',
        description: 'Create a clean conversation for a new document or topic.',
        action: () =>
          createSession('New conversation', {
            starterMessage: 'Upload a PDF to begin, or ask a question about an existing one.',
          }),
      },
      {
        id: 'toggle-sidebar',
        label: 'Toggle sidebar',
        description: 'Collapse or expand the documents and history rail.',
        action: () => setSidebarCollapsed((current) => !current),
      },
      {
        id: 'toggle-debug',
        label: 'Toggle retrieval debug',
        description: 'Inspect retrieval scores and chunk-level behavior.',
        action: () => setDebugPanelOpen((current) => !current),
      },
      {
        id: 'focus-composer',
        label: 'Focus question box',
        description: 'Jump straight to the query composer.',
        action: () => composerRef.current?.focus(),
      },
    ],
    [createSession, setDebugPanelOpen, setSidebarCollapsed],
  );

  const lastAnswer = [...activeSession.messages].reverse().find((message) => message.role === 'assistant' && message.status !== 'error');
  const hasConversation = activeSession.messages.some((message) => message.role === 'user');
  const isEmptyState = activeSession.id === 'welcome' && !hasConversation && documents.length === 0;

  const openUploadPicker = () => {
    uploadInputRef.current?.click();
  };

  const sidebar = (
    <Sidebar
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={toggleSidebar}
      onNewChat={() => {
        createSession('New conversation', {
          starterMessage: 'Upload a PDF to begin, or ask a question about an existing one.',
        });
        setMobileSidebarOpen(false);
      }}
      onSelectChat={(sessionId) => {
        activateSession(sessionId);
        setMobileSidebarOpen(false);
      }}
      onUpload={handleUpload}
      onOpenCommandPalette={() => setCommandPaletteOpen(true)}
      onToggleDebug={() => setDebugPanelOpen((current) => !current)}
      debugPanelOpen={debugPanelOpen}
      documents={documents}
      sessions={sessions}
      activeSessionId={activeSessionId}
      onRemove={removeDocument}
      health={health}
      healthLoading={healthLoading}
    />
  );

  return (
    <>
      <input
        ref={uploadInputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          try {
            if (file) {
              await handleUpload(file);
            }
          } finally {
            event.target.value = '';
          }
        }}
      />
      <AppLayout
        sidebar={sidebar}
        header={
          <Header
            title={activeSession.title}
            subtitle="Premium PDF Q&A workspace with hybrid retrieval, source cards, and a retrieval debug rail."
            healthLabel={healthLoading ? 'Checking system' : health?.status === 'ok' ? 'System ready' : 'Degraded'}
            healthTone={healthTone(health)}
            onMenuClick={() => setMobileSidebarOpen(true)}
            onNewChat={() => createSession('New conversation')}
            onToggleSidebar={toggleSidebar}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          />
        }
        rail={
          <RetrievalDebugPanel
            open={debugPanelOpen}
            onClose={() => setDebugPanelOpen(false)}
            onRunDebug={async (question) => {
              try {
                const result = await debugRetrieval(question, 10);
                setDebugResult(result);
              } catch (error) {
                toast({
                  title: 'Debug retrieval failed',
                  description: error instanceof Error ? error.message : 'Unable to load retrieval diagnostics.',
                  tone: 'error',
                });
              }
            }}
            debugResult={debugResult}
            activeQuestion={activeSession.lastQuestion || lastAnswer?.content || ''}
            onClear={clearDebug}
          />
        }
        mobileSidebarOpen={mobileSidebarOpen}
        onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={toggleSidebar}
      >
        <div className="flex min-h-[calc(100vh-10rem)] min-w-0 flex-1 flex-col gap-4">
          <Card className="relative overflow-hidden border-white/10 bg-white/[0.04] p-4 sm:p-6">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-400/60 to-transparent" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-300/80">Workspace</p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">Ask questions across your PDFs</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
                Upload a document, ask a precise question, then inspect the answer with source-level evidence and retrieval diagnostics.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-white/10 bg-white/6 text-slate-200">
                <Layers3 className="mr-1 h-3.5 w-3.5 text-accent-300" />
                Hybrid retrieval
              </Badge>
              <Badge className="border-white/10 bg-white/6 text-slate-200">
                <FileText className="mr-1 h-3.5 w-3.5 text-accent-300" />
                Source-backed answers
              </Badge>
              <Badge className="border-white/10 bg-white/6 text-slate-200">
                <Bot className="mr-1 h-3.5 w-3.5 text-accent-300" />
                LLM response
              </Badge>
            </div>
          </div>
        </Card>

          {isEmptyState ? (
            <ChatEmptyState
              prompts={EXAMPLE_PROMPTS}
              onPromptSelect={(prompt) => void handleAsk(prompt)}
              onUploadClick={openUploadPicker}
            />
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-4">
              <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                {activeSession.messages.map((message) => (
                  <ChatMessage key={message.id} message={message} onRegenerate={() => void regenerateLastAnswer()} />
                ))}
                {isThinking ? (
                  <Card className="max-w-3xl border-white/10 bg-white/[0.04] px-5 py-4">
                    <div className="flex items-center gap-3 text-sm text-slate-300">
                      <div className="h-3 w-3 rounded-full bg-accent-300 shadow-[0_0_0_6px_rgba(34,176,176,0.08)] animate-pulse" />
                      Thinking through your document and ranking the best evidence...
                    </div>
                    <div className="mt-4 space-y-2">
                      <Skeleton className="h-3 w-full max-w-xl" />
                      <Skeleton className="h-3 w-[85%]" />
                      <Skeleton className="h-3 w-[72%]" />
                    </div>
                  </Card>
                ) : null}
                <div ref={messageEndRef} />
              </div>

              <Card className="sticky bottom-0 z-10 border-white/10 bg-ink-950/70 p-3 backdrop-blur-2xl sm:p-4">
                <ChatComposer
                  value={currentQuestion}
                  onChange={setCurrentQuestion}
                  onSubmit={handleAsk}
                  onUpload={handleUpload}
                  isSubmitting={isThinking}
                  ref={composerRef}
                />
                {activeSession.followUps.length ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="uppercase tracking-[0.2em] text-slate-500">Suggested</span>
                    {activeSession.followUps.map((followUp) => (
                      <button
                        key={followUp}
                        type="button"
                        onClick={() => void handleAsk(followUp)}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-slate-300 transition hover:border-accent-400/30 hover:bg-accent-400/10 hover:text-white"
                      >
                        {followUp}
                      </button>
                    ))}
                  </div>
                ) : null}
              </Card>
            </div>
          )}
        </div>

        <CommandPalette open={commandPaletteOpen} onClose={() => setCommandPaletteOpen(false)} commands={commands} />
      </AppLayout>
    </>
  );
}