import { useMemo } from 'react';
import { normalizeTrace, type AlgorithmDefinition } from '@algovision/engine';
import { Badge } from '@/components/ui/Badge';

export function ApproachComparisonPanel({
  algorithm,
  parsedInput,
  activeApproachIdx,
  onSelectApproach,
}: {
  algorithm: AlgorithmDefinition;
  parsedInput: Record<string, unknown>;
  activeApproachIdx: number;
  onSelectApproach: (idx: number) => void;
}) {
  const rows = useMemo(
    () =>
      algorithm.approaches.map((app) => {
        const trace = normalizeTrace(app.generateTrace(parsedInput));
        return {
          approach: app,
          metrics: trace.metrics!,
        };
      }),
    [algorithm, parsedInput]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">
          Approach Comparison (Current Input vs. Asymptotic)
        </h3>
        <Badge>{rows.length} {rows.length === 1 ? 'Approach' : 'Approaches'}</Badge>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border-subtle">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border-subtle bg-bg-primary/60 text-text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Approach</th>
              <th className="px-3 py-2 font-medium">Steps</th>
              <th className="px-3 py-2 font-medium">Comparisons</th>
              <th className="px-3 py-2 font-medium">Ops</th>
              <th className="px-3 py-2 font-medium">Theoretical Time</th>
              <th className="px-3 py-2 font-medium">Theoretical Space</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {rows.map(({ approach, metrics }, idx) => (
              <tr
                key={approach.id}
                onClick={() => onSelectApproach(idx)}
                className={
                  idx === activeApproachIdx
                    ? 'cursor-pointer bg-accent-blue/10'
                    : 'cursor-pointer hover:bg-bg-tertiary/40'
                }
              >
                <td className="px-3 py-2.5 font-medium text-text-primary">
                  <div>{approach.name}</div>
                  <div className="text-[10px] text-text-muted">{approach.tier}</div>
                </td>
                <td className="px-3 py-2.5 font-mono">{metrics.totalSteps}</td>
                <td className="px-3 py-2.5 font-mono">{metrics.comparisons}</td>
                <td className="px-3 py-2.5 font-mono">{metrics.operations}</td>
                <td className="px-3 py-2.5 font-mono text-accent-cyan">{approach.timeComplexity}</td>
                <td className="px-3 py-2.5 font-mono text-accent-violet">{approach.spaceComplexity}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] text-text-muted">
        Note: Step, comparison, and operation counts are observed empirically on the current input;
        theoretical Big-O complexities describe asymptotic growth as input size n → ∞.
      </p>
    </div>
  );
}
