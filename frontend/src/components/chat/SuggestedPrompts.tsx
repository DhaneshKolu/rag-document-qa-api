import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/Button';

interface SuggestedPromptsProps {
  prompts: string[];
  onSelect: (prompt: string) => void;
}

export function SuggestedPrompts({ prompts, onSelect }: SuggestedPromptsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {prompts.map((prompt) => (
        <Button key={prompt} variant="secondary" size="sm" onClick={() => onSelect(prompt)} iconRight={<ArrowRight className="h-4 w-4" />}>
          {prompt}
        </Button>
      ))}
    </div>
  );
}