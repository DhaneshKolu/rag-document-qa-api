import type { ReactNode } from 'react';

import { Card } from '@/components/ui/Card';

interface DebugStatCardProps {
  label: string;
  value: string;
  icon?: ReactNode;
}

export function DebugStatCard({ label, value, icon }: DebugStatCardProps) {
  return (
    <Card className="border-white/10 bg-white/[0.04] p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p>
          <p className="mt-2 text-lg font-semibold text-white">{value}</p>
        </div>
        {icon}
      </div>
    </Card>
  );
}