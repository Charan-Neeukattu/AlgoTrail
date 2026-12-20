import { useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

interface DigitStep {
  value: number;
  digitsCount: number;
  removedDigit: number | null;
  operation: string;
}

export function CountDigitsScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const initialN = typeof parsedInput.n === 'number' ? parsedInput.n : 12049;
  const [customN, setCustomN] = useState(initialN);

  const steps = useMemo<DigitStep[]>(() => {
    if (customN === 0) {
      return [
        { value: 0, digitsCount: 1, removedDigit: 0, operation: 'n == 0 has 1 digit by definition.' },
      ];
    }
    const list: DigitStep[] = [];
    let val = Math.abs(customN);
    let count = 0;
    list.push({
      value: val,
      digitsCount: 0,
      removedDigit: null,
      operation: `Start with |${customN}| = ${val}, digits = 0.`,
    });
    while (val > 0) {
      const rem = val % 10;
      const next = Math.trunc(val / 10);
      count++;
      list.push({
        value: next,
        digitsCount: count,
        removedDigit: rem,
        operation: `${val} ÷ 10 = ${next} (removed rightmost digit ${rem}, digits = ${count}).`,
      });
      val = next;
    }
    return list;
  }, [customN]);

  const playback = useScenePlayback(steps.length, 900);
  const current = steps[playback.step] ?? steps[0]!;
  const digitChars =
    current.value === 0 && playback.step > 0
      ? []
      : String(current.value).split('');

  return (
    <SceneShell
      title="Count Digits — Repeated Division by 10"
      subtitle="Watch how integer division by 10 peels off the rightmost decimal digit one step at a time."
      badgeText="Layer 2 · Interactive Digit Extraction"
      onGoToLayer={onGoToLayer}
      explanation={current.operation}
      controls={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="scene-count-digits-n" className="text-xs font-medium text-text-secondary">
              Number n:
            </label>
            <input
              id="scene-count-digits-n"
              type="number"
              value={customN}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (Number.isInteger(v)) {
                  setCustomN(v);
                  playback.reset();
                }
              }}
              className="h-8 w-36 rounded-md border border-border-strong bg-bg-primary px-2.5 font-mono text-xs text-text-primary"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Button size="icon" variant="secondary" onClick={playback.reset} aria-label="Reset scene">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <Button size="icon" variant="secondary" onClick={playback.prev} disabled={playback.step === 0} aria-label="Previous step">
              <SkipBack className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" onClick={playback.togglePlay}>
              {playback.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playback.isPlaying ? 'Pause' : 'Animate'}
            </Button>
            <Button size="icon" variant="secondary" onClick={playback.next} disabled={playback.step >= steps.length - 1} aria-label="Next step">
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-primary/60 p-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-text-muted">Current Value</div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              {digitChars.length === 0 ? (
                <span className="rounded-md border border-border-subtle bg-bg-secondary px-3 py-1.5 font-mono text-lg font-bold text-text-muted">
                  0 (done)
                </span>
              ) : (
                digitChars.map((ch, idx) => {
                  const isLast = idx === digitChars.length - 1;
                  return (
                    <div
                      key={`${idx}-${ch}`}
                      className={cn(
                        'flex h-11 w-10 items-center justify-center rounded-lg border font-mono text-lg font-bold transition-all',
                        isLast
                          ? 'border-accent-amber bg-accent-amber/15 text-accent-amber'
                          : 'border-border-subtle bg-bg-secondary text-text-primary'
                      )}
                    >
                      {ch}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {current.removedDigit !== null && (
              <div className="rounded-lg border border-accent-cyan/40 bg-accent-cyan/10 px-3 py-2 text-center">
                <div className="text-[10px] uppercase text-text-muted">Removed Digit</div>
                <div className="font-mono text-lg font-bold text-accent-cyan">
                  {current.removedDigit}
                </div>
              </div>
            )}
            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-4 py-2 text-center">
              <div className="text-[10px] uppercase text-text-muted">Digit Counter</div>
              <div className="font-mono text-xl font-bold text-[var(--accent-primary)]">
                {current.digitsCount}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
