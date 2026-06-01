import type { ReactNode } from 'react';

import { Card } from './Card';

interface EmptyPanelProps {
  title: string;
  description: string;
  icon?: ReactNode;
}

export function EmptyPanel({ title, description, icon }: EmptyPanelProps) {
  return (
    <Card className="border-dashed border-white/10 bg-white/[0.03] p-5 text-center">
      {icon ? <div className="mb-3 flex justify-center text-accent-300">{icon}</div> : null}
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
    </Card>
  );
}