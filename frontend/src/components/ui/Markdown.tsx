import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { cn } from '@/utils/cn';

interface MarkdownProps {
  children: string;
  className?: string;
}

export function Markdown({ children, className }: MarkdownProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      className={cn('prose prose-invert max-w-none prose-p:leading-7 prose-li:leading-7', className)}
      components={{
        a: ({ children, ...props }) => (
          <a {...props} className="text-accent-300 underline decoration-accent-400/40 underline-offset-4 hover:text-accent-200">
            {children}
          </a>
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-2 border-accent-400/35 pl-4 text-slate-300">{children}</blockquote>
        ),
        code: ({ className, children, ...props }) => {
          const isBlock = className?.includes('language-');
          if (isBlock) {
            return (
              <code
                {...props}
                className="block overflow-x-auto rounded-2xl border border-white/10 bg-black/40 p-4 font-mono text-sm text-slate-100"
              >
                {children}
              </code>
            );
          }

          return (
            <code {...props} className="rounded-md bg-white/8 px-1.5 py-0.5 font-mono text-sm text-accent-100">
              {children}
            </code>
          );
        },
        h1: ({ children }) => <h1 className="text-2xl font-semibold text-white">{children}</h1>,
        h2: ({ children }) => <h2 className="text-xl font-semibold text-white">{children}</h2>,
        h3: ({ children }) => <h3 className="text-lg font-semibold text-white">{children}</h3>,
        ul: ({ children }) => <ul className="space-y-2 pl-5">{children}</ul>,
        ol: ({ children }) => <ol className="space-y-2 pl-5">{children}</ol>,
        li: ({ children }) => <li className="marker:text-accent-300">{children}</li>,
        p: ({ children }) => <p className="text-slate-200">{children}</p>,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}