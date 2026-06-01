import { motion } from 'framer-motion';
import { Bot, User } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Markdown } from '@/components/ui/Markdown';
import { SourcePanel } from '@/components/sources/SourcePanel';
import { MessageActions } from './MessageActions';
import { TypingIndicator } from './TypingIndicator';
import type { ChatMessage as ChatMessageType } from '@/types';
import { cn } from '@/utils/cn';
import { formatTimestamp } from '@/utils/format';

interface ChatMessageProps {
  message: ChatMessageType;
  onRegenerate: () => void;
}

export function ChatMessage({ message, onRegenerate }: ChatMessageProps) {
  const [displayContent, setDisplayContent] = useState(message.content);

  useEffect(() => {
    if (message.status !== 'streaming' || !message.content) {
      setDisplayContent(message.content);
      return;
    }

    let frame = 0;
    const fullText = message.content;
    setDisplayContent('');

    const timer = window.setInterval(() => {
      frame += Math.max(1, Math.ceil(fullText.length / 60));
      setDisplayContent(fullText.slice(0, frame));
      if (frame >= fullText.length) {
        window.clearInterval(timer);
      }
    }, 22);

    return () => window.clearInterval(timer);
  }, [message.content, message.status]);

  const isAssistant = message.role === 'assistant';
  const bubbleClassName = isAssistant
    ? 'border-white/10 bg-white/[0.035]'
    : 'border-accent-400/15 bg-accent-400/10';

  const metrics = useMemo(() => {
    if (!message.metrics) return null;

    return [
      { label: 'Retrieved', value: message.metrics.retrievalCount.toString() },
      { label: 'Retrieval', value: `${Math.round(message.metrics.retrievalLatencyMs)}ms` },
      { label: 'LLM', value: `${Math.round(message.metrics.llmLatencyMs)}ms` },
      { label: 'Total', value: `${Math.round(message.metrics.totalLatencyMs)}ms` },
    ];
  }, [message.metrics]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
      className={cn('flex gap-4', isAssistant ? 'items-start' : 'items-start justify-end')}
    >
      {isAssistant ? (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent-400/20 bg-accent-400/10 text-accent-100">
          <Bot className="h-5 w-5" />
        </div>
      ) : null}

      <div className={cn('max-w-4xl flex-1', !isAssistant && 'flex justify-end')}>
        <Card className={cn('overflow-hidden px-4 py-4 sm:px-5 sm:py-5', bubbleClassName)}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge className={cn('border', isAssistant ? 'border-white/10 bg-white/6' : 'border-accent-400/15 bg-accent-400/10 text-accent-50')}>
                {isAssistant ? 'Assistant' : 'You'}
              </Badge>
              <span className="text-xs text-slate-500">{formatTimestamp(message.createdAt)}</span>
            </div>
            {isAssistant ? <MessageActions content={message.content} onRegenerate={onRegenerate} /> : null}
          </div>

          <div className="mt-4">
            {isAssistant ? (
              <div className="prose prose-invert max-w-none">
                {message.status === 'streaming' ? <TypingIndicator /> : null}
                <Markdown>{displayContent || message.content}</Markdown>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-slate-200">
                  <User className="h-4 w-4" />
                </div>
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-100">{message.content}</p>
              </div>
            )}
          </div>

          {metrics ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {metrics.map((metric) => (
                <Badge key={metric.label} className="border-white/10 bg-white/6 text-slate-300">
                  {metric.label}: {metric.value}
                </Badge>
              ))}
            </div>
          ) : null}

          {isAssistant && message.sources?.length ? <SourcePanel sources={message.sources} /> : null}

          {isAssistant && message.debug ? (
            <div className="mt-4 rounded-2xl border border-white/10 bg-ink-900/70 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Retrieval details</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <Badge>Top K {message.debug.top_k}</Badge>
                <Badge>Latency {Math.round(message.debug.retrieval_latency_ms)}ms</Badge>
                <Badge>Chunks {message.debug.chunks.length}</Badge>
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </motion.div>
  );
}