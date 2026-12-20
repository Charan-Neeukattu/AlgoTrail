import { useEffect, useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';
import type { ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function GcdScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const nums = Array.isArray(parsedInput.nums) ? (parsedInput.nums as number[]) : [48, 18];
  const initA = Math.max(1, Math.abs(Number(nums[0] ?? 48)));
  const initB = Math.max(1, Math.abs(Number(nums[1] ?? 18)));

  const [aInput, setAInput] = useState(initA);
  const [bInput, setBInput] = useState(initB);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    setAInput(initA);
    setBInput(initB);
    setStepIdx(0);
  }, [initA, initB]);

  const steps: Array<{ a: number; b: number; q: number; r: number }> = [];
  let x = aInput;
  let y = bInput;
  while (y !== 0 && steps.length < 15) {
    steps.push({ a: x, b: y, q: Math.floor(x / y), r: x % y });
    const next = x % y;
    x = y;
    y = next;
  }
  const finalGcd = x;
  const active = steps[Math.min(stepIdx, Math.max(0, steps.length - 1))];
  const isDone = stepIdx >= steps.length;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Visual Explanation · Equal-Sized Grouping
          </span>
          <h3 className="text-base font-semibold text-text-primary">
            Finding the Largest Common Tile Size
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setStepIdx((s) => Math.min(steps.length, s + 1))}
            disabled={isDone}
          >
            <StepForward className="h-3.5 w-3.5" />
            Next Division
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setStepIdx(0)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <p className="text-xs text-text-secondary">
        Imagine two lengths <strong>{aInput}</strong> and <strong>{bInput}</strong>. Any common
        divisor must divide both lengths evenly — and therefore must also divide the leftover
        remainder <strong>a mod b</strong>.
      </p>

      {/* Interactive Bars */}
      {active && (
        <div className="space-y-3 rounded-xl border border-border-subtle bg-bg-primary/60 p-4">
          <div className="space-y-1">
            <div className="flex justify-between font-mono text-xs">
              <span>a = {active.a}</span>
              <span>
                {active.q} × {active.b} + remainder {active.r}
              </span>
            </div>
            <div className="flex h-7 w-full overflow-hidden rounded-md border border-border-strong bg-bg-secondary">
              {Array.from({ length: Math.min(active.q, 12) }).map((_, i) => (
                <div
                  key={i}
                  style={{ width: `${(active.b / active.a) * 100}%` }}
                  className="flex items-center justify-center border-r border-white/40 bg-[var(--accent-primary)] font-mono text-[10px] font-semibold text-white"
                >
                  {active.b}
                </div>
              ))}
              {active.r > 0 && (
                <div
                  style={{ width: `${(active.r / active.a) * 100}%` }}
                  className="flex items-center justify-center bg-accent-amber/80 font-mono text-[10px] font-semibold text-white"
                >
                  {active.r}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>
              Step {Math.min(stepIdx + 1, steps.length)} of {steps.length}:{' '}
              <strong className="font-mono text-text-primary">
                gcd({active.a}, {active.b}) = gcd({active.b}, {active.r})
              </strong>
            </span>
            {isDone && (
              <span className="font-mono font-semibold text-[var(--accent-primary)]">
                GCD = {finalGcd}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <div className="flex items-center gap-2 text-xs">
          <label htmlFor="gcd-a" className="text-text-muted">a:</label>
          <input
            id="gcd-a"
            type="number"
            min={1}
            max={200}
            value={aInput}
            onChange={(e) => {
              setAInput(Math.max(1, Number(e.target.value) || 1));
              setStepIdx(0);
            }}
            className="h-7 w-16 rounded border border-border-strong bg-bg-secondary px-2 font-mono text-xs"
          />
          <label htmlFor="gcd-b" className="text-text-muted">b:</label>
          <input
            id="gcd-b"
            type="number"
            min={1}
            max={200}
            value={bInput}
            onChange={(e) => {
              setBInput(Math.max(1, Number(e.target.value) || 1));
              setStepIdx(0);
            }}
            className="h-7 w-16 rounded border border-border-strong bg-bg-secondary px-2 font-mono text-xs"
          />
        </div>

        <Button size="sm" variant="secondary" onClick={() => onGoToLayer?.('dry-run')}>
          View Code Dry Run →
        </Button>
      </div>
    </Card>
  );
}
