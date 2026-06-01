import { Layers3 } from 'lucide-react';

import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { SourceChunk } from '@/types';
import { SourceCard } from './SourceCard';

interface SourcePanelProps {
  sources: SourceChunk[];
}

export function SourcePanel({ sources }: SourcePanelProps) {
  if (!sources.length) {
    return null;
  }

  return (
    <Card className="mt-4 border-white/10 bg-white/[0.03] p-4">
      <SectionHeading
        eyebrow="Sources"
        title="Evidence behind the answer"
        description="Click a source to inspect the page, similarity score, and chunk preview."
        action={<Layers3 className="h-4 w-4 text-accent-300" />}
      />
      <div className="mt-4 space-y-3">
        {sources.map((source, index) => (
          <SourceCard key={`${source.metadata.source ?? 'source'}-${index}`} source={source} index={index} />
        ))}
      </div>
    </Card>
  );
}