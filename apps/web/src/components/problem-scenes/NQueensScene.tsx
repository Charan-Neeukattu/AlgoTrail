import { useMemo, useState } from 'react';
import { Crown, RotateCcw } from 'lucide-react';
import { SceneShell } from './SceneShell';
import type { ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';

export function NQueensScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const initialN = typeof parsedInput.n === 'number' ? Math.min(6, Math.max(4, parsedInput.n)) : 4;
  const [n, setN] = useState(initialN);
  const [queens, setQueens] = useState<Array<{ r: number; c: number }>>([]);

  const attackedMap = useMemo(() => {
    const attacked = new Set<string>();
    for (const q of queens) {
      for (let i = 0; i < n; i++) {
        attacked.add(`${q.r}-${i}`);
        attacked.add(`${i}-${q.c}`);
        const d1c = i - q.r + q.c;
        if (d1c >= 0 && d1c < n) attacked.add(`${i}-${d1c}`);
        const d2c = q.r + q.c - i;
        if (d2c >= 0 && d2c < n) attacked.add(`${i}-${d2c}`);
      }
    }
    return attacked;
  }, [queens, n]);

  const toggleCell = (r: number, c: number) => {
    const exists = queens.some((q) => q.r === r && q.c === c);
    if (exists) {
      setQueens((prev) => prev.filter((q) => !(q.r === r && q.c === c)));
      return;
    }
    if (attackedMap.has(`${r}-${c}`)) return;
    setQueens((prev) => [...prev, { r, c }]);
  };

  const solved = queens.length === n;

  return (
    <SceneShell
      title="N-Queens — Conflict & Attack Lines"
      subtitle="Click any safe square to place a queen. Highlighted cells show row, column, and diagonal attacks."
      badgeText="Layer 2 · Interactive Chessboard"
      onGoToLayer={onGoToLayer}
      explanation={
        solved
          ? `All ${n} queens placed safely with zero mutual attacks!`
          : `Placed ${queens.length} of ${n} queens. Safe cells have no row, column, or diagonal overlap.`
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-secondary">Board size:</span>
            {[4, 5, 6].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => {
                  setN(sz);
                  setQueens([]);
                }}
                className={cn(
                  'rounded border px-2 py-0.5 font-mono text-xs',
                  n === sz
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-border-subtle text-text-secondary'
                )}
              >
                {sz}×{sz}
              </button>
            ))}
          </div>
          <Button size="sm" variant="secondary" onClick={() => setQueens([])}>
            <RotateCcw className="h-3.5 w-3.5" />
            Clear Board
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center gap-3">
        <div
          className="grid gap-1 rounded-lg border border-border-subtle bg-bg-primary p-2"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: n * n }, (_, idx) => {
            const r = Math.floor(idx / n);
            const c = idx % n;
            const hasQueen = queens.some((q) => q.r === r && q.c === c);
            const isAttacked = !hasQueen && attackedMap.has(`${r}-${c}`);
            const darkSquare = (r + c) % 2 === 1;
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => toggleCell(r, c)}
                aria-label={`Row ${r} Column ${c}${hasQueen ? ' Queen' : isAttacked ? ' Attacked' : ' Safe'}`}
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded border text-xs transition-colors',
                  hasQueen
                    ? 'border-accent-emerald bg-accent-emerald/20 text-accent-emerald'
                    : isAttacked
                      ? 'cursor-not-allowed border-accent-rose/30 bg-accent-rose/10 text-accent-rose/70'
                      : darkSquare
                        ? 'border-border-subtle bg-bg-tertiary/70 hover:border-[var(--accent-primary)]'
                        : 'border-border-subtle bg-bg-secondary hover:border-[var(--accent-primary)]'
                )}
              >
                {hasQueen ? <Crown className="h-4 w-4" /> : isAttacked ? '×' : ''}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3 text-[11px] text-text-muted">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-emerald/40" /> Queen Placed
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-rose/30" /> Attacked Cell
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-sm border border-border-subtle bg-bg-secondary" /> Safe Cell
          </span>
        </div>
      </div>
    </SceneShell>
  );
}
