import type { AlgorithmDefinition, StepFrame } from '@algovision/engine';
import { Crown, Package, Ship, Sprout, BookOpen, Backpack } from 'lucide-react';
import { cn } from '@/lib/cn';

interface DryRunProblemSceneProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  algorithm: AlgorithmDefinition<any>;
  parsedInput: Record<string, unknown>;
  frame: StepFrame;
}

const DRY_RUN_SCENE_IDS = new Set([
  'count-digits',
  'gcd-euclidean',
  'lcm-euclidean',
  'two-sum',
  'koko-eating-bananas',
  'aggressive-cows',
  'book-allocation',
  'shipping-capacity',
  'min-days-bouquets',
  'gas-station-circuit',
  'n-queens',
  'knapsack-01',
]);

export function hasTraceDrivenScene(algorithmId: string): boolean {
  return DRY_RUN_SCENE_IDS.has(algorithmId);
}

export function DryRunProblemScene({
  algorithm,
  parsedInput,
  frame,
}: DryRunProblemSceneProps) {
  const v = frame.variables;

  if (algorithm.id === 'count-digits') {
    const val = typeof v.value === 'number' ? v.value : Number(parsedInput.n ?? 0);
    const digitsCount = typeof v.digits === 'number' ? v.digits : 0;
    const removed = typeof v.removedDigit === 'number' ? v.removedDigit : null;
    const chars = val === 0 ? ['0'] : String(Math.abs(val)).split('');

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-subtle bg-bg-primary/60 p-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-text-muted">
              Active Digits Remaining
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {chars.map((ch, idx) => {
                const isLast = val > 0 && idx === chars.length - 1;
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
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {removed !== null && (
              <div className="rounded-lg border border-accent-cyan/40 bg-accent-cyan/10 px-3 py-2 text-center">
                <div className="text-[10px] uppercase text-text-muted">Removed</div>
                <div className="font-mono text-lg font-bold text-accent-cyan">{removed}</div>
              </div>
            )}
            <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-4 py-2 text-center">
              <div className="text-[10px] uppercase text-text-muted">digits</div>
              <div className="font-mono text-xl font-bold text-[var(--accent-primary)]">
                {digitsCount}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (algorithm.id === 'gcd-euclidean' || algorithm.id === 'lcm-euclidean') {
    const a = typeof v.a === 'number' ? v.a : 48;
    const b = typeof v.b === 'number' ? v.b : 18;
    const rem = typeof v.rem === 'number' ? v.rem : null;
    const total = Math.max(1, a);
    const bPct = Math.min(100, Math.round((b / total) * 100));

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg border border-accent-cyan/40 bg-accent-cyan/10 p-3">
            <div className="text-[10px] uppercase text-text-muted">a (Dividend)</div>
            <div className="font-mono text-xl font-bold text-accent-cyan">{a}</div>
          </div>
          <div className="rounded-lg border border-accent-amber/40 bg-accent-amber/10 p-3">
            <div className="text-[10px] uppercase text-text-muted">b (Divisor)</div>
            <div className="font-mono text-xl font-bold text-accent-amber">{b}</div>
          </div>
          <div className="rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] p-3">
            <div className="text-[10px] uppercase text-text-muted">Remainder</div>
            <div className="font-mono text-xl font-bold text-[var(--accent-primary)]">
              {rem !== null ? rem : b === 0 ? 'Done' : '—'}
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
          <div className="mb-1.5 flex justify-between text-[11px] text-text-muted">
            <span>Euclidean Subdivision (a vs b)</span>
            <span className="font-mono">
              {a} = {b > 0 ? `${Math.floor(a / b)} × ${b} + ${a % b}` : `${a}`}
            </span>
          </div>
          <div className="h-6 w-full overflow-hidden rounded bg-bg-tertiary">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${Math.max(4, bPct)}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (algorithm.id === 'two-sum') {
    const target = typeof parsedInput.target === 'number' ? parsedInput.target : 9;
    const curVal = typeof v['nums[i]'] === 'number' ? v['nums[i]'] : null;
    const need = typeof v.need === 'number' ? v.need : curVal !== null ? target - curVal : null;
    const storedStr = typeof v.stored === 'string' ? v.stored : '';
    const mapEntries = storedStr
      ? storedStr.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    return (
      <div className="space-y-3 rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-text-primary">
            Target = <span className="text-[var(--accent-primary)]">{target}</span>
          </span>
          {curVal !== null && need !== null && (
            <span className="rounded bg-accent-cyan/15 px-2.5 py-0.5 font-mono text-accent-cyan">
              need = {target} − {curVal} = <strong>{need}</strong>
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
            HashMap seen:
          </span>
          {mapEntries.length === 0 ? (
            <span className="rounded border border-border-subtle bg-bg-secondary px-2 py-0.5 font-mono text-[11px] text-text-muted">
              {'{ empty }'}
            </span>
          ) : (
            mapEntries.map((entry, idx) => (
              <span
                key={idx}
                className="rounded border border-accent-emerald/40 bg-accent-emerald/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-emerald"
              >
                {entry.replace(':', ' → idx ')}
              </span>
            ))
          )}
        </div>
      </div>
    );
  }

  if (algorithm.id === 'gas-station-circuit') {
    const tank = typeof v.tank === 'number' ? v.tank : 0;
    const total = typeof v.total === 'number' ? v.total : 0;
    const start = typeof v.start === 'number' ? v.start : 0;

    return (
      <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
        <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-2.5">
          <div className="text-[10px] uppercase text-text-muted">Start Station</div>
          <div className="mt-0.5 font-mono text-lg font-bold text-[var(--accent-primary)]">#{start}</div>
        </div>
        <div
          className={cn(
            'rounded-lg border p-2.5',
            tank >= 0 ? 'border-accent-emerald/40 bg-accent-emerald/10' : 'border-accent-rose/40 bg-accent-rose/10'
          )}
        >
          <div className="text-[10px] uppercase text-text-muted">Current Tank</div>
          <div className={cn('mt-0.5 font-mono text-lg font-bold', tank >= 0 ? 'text-accent-emerald' : 'text-accent-rose')}>
            {tank}
          </div>
        </div>
        <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-2.5">
          <div className="text-[10px] uppercase text-text-muted">Net Total</div>
          <div className="mt-0.5 font-mono text-lg font-bold text-text-primary">{total}</div>
        </div>
      </div>
    );
  }

  if (algorithm.id === 'koko-eating-bananas') {
    const piles = Array.isArray(parsedInput.piles) ? (parsedInput.piles as number[]) : [3, 6, 7, 11];
    const h = typeof parsedInput.h === 'number' ? parsedInput.h : 8;
    const low = typeof v.low === 'number' ? v.low : 1;
    const high = typeof v.high === 'number' ? v.high : Math.max(...piles);
    const speed = typeof v.speedMid === 'number' ? v.speedMid : typeof v.minSpeed === 'number' ? v.minSpeed : low;
    const feasible = typeof v.feasible === 'boolean' ? v.feasible : undefined;
    const totalHours = piles.reduce((acc, p) => acc + Math.ceil(p / Math.max(1, speed)), 0);
    const maxPile = Math.max(1, ...piles);

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle bg-bg-primary/60 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="rounded bg-bg-secondary px-2 py-0.5 text-text-secondary">low = {low}</span>
            <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-semibold text-[var(--accent-primary)]">
              mid speed k = {speed}
            </span>
            <span className="rounded bg-bg-secondary px-2 py-0.5 text-text-secondary">high = {high}</span>
          </div>
          <span
            className={cn(
              'rounded px-2 py-0.5 font-mono font-semibold',
              totalHours <= h ? 'bg-accent-emerald/15 text-accent-emerald' : 'bg-accent-rose/15 text-accent-rose'
            )}
          >
            {totalHours}h / {h}h {feasible === true ? '(Feasible)' : feasible === false ? '(Too Slow)' : ''}
          </span>
        </div>

        <svg viewBox="0 0 460 120" className="w-full max-h-[145px]" role="img" aria-label="Koko banana piles and hours">
          {/* Cartoon Monkey on the left */}
          <g transform="translate(36, 62)">
            <circle cx="-12" cy="-8" r="5" fill="#92400e" />
            <circle cx="12" cy="-8" r="5" fill="#92400e" />
            <circle cx="0" cy="-4" r="13" fill="#78350f" />
            <ellipse cx="0" cy="0" rx="9" ry="7" fill="#fde68a" />
            <circle cx="-4" cy="-5" r="1.8" fill="#1e293b" />
            <circle cx="4" cy="-5" r="1.8" fill="#1e293b" />
            <path d="M -3 1 Q 0 4 3 1" stroke="#78350f" strokeWidth="1.5" fill="none" />
            <text x="0" y="24" textAnchor="middle" fill="var(--text-muted)" className="font-mono text-[9px] font-semibold">
              k={speed}/hr
            </text>
          </g>

          {piles.map((p, idx) => {
            const hrs = Math.ceil(p / Math.max(1, speed));
            const barW = Math.min(72, Math.floor(340 / Math.max(1, piles.length)) - 12);
            const x = 86 + idx * (barW + 14);
            const barH = Math.max(16, Math.round((p / maxPile) * 62));
            const y = 84 - barH;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={5}
                  fill="var(--bg-secondary)"
                  stroke={totalHours <= h ? '#10b981' : '#f59e0b'}
                  strokeWidth={1.6}
                />
                <text
                  x={x + barW / 2}
                  y={y + barH / 2 + 4}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  className="font-mono text-[11px] font-bold"
                >
                  {p}
                </text>
                <text
                  x={x + barW / 2}
                  y={102}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  className="font-mono text-[10px] font-semibold"
                >
                  ⌈{p}/{speed}⌉={hrs}h
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (algorithm.id === 'aggressive-cows') {
    const rawStalls = Array.isArray(parsedInput.stalls) ? (parsedInput.stalls as number[]) : [1, 2, 8, 4, 9];
    const stalls = [...rawStalls].sort((a, b) => a - b);
    const cows = typeof parsedInput.cows === 'number' ? parsedInput.cows : 3;
    const minDist = typeof v.distMid === 'number' ? v.distMid : typeof v.ans === 'number' ? v.ans : 1;
    const placed: number[] = [stalls[0]!];
    for (let i = 1; i < stalls.length; i++) {
      if (stalls[i]! - placed[placed.length - 1]! >= minDist) {
        placed.push(stalls[i]!);
      }
    }
    const minCoord = stalls[0]!;
    const maxCoord = Math.max(1, stalls[stalls.length - 1]! - minCoord);
    const placedSet = new Set(placed.slice(0, cows));

    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-text-secondary">
            Candidate min gap: <strong className="text-[var(--accent-primary)]">{minDist}</strong>
          </span>
          <span
            className={cn(
              'rounded px-2 py-0.5 font-mono font-semibold',
              placed.length >= cows ? 'bg-accent-emerald/15 text-accent-emerald' : 'bg-accent-rose/15 text-accent-rose'
            )}
          >
            Placed {Math.min(placed.length, cows)} / {cows} cows
          </span>
        </div>

        <svg viewBox="0 0 460 115" className="w-full max-h-[135px]" role="img" aria-label="Aggressive cows stall placement">
          <line x1="32" y1="72" x2="428" y2="72" stroke="var(--border-strong)" strokeWidth="2.5" />
          {stalls.map((pos, idx) => {
            const x = 42 + ((pos - minCoord) / maxCoord) * 376;
            const isPlaced = placedSet.has(pos);
            return (
              <g key={`${pos}-${idx}`}>
                <rect
                  x={x - 14}
                  y={55}
                  width={28}
                  height={28}
                  rx={5}
                  fill={isPlaced ? '#065f46' : 'var(--bg-secondary)'}
                  stroke={isPlaced ? '#10b981' : 'var(--border-strong)'}
                  strokeWidth={isPlaced ? 2 : 1.3}
                />
                {isPlaced && (
                  <g transform={`translate(${x}, 36)`}>
                    <ellipse cx="0" cy="3" rx="10" ry="7" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
                    <circle cx="6" cy="-3" r="4.5" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
                    <circle cx="-2" cy="2" r="2.5" fill="#1e293b" />
                  </g>
                )}
                <text
                  x={x}
                  y={73}
                  textAnchor="middle"
                  fill={isPlaced ? '#ffffff' : 'var(--text-primary)'}
                  className="font-mono text-[11px] font-bold"
                >
                  {pos}
                </text>
                <text x={x} y={98} textAnchor="middle" fill="var(--text-muted)" className="font-mono text-[9px]">
                  {isPlaced ? 'COW' : 'skip'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  if (algorithm.id === 'book-allocation') {
    const pages = Array.isArray(parsedInput.pages) ? (parsedInput.pages as number[]) : [12, 34, 67, 90];
    const students = typeof parsedInput.students === 'number' ? parsedInput.students : 2;
    const cap =
      typeof v.maxPagesMid === 'number'
        ? v.maxPagesMid
        : typeof v.minMaxPages === 'number'
          ? v.minMaxPages
          : typeof v.capMid === 'number'
            ? v.capMid
            : typeof v.ans === 'number'
              ? v.ans
              : Math.max(...pages);

    const groups: number[][] = [[]];
    let cur = 0;
    for (const p of pages) {
      if (cur + p > cap && groups[groups.length - 1]!.length > 0) {
        groups.push([p]);
        cur = p;
      } else {
        groups[groups.length - 1]!.push(p);
        cur += p;
      }
    }

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-text-secondary">Max pages cap: <strong>{cap}</strong></span>
          <span
            className={cn(
              'rounded px-2 py-0.5 font-mono font-semibold',
              groups.length <= students ? 'bg-accent-emerald/15 text-accent-emerald' : 'bg-accent-rose/15 text-accent-rose'
            )}
          >
            {groups.length} / {students} students needed
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {groups.map((grp, idx) => (
            <div key={idx} className="rounded-lg border border-border-subtle bg-bg-secondary p-3">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  Student {idx + 1}
                </span>
                <span className="font-mono text-text-muted">
                  {grp.reduce((a, b) => a + b, 0)} / {cap} pages
                </span>
              </div>
              <div className="flex flex-wrap gap-1">
                {grp.map((pg, j) => (
                  <span key={j} className="rounded bg-bg-tertiary px-2 py-0.5 font-mono text-xs">
                    {pg}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (algorithm.id === 'shipping-capacity') {
    const weights = Array.isArray(parsedInput.weights) ? (parsedInput.weights as number[]) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const daysLimit = typeof parsedInput.days === 'number' ? parsedInput.days : 5;
    const cap =
      typeof v.capacityMid === 'number'
        ? v.capacityMid
        : typeof v.minCapacity === 'number'
          ? v.minCapacity
          : typeof v.capMid === 'number'
            ? v.capMid
            : typeof v.ans === 'number'
              ? v.ans
              : Math.max(...weights);

    const loads: number[][] = [[]];
    let cur = 0;
    for (const w of weights) {
      if (cur + w > cap && loads[loads.length - 1]!.length > 0) {
        loads.push([w]);
        cur = w;
      } else {
        loads[loads.length - 1]!.push(w);
        cur += w;
      }
    }

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-mono text-text-secondary">
            <Ship className="h-4 w-4 text-[var(--accent-primary)]" />
            Ship Capacity: <strong>{cap}</strong>
          </span>
          <span
            className={cn(
              'rounded px-2 py-0.5 font-mono font-semibold',
              loads.length <= daysLimit ? 'bg-accent-emerald/15 text-accent-emerald' : 'bg-accent-rose/15 text-accent-rose'
            )}
          >
            {loads.length} / {daysLimit} days
          </span>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {loads.slice(0, 6).map((dayLoad, idx) => (
            <div key={idx} className="rounded-lg border border-border-subtle bg-bg-secondary p-2.5 text-xs">
              <div className="mb-1 flex justify-between font-mono text-[11px] text-text-muted">
                <span>Day {idx + 1}</span>
                <span>{dayLoad.reduce((a, b) => a + b, 0)}/{cap}</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {dayLoad.map((w, j) => (
                  <span key={j} className="inline-flex items-center gap-0.5 rounded bg-bg-tertiary px-1.5 py-0.5 font-mono text-[11px]">
                    <Package className="h-2.5 w-2.5" />
                    {w}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (algorithm.id === 'min-days-bouquets') {
    const bloomDay = Array.isArray(parsedInput.bloomDay) ? (parsedInput.bloomDay as number[]) : [1, 10, 3, 10, 2];
    const m = typeof parsedInput.m === 'number' ? parsedInput.m : 3;
    const k = typeof parsedInput.k === 'number' ? parsedInput.k : 1;
    const day = typeof v.dayMid === 'number' ? v.dayMid : typeof v.ans === 'number' ? v.ans : Math.min(...bloomDay);

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono text-text-secondary">Candidate Day: <strong>{day}</strong></span>
          <span className="font-mono text-text-muted">Need {m} bouquets × {k} adjacent</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {bloomDay.map((bd, idx) => {
            const bloomed = bd <= day;
            return (
              <div
                key={idx}
                className={cn(
                  'flex flex-col items-center rounded-lg border px-3 py-2 text-xs',
                  bloomed
                    ? 'border-accent-emerald bg-accent-emerald/15 text-accent-emerald'
                    : 'border-border-subtle bg-bg-secondary text-text-muted'
                )}
              >
                <Sprout className="h-4 w-4" />
                <span className="mt-1 font-mono font-semibold">d={bd}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (algorithm.id === 'n-queens' && frame.visualState.kind === 'grid2d') {
    const rows = frame.visualState.rows;
    const n = rows.length;
    const queens: Array<{ r: number; c: number }> = [];
    rows.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell.value === 'Q') queens.push({ r, c });
      })
    );
    const attacked = new Set<string>();
    for (const q of queens) {
      for (let i = 0; i < n; i++) {
        attacked.add(`${q.r}-${i}`);
        attacked.add(`${i}-${q.c}`);
        const d1 = i - q.r + q.c;
        if (d1 >= 0 && d1 < n) attacked.add(`${i}-${d1}`);
        const d2 = q.r + q.c - i;
        if (d2 >= 0 && d2 < n) attacked.add(`${i}-${d2}`);
      }
    }

    return (
      <div className="flex flex-col items-center gap-3">
        <div
          className="grid gap-1 rounded-lg border border-border-subtle bg-bg-primary p-2"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {rows.flatMap((row, r) =>
            row.map((cell, c) => {
              const isQ = cell.value === 'Q';
              const isComparing = frame.highlights.comparing?.includes(cell.id);
              const isBacktrack = frame.eventType === 'backtrack' && frame.highlights.active?.includes(cell.id);
              const isAttacked = !isQ && attacked.has(`${r}-${c}`);
              return (
                <div
                  key={cell.id}
                  className={cn(
                    'flex h-10 w-10 items-center justify-center rounded border font-mono text-xs',
                    isQ
                      ? 'border-accent-emerald bg-accent-emerald/20 text-accent-emerald'
                      : isBacktrack
                        ? 'border-accent-amber bg-accent-amber/20 text-accent-amber'
                        : isComparing
                          ? 'border-accent-rose bg-accent-rose/20 text-accent-rose'
                          : isAttacked
                            ? 'border-accent-rose/25 bg-accent-rose/10 text-accent-rose/60'
                            : 'border-border-subtle bg-bg-secondary text-text-muted'
                  )}
                >
                  {isQ ? <Crown className="h-4 w-4" /> : isComparing || isAttacked ? '×' : ''}
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (algorithm.id === 'knapsack-01') {
    const weights = Array.isArray(parsedInput.weights) ? (parsedInput.weights as number[]) : [1, 3, 4];
    const values = Array.isArray(parsedInput.values) ? (parsedInput.values as number[]) : [15, 20, 30];
    const cap = typeof parsedInput.capacity === 'number' ? parsedInput.capacity : 4;
    const activeItemIdx = typeof v.i === 'number' ? v.i - 1 : -1;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
            <Backpack className="h-4 w-4 text-[var(--accent-primary)]" />
            Backpack Capacity W = {cap}
          </span>
          {typeof v.w === 'number' && (
            <span className="font-mono text-text-muted">
              Testing w = {v.w} {activeItemIdx >= 0 && weights[activeItemIdx] !== undefined ? `· wt=${weights[activeItemIdx]}` : ''}
            </span>
          )}
        </div>
        {frame.calculation && (
          <div className="rounded-md border border-accent-cyan/35 bg-accent-cyan/10 px-2.5 py-1 font-mono text-[11px] text-accent-cyan">
            Recurrence: {frame.calculation}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {weights.map((wt, idx) => (
            <div
              key={idx}
              className={cn(
                'rounded-lg border px-3 py-2 text-xs',
                idx === activeItemIdx
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                  : 'border-border-subtle bg-bg-secondary'
              )}
            >
              <div className="font-semibold text-text-primary">Item #{idx + 1}</div>
              <div className="font-mono text-[11px] text-text-muted">
                w={wt} · v={values[idx]}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
