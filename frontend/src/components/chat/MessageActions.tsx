import { RotateCcw } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';

interface MessageActionsProps {
  content: string;
  onRegenerate: () => void;
}

export function MessageActions({ content, onRegenerate }: MessageActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <CopyButton text={content} label="Copy response" />
      <Button variant="ghost" size="sm" iconLeft={<RotateCcw className="h-4 w-4" />} onClick={onRegenerate}>
        Regenerate
      </Button>
    </div>
  );
}