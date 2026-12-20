import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import type { ProblemSceneProps } from './types';

export function KnapsackScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const weights = useMemo(
    () =>
      Array.isArray(parsedInput.weights) && parsedInput.weights.length > 0
        ? (parsedInput.weights as number[])
        : [1, 3, 4, 5],
    [parsedInput.weights]
  );
  const values = useMemo(
    () =>
      Array.isArray(parsedInput.values) && parsedInput.values.length > 0
        ? (parsedInput.values as number[])
        : [1, 4, 5, 7],
    [parsedInput.values]
  );
  const capacity = typeof parsedInput.capacity === 'number' && parsedInput.capacity >= 1 ? parsedInput.capacity : 7;

  const [selected, setSelected] = useState<number[]>([]);

  const totalWeight = selected.reduce((acc, idx) => acc + (weights[idx] ?? 0), 0);
  const totalValue = selected.reduce((acc, idx) => acc + (values[idx] ?? 0), 0);
  const remaining = capacity - totalWeight;
  const overweight = remaining < 0;

  const toggleItem = (idx: number) => {
    setSelected((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };

  return (
    <SceneShell
      title="0/1 Knapsack — Interactive Backpack Packing"
      subtitle={`Click items to pack/unpack your backpack (Capacity W = ${capacity} kg).`}
      onGoToLayer={onGoToLayer}
      explanation={
        overweight
          ? `OVERWEIGHT! Selected weight ${totalWeight}kg exceeds backpack capacity ${capacity}kg by ${-remaining}kg. Remove an item!`
          : `Packed ${selected.length} item(s): Weight = ${totalWeight}/${capacity}kg (${remaining}kg free), Total Value = $${totalValue}. Now try Layer 3 to see how DP finds the guaranteed maximum!`
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div>
            Weight: <strong className={overweight ? 'text-accent-rose' : 'text-accent-cyan'}>{totalWeight} / {capacity} kg</strong>
          </div>
          <div>
            Total Value: <strong className="text-accent-emerald">${totalValue}</strong>
          </div>
          <button
            type="button"
            onClick={() => setSelected([])}
            className="rounded border border-border-subtle bg-bg-primary px-2 py-1 text-text-secondary hover:text-text-primary"
          >
            Empty Bag
          </button>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-[150px_1fr] sm:items-center">
        {/* Backpack SVG */}
        <svg viewBox="0 0 140 150" className="mx-auto h-32 w-32" role="img" aria-label="Backpack capacity indicator">
          <path d="M 45 30 C 45 14, 95 14, 95 30" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
          <rect
            x="25"
            y="30"
            width="90"
            height="102"
            rx="18"
            fill={overweight ? '#4c0519' : '#1e293b'}
            stroke={overweight ? '#f43f5e' : '#38bdf8'}
            strokeWidth="2.5"
          />
          <rect x="38" y="82" width="64" height="36" rx="8" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
          <text x="70" y="60" textAnchor="middle" className="fill-text-primary font-mono text-xs font-bold">
            {totalWeight}/{capacity} kg
          </text>
          <text x="70" y="104" textAnchor="middle" className="fill-accent-emerald font-mono text-sm font-bold">
            ${totalValue}
          </text>
        </svg>

        {/* Selectable Items */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {weights.map((w, idx) => {
            const v = values[idx] ?? 0;
            const isPicked = selected.includes(idx);
            const wouldOverflow = !isPicked && totalWeight + w > capacity;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => toggleItem(idx)}
                className={`flex flex-col items-start rounded-lg border p-2.5 text-left transition-all ${
                  isPicked
                    ? 'border-accent-emerald bg-accent-emerald/15'
                    : wouldOverflow
                      ? 'border-accent-rose/40 bg-accent-rose/5 hover:border-accent-rose'
                      : 'border-border-subtle bg-bg-secondary hover:border-accent-cyan'
                }`}
              >
                <div className="flex w-full items-center justify-between text-xs font-semibold text-text-primary">
                  <span>Item #{idx + 1}</span>
                  <span className="font-mono text-accent-emerald">${v}</span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-text-secondary">
                  Weight: {w} kg
                </div>
                <span className="mt-1 text-[10px] font-medium text-text-muted">
                  {isPicked ? 'In Bag (click to remove)' : wouldOverflow ? 'Too heavy!' : 'Click to pack'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </SceneShell>
  );
}
