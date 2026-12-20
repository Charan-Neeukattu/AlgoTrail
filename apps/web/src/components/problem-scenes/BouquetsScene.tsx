import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import type { ProblemSceneProps } from './types';

export function BouquetsScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const bloomDay = useMemo(
    () =>
      Array.isArray(parsedInput.bloomDay) && parsedInput.bloomDay.length > 0
        ? (parsedInput.bloomDay as number[])
        : [7, 7, 7, 7, 13, 11, 12, 7],
    [parsedInput.bloomDay]
  );
  const m = typeof parsedInput.m === 'number' && parsedInput.m >= 1 ? parsedInput.m : 2;
  const k = typeof parsedInput.k === 'number' && parsedInput.k >= 1 ? parsedInput.k : 3;

  const minDay = Math.min(...bloomDay);
  const maxDay = Math.max(...bloomDay);
  const [day, setDay] = useState<number>(() => Math.min(12, maxDay));

  const garden = useMemo(() => {
    const bouquetGroupIds = new Array<number>(bloomDay.length).fill(-1);
    let bouquets = 0;
    let run: number[] = [];

    bloomDay.forEach((d, idx) => {
      if (d <= day) {
        run.push(idx);
        if (run.length === k) {
          for (const rIdx of run) bouquetGroupIds[rIdx] = bouquets;
          bouquets++;
          run = [];
        }
      } else {
        run = [];
      }
    });

    return {
      bouquetGroupIds,
      bouquets,
      feasible: m * k <= bloomDay.length && bouquets >= m,
      totalBloomed: bloomDay.filter((d) => d <= day).length,
    };
  }, [bloomDay, day, k, m]);

  return (
    <SceneShell
      title="Minimum Days to Make Bouquets — Flower Garden"
      subtitle={`Wait until Day D so ${m} bouquets of ${k} ADJACENT bloomed flowers can be picked.`}
      onGoToLayer={onGoToLayer}
      explanation={
        m * k > bloomDay.length
          ? `Impossible: need ${m} * ${k} = ${m * k} flowers, but garden only has ${bloomDay.length}.`
          : `On Day ${day}, ${garden.totalBloomed} flowers have bloomed, forming ${garden.bouquets} adjacent bouquet(s) of size ${k} (need ${m}). Notice an unbloomed flower breaks adjacency!`
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[200px] flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="garden-day-slider" className="font-semibold text-text-primary">
                Current Day <span className="font-mono text-accent-cyan">D = {day}</span>
              </label>
              <span className="font-mono text-[11px] text-text-muted">Days {minDay} .. {maxDay}</span>
            </div>
            <input
              id="garden-day-slider"
              type="range"
              min={minDay}
              max={maxDay}
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>
          <div
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
              garden.feasible
                ? 'border border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald'
                : 'border border-accent-rose/35 bg-accent-rose/15 text-accent-rose'
            }`}
          >
            Bouquets: {garden.bouquets} / {m}
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {bloomDay.map((d, idx) => {
          const bloomed = d <= day;
          const bGroup = garden.bouquetGroupIds[idx]!;
          const inBouquet = bGroup >= 0;
          return (
            <div
              key={idx}
              className={`flex flex-col items-center rounded-lg border p-2 transition-colors ${
                inBouquet
                  ? 'border-accent-emerald/50 bg-accent-emerald/15'
                  : bloomed
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-border-subtle bg-bg-secondary/60 opacity-65'
              }`}
            >
              {/* Flower SVG */}
              <svg viewBox="0 0 40 46" className="h-10 w-10" aria-hidden="true">
                <line x1="20" y1="22" x2="20" y2="44" stroke="#16a34a" strokeWidth="2.5" />
                {bloomed ? (
                  <g>
                    <circle cx="20" cy="10" r="5" fill={inBouquet ? '#34d399' : '#fbbf24'} />
                    <circle cx="12" cy="16" r="5" fill={inBouquet ? '#34d399' : '#fbbf24'} />
                    <circle cx="28" cy="16" r="5" fill={inBouquet ? '#34d399' : '#fbbf24'} />
                    <circle cx="15" cy="24" r="5" fill={inBouquet ? '#34d399' : '#fbbf24'} />
                    <circle cx="25" cy="24" r="5" fill={inBouquet ? '#34d399' : '#fbbf24'} />
                    <circle cx="20" cy="17" r="4.5" fill="#f59e0b" />
                  </g>
                ) : (
                  <ellipse cx="20" cy="18" rx="5" ry="8" fill="#475569" />
                )}
              </svg>
              <span className="font-mono text-[11px] font-bold text-text-primary">d={d}</span>
              <span className="font-mono text-[10px] text-text-muted">
                {inBouquet ? `B#${bGroup + 1}` : bloomed ? 'bloom' : 'bud'}
              </span>
            </div>
          );
        })}
      </div>
    </SceneShell>
  );
}
