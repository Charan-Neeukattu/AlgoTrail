import { useState } from 'react';
import { ArrowRight, RotateCcw, StepForward } from 'lucide-react';
import type { ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/cn';

export function ReverseLinkedListScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const values = Array.isArray(parsedInput.values)
    ? (parsedInput.values as number[])
    : [1, 2, 3, 4, 5];

  const [step, setStep] = useState(0);
  const n = values.length;
  const done = step >= n;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Visual Explanation · Pointer Rewiring
          </span>
          <h3 className="text-base font-semibold text-text-primary">
            Flipping Each Node’s Next Pointer One at a Time
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={done}
            onClick={() => setStep((s) => Math.min(n, s + 1))}
          >
            <StepForward className="h-3.5 w-3.5" />
            Flip Next Pointer
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setStep(0)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <p className="text-xs text-text-secondary">
        Before changing <code className="font-mono">curr-&gt;next</code> to point backward to{' '}
        <code className="font-mono">prev</code>, we save{' '}
        <code className="font-mono">next = curr-&gt;next</code> so the rest of the list isn’t lost.
      </p>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border-subtle bg-bg-primary/60 p-4">
        <span className="rounded bg-bg-tertiary px-2 py-1 font-mono text-xs text-text-muted">
          NULL
        </span>
        {values.map((v, idx) => {
          const reversed = idx < step;
          const isCurr = idx === step;
          const isPrev = idx === step - 1;
          return (
            <div key={idx} className="flex items-center gap-2">
              <span
                className={cn(
                  'font-mono text-xs font-bold',
                  reversed ? 'text-[var(--accent-primary)]' : 'text-text-muted'
                )}
                title={reversed ? 'Points left (reversed)' : 'Points right (original)'}
              >
                {reversed ? '←' : idx === 0 ? '·' : '→'}
              </span>
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-lg border font-mono text-sm font-bold',
                    isCurr
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                      : reversed
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-text-primary'
                        : 'border-border-strong bg-bg-secondary text-text-primary'
                  )}
                >
                  {v}
                </div>
                <span className="mt-1 h-4 font-mono text-[10px] font-semibold text-[var(--accent-primary)]">
                  {isCurr ? 'curr' : isPrev ? 'prev' : idx === step + 1 ? 'next' : ''}
                </span>
              </div>
            </div>
          );
        })}
        <ArrowRight className="h-3.5 w-3.5 text-text-muted" />
        <span className="rounded bg-bg-tertiary px-2 py-1 font-mono text-xs text-text-muted">
          NULL
        </span>
      </div>

      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>
          {done
            ? `All ${n} pointers reversed! New head is ${values[n - 1]}.`
            : `Step ${step + 1} of ${n}: Node ${values[step]} will point to ${
                step === 0 ? 'NULL' : values[step - 1]
              }.`}
        </span>
        <Button size="sm" variant="secondary" onClick={() => onGoToLayer?.('dry-run')}>
          View Code Dry Run →
        </Button>
      </div>
    </Card>
  );
}
