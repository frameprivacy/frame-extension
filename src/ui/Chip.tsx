import type { ReactNode } from 'react';

export function Chip({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'warn' | 'critical';
}) {
  return <span className={`chip chip-${tone}`}>{children}</span>;
}

export function ChipRow({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="chip-row" aria-label={label}>
      {children}
    </div>
  );
}
