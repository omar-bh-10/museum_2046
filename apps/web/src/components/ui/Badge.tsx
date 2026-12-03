import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

const TONES = {
  blue: 'bg-blue-50 text-blue',
  gold: 'bg-gold-50 text-navy',
  navy: 'bg-navy text-white',
  success: 'bg-success/10 text-success',
  danger: 'bg-danger/10 text-danger',
} as const;

export function Badge({ children, tone = 'blue', className }: { children: ReactNode; tone?: keyof typeof TONES; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', TONES[tone], className)}>
      {children}
    </span>
  );
}
