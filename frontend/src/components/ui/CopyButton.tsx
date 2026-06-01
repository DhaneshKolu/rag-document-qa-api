import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

import { Button } from './Button';

interface CopyButtonProps {
  text: string;
  label?: string;
}

export function CopyButton({ text, label = 'Copy' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Button
      size="sm"
      variant="ghost"
      onClick={copy}
      iconLeft={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      className="text-slate-300 hover:text-white"
    >
      {copied ? 'Copied' : label}
    </Button>
  );
}