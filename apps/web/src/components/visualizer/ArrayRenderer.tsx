import { motion } from 'framer-motion';
import type { ArrayVisualState, StepHighlights } from '@algovision/engine';
import { getCellHighlightClass } from './highlightUtils';
import { cn } from '@/lib/cn';

const POINTER_COLORS = {
  blue: 'bg-accent-blue text-white',
  cyan: 'bg-accent-cyan text-slate-950',
  violet: 'bg-accent-violet text-white',
  emerald: 'bg-accent-emerald text-slate-950',
  amber: 'bg-accent-amber text-slate-950',
};

export function ArrayRenderer({
  state,
  highlights,
}: {
  state: ArrayVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="w-full overflow-x-auto py-3">
      {state.range && (
        <div className="mb-3 flex justify-center">
          <span className="rounded-full border border-accent-blue/30 bg-accent-blue/10 px-3 py-0.5 font-mono text-xs text-accent-blue">
            {state.range.label ?? 'Range'}: [{state.range.start} .. {state.range.end}]
          </span>
        </div>
      )}
      <div className="flex flex-wrap items-start justify-center gap-2 px-2">
        {state.items.map((item) => {
          const itemPointers = state.pointers.filter((p) => p.index === item.index);
          const inRange =
            state.range && item.index >= state.range.start && item.index <= state.range.end;

          return (
            <motion.div
              key={item.id}
              layout
              transition={{ duration: 0.15 }}
              className="flex flex-col items-center gap-1.5"
            >
              <div
                className={cn(
                  'flex h-12 min-w-[3rem] items-center justify-center rounded-lg border px-2.5 font-mono text-sm transition-colors',
                  getCellHighlightClass(item.id, highlights),
                  inRange && 'ring-1 ring-accent-blue/25'
                )}
              >
                {item.value}
              </div>
              <span className="font-mono text-[11px] text-text-muted">[{item.index}]</span>
              <div className="flex min-h-[1.25rem] flex-wrap justify-center gap-1">
                {itemPointers.map((ptr) => (
                  <span
                    key={ptr.name}
                    className={cn(
                      'rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold',
                      POINTER_COLORS[ptr.color]
                    )}
                  >
                    {ptr.name}
                  </span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
