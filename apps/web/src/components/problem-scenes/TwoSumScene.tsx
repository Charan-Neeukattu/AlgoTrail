import { useEffect, useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

export function TwoSumScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const nums = Array.isArray(parsedInput.nums) ? (parsedInput.nums as number[]) : [2, 7, 11, 15];
  const target = typeof parsedInput.target === 'number' ? parsedInput.target : 9;
  const [selected, setSelected] = useState<number[]>([]);

  useEffect(() => {
    setSelected([]);
  }, [nums, target]);

  const toggleIdx = (idx: number) => {
    setSelected((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      if (prev.length >= 2) return [prev[1]!, idx];
      return [...prev, idx];
    });
  };

  const sum = selected.reduce((acc, idx) => acc + (nums[idx] ?? 0), 0);
  const isMatch = selected.length === 2 && sum === target;
  const firstIdx = selected[0];
  const needed = firstIdx !== undefined ? target - (nums[firstIdx] ?? 0) : null;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Visual Explanation · Complement Matching
          </span>
          <h3 className="text-base font-semibold text-text-primary">
            Pick Two Indices Whose Values Sum to {target}
          </h3>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
          <RotateCcw className="h-3.5 w-3.5" />
          Clear
        </Button>
      </div>

      <p className="text-xs text-text-secondary">
        Click any two cards below. Notice how choosing one value{' '}
        <span className="font-mono font-semibold text-text-primary">x</span> immediately tells you
        the exact complement{' '}
        <span className="font-mono font-semibold text-[var(--accent-primary)]">
          target - x
        </span>{' '}
        to look up in a hash map.
      </p>

      <div className="flex flex-wrap gap-2.5 rounded-xl border border-border-subtle bg-bg-primary/60 p-4">
        {nums.map((val, idx) => {
          const isSel = selected.includes(idx);
          const isNeeded = selected.length === 1 && !isSel && val === needed;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleIdx(idx)}
              className={cn(
                'flex min-w-[64px] flex-col items-center rounded-lg border px-3 py-2.5 transition-colors',
                isSel
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : isNeeded
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-text-primary'
                    : 'border-border-strong bg-bg-secondary text-text-primary hover:bg-bg-tertiary'
              )}
            >
              <span className="font-mono text-base font-bold">{val}</span>
              <span
                className={cn(
                  'mt-0.5 font-mono text-[10px]',
                  isSel ? 'text-white/80' : 'text-text-muted'
                )}
              >
                idx {idx}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2.5 text-xs">
        {selected.length === 0 && (
          <span className="text-text-muted">Select a first number to see its complement.</span>
        )}
        {selected.length === 1 && (
          <span className="text-text-secondary">
            Picked <strong className="font-mono">{nums[selected[0]!]}</strong> — need{' '}
            <strong className="font-mono text-[var(--accent-primary)]">
              {target} - {nums[selected[0]!]} = {needed}
            </strong>
          </span>
        )}
        {selected.length === 2 && (
          <span className="inline-flex items-center gap-1.5 font-medium">
            {isMatch && <CheckCircle2 className="h-4 w-4 text-[var(--accent-primary)]" />}
            <span className="font-mono">
              {nums[selected[0]!]} + {nums[selected[1]!]} = {sum}
            </span>
            <span className={isMatch ? 'text-[var(--accent-primary)]' : 'text-accent-rose'}>
              {isMatch ? `(Matches target ${target}!)` : `(Target is ${target})`}
            </span>
          </span>
        )}
        <Button size="sm" variant="secondary" onClick={() => onGoToLayer?.('dry-run')}>
          View Code Dry Run →
        </Button>
      </div>
    </Card>
  );
}
