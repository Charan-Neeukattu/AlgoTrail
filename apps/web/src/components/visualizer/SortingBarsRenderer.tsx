import { motion } from 'framer-motion';
import type { ArrayVisualState, StepHighlights } from '@algovision/engine';
import { getCellHighlightClass } from './highlightUtils';
import { cn } from '@/lib/cn';

export function SortingBarsRenderer({
  state,
  highlights,
}: {
  state: ArrayVisualState;
  highlights: StepHighlights;
}) {
  const numericVals = state.items.map((i) => Number(i.value));
  const maxVal = Math.max(1, ...numericVals.map((v) => Math.abs(v)));

  return (
    <div className="w-full py-2">
      <div className="flex h-44 items-end justify-center gap-2 px-2">
        {state.items.map((item) => {
          const val = Number(item.value);
          const pct = Math.max(14, Math.round((Math.abs(val) / maxVal) * 100));
          const ptrs = state.pointers.filter((p) => p.index === item.index);
          return (
            <motion.div
              key={item.id}
              layout
              transition={{ duration: 0.16 }}
              className="flex h-full min-w-[2.4rem] max-w-[3.4rem] flex-1 flex-col items-center justify-end gap-1"
            >
              <span className="font-mono text-[11px] font-semibold text-text-primary">{item.value}</span>
              <div
                style={{ height: `${pct}%` }}
                className={cn(
                  'w-full rounded-t-md border transition-colors',
                  getCellHighlightClass(item.id, highlights)
                )}
              />
              <span className="font-mono text-[10px] text-text-muted">[{item.index}]</span>
              <div className="flex min-h-[1rem] gap-0.5">
                {ptrs.map((p) => (
                  <span
                    key={p.name}
                    className="rounded bg-accent-blue px-1 font-mono text-[9px] font-semibold text-white"
                  >
                    {p.name}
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
