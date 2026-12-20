import React from 'react';
import { cn } from '@/lib/cn';

type BadgeVariant = 'default' | 'blue' | 'violet' | 'cyan' | 'emerald' | 'amber' | 'rose';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-bg-tertiary text-text-secondary border-border-subtle',
  blue: 'bg-accent-blue/10 text-accent-blue border-accent-blue/25',
  violet: 'bg-accent-violet/10 text-accent-violet border-accent-violet/25',
  cyan: 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/25',
  emerald: 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/25',
  amber: 'bg-accent-amber/10 text-accent-amber border-accent-amber/25',
  rose: 'bg-accent-rose/10 text-accent-rose border-accent-rose/25',
};

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tracking-tight',
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

export function difficultyVariant(difficulty: 'Easy' | 'Medium' | 'Hard'): BadgeVariant {
  if (difficulty === 'Easy') return 'emerald';
  if (difficulty === 'Medium') return 'amber';
  return 'rose';
}
