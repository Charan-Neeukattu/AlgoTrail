import { motion } from 'framer-motion';
import type { Grid1DVisualState, StepHighlights } from '@algovision/engine';
import { getCellHighlightClass } from './highlightUtils';
import { cn } from '@/lib/cn';

export function Grid1DRenderer({
  state,
  highlights,
}: {
  state: Grid1DVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5 p-2">
      {state.cells.map((cell) => (
        <motion.div
          key={cell.id}
          layout
          transition={{ duration: 0.18 }}
          className="flex flex-col items-center gap-1"
        >
          <div
            className={cn(
              'flex h-12 min-w-[3rem] items-center justify-center rounded-lg border px-2.5 font-mono text-sm transition-colors',
              getCellHighlightClass(cell.id, highlights)
            )}
          >
            {cell.value}
          </div>
          <span className="font-mono text-[11px] text-text-muted">{cell.label}</span>
        </motion.div>
      ))}
    </div>
  );
}
