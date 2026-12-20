import type { StepHighlights } from '@algovision/engine';
import { cn } from '@/lib/cn';

export function getCellHighlightClass(id: string, highlights: StepHighlights): string {
  if (highlights.solutionPath?.includes(id)) {
    return 'border-accent-emerald bg-accent-emerald/20 text-accent-emerald ring-1 ring-accent-emerald/50 font-semibold';
  }
  if (highlights.active?.includes(id)) {
    return 'border-accent-amber bg-accent-amber/20 text-accent-amber ring-1 ring-accent-amber/50 font-semibold';
  }
  if (highlights.updated?.includes(id)) {
    return 'border-accent-cyan bg-accent-cyan/20 text-accent-cyan ring-1 ring-accent-cyan/40 font-semibold';
  }
  if (highlights.comparing?.includes(id)) {
    return 'border-accent-violet bg-accent-violet/20 text-accent-violet font-medium';
  }
  if (highlights.done?.includes(id)) {
    return 'border-accent-blue/35 bg-accent-blue/10 text-text-primary';
  }
  return cn('border-border-subtle bg-bg-tertiary/60 text-text-secondary');
}
