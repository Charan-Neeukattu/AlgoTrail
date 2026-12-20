import type { StackQueueVisualState, StepHighlights } from '@algovision/engine';
import { getCellHighlightClass } from './highlightUtils';
import { cn } from '@/lib/cn';

export function StackQueueRenderer({
  state,
  highlights,
}: {
  state: StackQueueVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <div>
        <p className="mb-2 text-center font-mono text-xs uppercase tracking-wider text-text-muted">
          Input Stream
        </p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {state.inputTokens.map((tok) => (
            <div
              key={tok.id}
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-md border font-mono text-sm transition-colors',
                tok.active
                  ? 'border-accent-amber bg-accent-amber/20 text-accent-amber font-semibold'
                  : tok.processed
                  ? 'border-accent-blue/30 bg-accent-blue/10 text-text-muted'
                  : 'border-border-subtle bg-bg-tertiary text-text-primary'
              )}
            >
              {tok.label}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-center font-mono text-xs uppercase tracking-wider text-text-muted">
          {state.mode === 'stack' ? 'LIFO Stack (Top ↑)' : 'FIFO Queue'}
        </p>
        <div className="mx-auto flex min-h-[140px] max-w-[160px] flex-col-reverse items-center justify-start gap-1.5 rounded-lg border border-dashed border-border-strong bg-bg-primary/40 p-3">
          {state.structure.length === 0 ? (
            <span className="my-auto font-mono text-xs text-text-muted">Empty</span>
          ) : (
            state.structure.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex h-9 w-full items-center justify-center rounded-md border font-mono text-sm',
                  getCellHighlightClass(item.id, highlights)
                )}
              >
                {item.label}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
