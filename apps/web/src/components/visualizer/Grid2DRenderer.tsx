import type { Grid2DVisualState, StepHighlights } from '@algovision/engine';
import { getCellHighlightClass } from './highlightUtils';
import { cn } from '@/lib/cn';

export function Grid2DRenderer({
  state,
  highlights,
}: {
  state: Grid2DVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="w-full overflow-x-auto pb-2">
      <table className="mx-auto border-separate border-spacing-1">
        <thead>
          <tr>
            <th className="px-2 py-1 text-left font-mono text-[11px] font-medium text-text-muted">
              i \ j
            </th>
            {state.colHeaders.map((col, idx) => (
              <th
                key={idx}
                className="min-w-[2.75rem] px-1.5 py-1 text-center font-mono text-[11px] font-medium text-text-muted"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {state.rows.map((row, rIdx) => (
            <tr key={rIdx}>
              <th className="whitespace-nowrap pr-2 text-right font-mono text-[11px] font-medium text-text-muted">
                {state.rowHeaders[rIdx] ?? rIdx}
              </th>
              {row.map((cell) => (
                <td key={cell.id}>
                  <div
                    className={cn(
                      'flex h-10 min-w-[2.75rem] items-center justify-center rounded-md border px-1.5 font-mono text-xs transition-colors duration-150',
                      getCellHighlightClass(cell.id, highlights)
                    )}
                  >
                    {cell.value}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
