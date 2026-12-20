import type { AlgorithmDefinition } from '@algovision/engine';
import { Badge } from '@/components/ui/Badge';

export function VisualProblemUnderstanding({
  algorithm,
  parsedInput,
}: {
  algorithm: AlgorithmDefinition;
  parsedInput: Record<string, unknown>;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-accent-cyan/30 bg-accent-cyan/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-cyan">
          Visual Problem Setup (Before Solving)
        </span>
        <Badge variant="cyan">Goal: {algorithm.outputFormat}</Badge>
      </div>

      <p className="text-xs leading-relaxed text-text-secondary">{algorithm.visualExplanation}</p>

      {algorithm.id === 'knapsack-01' &&
        Array.isArray(parsedInput.weights) &&
        Array.isArray(parsedInput.values) && (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap gap-2">
              {(parsedInput.weights as number[]).map((w, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-border-strong bg-bg-secondary px-3 py-2 font-mono text-xs"
                >
                  <div className="text-text-muted">Item #{idx + 1}</div>
                  <div className="text-text-primary">
                    w={w}, <span className="text-accent-emerald">v={String((parsedInput.values as number[])[idx])}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="inline-block rounded-md border border-accent-amber/40 bg-accent-amber/10 px-3 py-1 font-mono text-xs text-accent-amber">
              Knapsack Capacity Limit: W = {String(parsedInput.capacity)}
            </div>
          </div>
        )}

      {algorithm.id === 'lcs' &&
        typeof parsedInput.textA === 'string' &&
        typeof parsedInput.textB === 'string' && (
          <div className="space-y-2 pt-1 font-mono text-xs">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-2 text-text-muted">A:</span>
              {parsedInput.textA.split('').map((ch, i) => (
                <span
                  key={i}
                  className="flex h-7 w-7 items-center justify-center rounded border border-border-strong bg-bg-secondary text-text-primary"
                >
                  {ch}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-2 text-text-muted">B:</span>
              {parsedInput.textB.split('').map((ch, i) => (
                <span
                  key={i}
                  className="flex h-7 w-7 items-center justify-center rounded border border-border-strong bg-bg-secondary text-text-primary"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        )}

      {algorithm.id === 'koko-eating-bananas' && Array.isArray(parsedInput.piles) && (
        <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
          {(parsedInput.piles as number[]).map((p, idx) => (
            <span
              key={idx}
              className="rounded border border-border-strong bg-bg-secondary px-2.5 py-1 text-text-primary"
            >
              Pile {idx + 1}: {p} 🍌
            </span>
          ))}
          <span className="rounded border border-accent-violet/40 bg-accent-violet/10 px-2.5 py-1 text-accent-violet">
            Budget: {String(parsedInput.h)} hours
          </span>
        </div>
      )}

      {algorithm.id !== 'knapsack-01' &&
        algorithm.id !== 'lcs' &&
        algorithm.id !== 'koko-eating-bananas' && (
          <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs">
            {Object.entries(parsedInput).map(([k, v]) => (
              <span
                key={k}
                className="rounded border border-border-strong bg-bg-secondary px-2.5 py-1 text-text-primary"
              >
                {k}: {Array.isArray(v) ? `[${v.join(', ')}]` : JSON.stringify(v)}
              </span>
            ))}
          </div>
        )}
    </div>
  );
}
