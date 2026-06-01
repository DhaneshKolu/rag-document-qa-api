import { ArrowUpRight, FileSearch2, Layers3, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface ChatEmptyStateProps {
  prompts: string[];
  onPromptSelect: (prompt: string) => void;
  onUploadClick: () => void;
}

export function ChatEmptyState({ prompts, onPromptSelect, onUploadClick }: ChatEmptyStateProps) {
  return (
    <Card className="relative overflow-hidden border-white/10 bg-white/[0.04] p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,176,176,0.16),_transparent_28%),radial-gradient(circle_at_70%_15%,_rgba(255,122,95,0.1),_transparent_18%)]" />
      <div className="relative grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <Badge className="border-accent-400/20 bg-accent-400/10 text-accent-100">
            <Sparkles className="mr-1 h-3.5 w-3.5" />
            Start with a question
          </Badge>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Search, cite, and reason over your PDFs.</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
            Upload a document and ask a question. The backend returns an answer, retrieved evidence, and page-level source context in a format that is easy to inspect.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="primary" size="md" onClick={onUploadClick} iconLeft={<FileSearch2 className="h-4 w-4" />}>
              Upload a PDF
            </Button>
            <Button variant="secondary" size="md" onClick={() => onPromptSelect(prompts[0])} iconRight={<ArrowUpRight className="h-4 w-4" />}>
              Try an example
            </Button>
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            <Badge>Hybrid retrieval</Badge>
            <Badge>Markdown answers</Badge>
            <Badge>Source cards</Badge>
            <Badge>Retrieval debug</Badge>
          </div>
        </div>

        <div className="grid gap-3">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onPromptSelect(prompt)}
              className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left transition hover:border-accent-400/25 hover:bg-accent-400/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-white">{prompt}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-400">Generate a source-backed answer with page references and retrieval metrics.</p>
                </div>
                <Layers3 className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-accent-300" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}