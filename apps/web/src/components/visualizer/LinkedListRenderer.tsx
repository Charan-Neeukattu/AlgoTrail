import { ArrowLeft, ArrowRight, CornerDownLeft } from 'lucide-react';
import type { LinkedListVisualState, StepHighlights } from '@algovision/engine';
import { getCellHighlightClass } from './highlightUtils';
import { cn } from '@/lib/cn';

const PTR_COLORS = {
  blue: 'bg-accent-blue text-white',
  cyan: 'bg-accent-cyan text-slate-950',
  violet: 'bg-accent-violet text-white',
  emerald: 'bg-accent-emerald text-slate-950',
  amber: 'bg-accent-amber text-slate-950',
};

export function LinkedListRenderer({
  state,
  highlights,
}: {
  state: LinkedListVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="w-full overflow-x-auto py-4">
      <div className="flex flex-wrap items-center justify-center gap-2 px-2">
        {state.nodes.map((node, idx) => {
          const ptrs = state.pointers.filter((p) => p.index === node.index);
          const isFirst = idx === 0;
          const isLast = idx === state.nodes.length - 1;
          const nextNode = !isLast ? state.nodes[idx + 1] : undefined;
          const pointsBackFromNext = nextNode?.nextIndex === node.index;
          const pointsForward = node.nextIndex === nextNode?.index;
          const headReversedToNull = isFirst && node.nextIndex === null && state.nodes.length > 1;

          return (
            <div key={node.id} className="flex items-center gap-2">
              {headReversedToNull && (
                <span className="mb-6 font-mono text-xs font-semibold text-accent-emerald">
                  null ←
                </span>
              )}
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    'flex h-12 min-w-[3.25rem] items-center justify-center rounded-lg border px-3 font-mono text-sm transition-colors',
                    getCellHighlightClass(node.id, highlights)
                  )}
                >
                  {node.value}
                </div>
                <span className="font-mono text-[10px] text-text-muted">#{node.index}</span>
                <div className="flex min-h-[1.25rem] flex-wrap justify-center gap-1">
                  {ptrs.map((p) => (
                    <span
                      key={p.name}
                      className={cn(
                        'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                        PTR_COLORS[p.color]
                      )}
                    >
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>

              {!isLast ? (
                pointsBackFromNext ? (
                  <ArrowLeft className="mb-6 h-4 w-4 shrink-0 text-accent-emerald" />
                ) : pointsForward ? (
                  <ArrowRight className="mb-6 h-4 w-4 shrink-0 text-text-muted" />
                ) : (
                  <span className="mb-6 font-mono text-xs text-text-muted" title="Link broken during reversal">
                    ✕
                  </span>
                )
              ) : state.cycleTargetIndex !== undefined && state.cycleTargetIndex !== null ? (
                <span className="mb-6 inline-flex items-center gap-1 rounded border border-accent-amber/40 bg-accent-amber/10 px-2 py-0.5 font-mono text-[11px] text-accent-amber">
                  <CornerDownLeft className="h-3 w-3" /> #{state.cycleTargetIndex}
                </span>
              ) : node.nextIndex === node.index - 1 ? null : (
                <span className="mb-6 font-mono text-xs text-text-muted">→ null</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
