import { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';
import { getAlgorithmById, normalizeTrace } from '@algovision/engine';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

const THEORETICAL_CURVES: Array<{
  label: string;
  color: string;
  fn: (n: number) => number;
}> = [
  { label: 'O(1)', color: '#10b981', fn: () => 1 },
  { label: 'O(log n)', color: '#06b6d4', fn: (n) => Math.max(1, Math.log2(n)) },
  { label: 'O(n)', color: '#3b82f6', fn: (n) => n },
  { label: 'O(n log n)', color: '#8b5cf6', fn: (n) => n * Math.log2(n) },
  { label: 'O(n²)', color: '#f59e0b', fn: (n) => n * n },
  { label: 'O(2^n)', color: '#f43f5e', fn: (n) => Math.min(250, Math.pow(2, n)) },
];

export function ComplexityLabPage() {
  const [n, setN] = useState(8);

  const empirical = useMemo(() => {
    const sizes = [2, 4, 6, 8, 10];
    const bubble = getAlgorithmById('bubble-sort')!.approaches[0]!;
    const merge = getAlgorithmById('merge-sort')!.approaches[0]!;
    const bs = getAlgorithmById('binary-search')!.approaches[0]!;
    const fib = getAlgorithmById('fibonacci')!.approaches[0]!;

    return sizes.map((sz) => {
      const rev = Array.from({ length: sz }, (_, i) => sz - i);
      const sorted = Array.from({ length: sz }, (_, i) => i + 1);
      return {
        n: sz,
        bubbleOps: normalizeTrace(bubble.generateTrace({ nums: rev })).metrics?.operations ?? 0,
        mergeOps: normalizeTrace(merge.generateTrace({ nums: rev })).metrics?.operations ?? 0,
        fibOps: normalizeTrace(fib.generateTrace({ n: sz })).metrics?.operations ?? 0,
        bsOps: normalizeTrace(bs.generateTrace({ nums: sorted, target: -1 })).metrics?.operations ?? 0,
      };
    });
  }, []);

  const maxY = Math.max(1, n * n);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div>
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-accent-violet" />
          <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Complexity Growth Laboratory
          </h1>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Explore theoretical Big-O asymptotic curves alongside empirical operation counts measured
          from real deterministic traces.
        </p>
      </div>

      {/* Theoretical Curves */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-text-primary">
                Theoretical Asymptotic Curves (n = {n})
              </h2>
              <p className="text-xs text-text-muted">O(2^n) capped at 250 for chart readability</p>
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="comp-n" className="font-mono text-xs text-text-muted">
                n = {n}
              </label>
              <input
                id="comp-n"
                type="range"
                min={2}
                max={14}
                value={n}
                onChange={(e) => setN(Number(e.target.value))}
                className="accent-accent-violet"
              />
            </div>
          </div>

          <svg viewBox="0 0 420 220" className="h-56 w-full rounded-lg border border-border-subtle bg-bg-primary/50 p-2">
            {THEORETICAL_CURVES.map((curve) => {
              const pts: string[] = [];
              for (let xVal = 1; xVal <= n; xVal++) {
                const x = 20 + ((xVal - 1) / Math.max(1, n - 1)) * 380;
                const yRatio = Math.min(1, curve.fn(xVal) / maxY);
                const y = 200 - yRatio * 180;
                pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
              }
              return (
                <polyline
                  key={curve.label}
                  fill="none"
                  stroke={curve.color}
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  points={pts.join(' ')}
                />
              );
            })}
          </svg>

          <div className="mt-3 flex flex-wrap gap-3 text-xs">
            {THEORETICAL_CURVES.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-1.5 font-mono">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.label}: {Math.round(c.fn(n) * 10) / 10}
              </span>
            ))}
          </div>
        </Card>

        {/* Empirical Measured Operations */}
        <Card className="p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-text-primary">
              Measured Trace Operations
            </h2>
            <Badge variant="cyan">Empirical Data</Badge>
          </div>
          <p className="mb-3 text-xs text-text-muted">
            Actual operations counted from deterministic `StepFrame` traces on reverse-sorted /
            worst-case inputs of size n:
          </p>

          <div className="overflow-x-auto rounded-lg border border-border-subtle">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-border-subtle bg-bg-primary/60 text-text-muted">
                <tr>
                  <th className="px-3 py-2">n</th>
                  <th className="px-3 py-2">BinarySearch</th>
                  <th className="px-3 py-2">Fib DP</th>
                  <th className="px-3 py-2">MergeSort</th>
                  <th className="px-3 py-2">BubbleSort</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {empirical.map((row) => (
                  <tr key={row.n}>
                    <td className="px-3 py-2 font-semibold text-text-primary">{row.n}</td>
                    <td className="px-3 py-2 text-accent-cyan">{row.bsOps}</td>
                    <td className="px-3 py-2 text-accent-blue">{row.fibOps}</td>
                    <td className="px-3 py-2 text-accent-violet">{row.mergeOps}</td>
                    <td className="px-3 py-2 text-accent-amber">{row.bubbleOps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
