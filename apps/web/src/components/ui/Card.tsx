import React from 'react';
import { cn } from '@/lib/cn';

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-xl border border-border-subtle bg-bg-secondary shadow-sm',
        className
      )}
    >
      {children}
    </div>
  );
}
