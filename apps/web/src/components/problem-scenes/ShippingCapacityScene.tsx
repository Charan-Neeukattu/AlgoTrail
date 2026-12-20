import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

export function ShippingCapacityScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const weights = useMemo(
    () =>
      Array.isArray(parsedInput.weights) && parsedInput.weights.length > 0
        ? (parsedInput.weights as number[])
        : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    [parsedInput.weights]
  );
  const daysLimit = typeof parsedInput.days === 'number' && parsedInput.days >= 1
    ? parsedInput.days
    : 5;

  const minCap = Math.max(...weights);
  const maxCap = weights.reduce((a, b) => a + b, 0);
  const optimalCap = useMemo(() => {
    let lo = minCap;
    let hi = maxCap;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      let d = 1;
      let load = 0;
      for (const w of weights) {
        if (load + w > mid) { d++; load = w; }
        else load += w;
      }
      if (d <= daysLimit) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }, [weights, daysLimit, minCap, maxCap]);

  const [capacity, setCapacity] = useState<number>(() => Math.min(optimalCap, maxCap));

  const simulation = useMemo(() => {
    const steps: Array<{ day: number; load: number; loadedIdx: number; dayBatches: number[][]; msg: string }> = [
      {
        day: 1,
        load: 0,
        loadedIdx: -1,
        dayBatches: [[]],
        msg: `Conveyor belt has ${weights.length} packages in fixed order. Cargo ship capacity = ${capacity}.`,
      },
    ];
    const batches: number[][] = [[]];
    let load = 0;
    weights.forEach((w, idx) => {
      if (load + w > capacity) {
        batches.push([w]);
        load = w;
        steps.push({
          day: batches.length,
          load,
          loadedIdx: idx,
          dayBatches: batches.map((b) => [...b]),
          msg: `Package #${idx + 1} (${w}kg) would exceed ${capacity}kg -> sail & start Day ${batches.length} with ${w}kg.`,
        });
      } else {
        batches[batches.length - 1]!.push(w);
        load += w;
        steps.push({
          day: batches.length,
          load,
          loadedIdx: idx,
          dayBatches: batches.map((b) => [...b]),
          msg: `Day ${batches.length}: load package #${idx + 1} (${w}kg) -> ship load = ${load}/${capacity}kg.`,
        });
      }
    });
    return { steps, daysUsed: batches.length, feasible: batches.length <= daysLimit };
  }, [weights, capacity, daysLimit]);

  const playback = useScenePlayback(simulation.steps.length, 650);
  const frame = simulation.steps[playback.step] ?? simulation.steps[0]!;
  const currentBatch = frame.dayBatches[frame.dayBatches.length - 1] ?? [];

  return (
    <SceneShell
      title="Capacity to Ship Packages — Harbor Loading"
      subtitle={`Load packages in original order onto the cargo ship within ${daysLimit} days.`}
      step={playback.step}
      totalSteps={simulation.steps.length}
      isPlaying={playback.isPlaying}
      onTogglePlay={playback.togglePlay}
      onPrev={playback.prev}
      onNext={playback.next}
      onReset={playback.reset}
      onGoToLayer={onGoToLayer}
      explanation={
        playback.step === simulation.steps.length - 1
          ? `${
              simulation.feasible
                ? `SUCCEEDS in ${simulation.daysUsed} <= ${daysLimit} days! Minimum required capacity is ${optimalCap}.`
                : `TOO SMALL: Took ${simulation.daysUsed} days (> ${daysLimit}). Increase ship capacity.`
            }`
          : frame.msg
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[200px] flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="ship-cap-slider" className="font-semibold text-text-primary">
                Ship Capacity <span className="font-mono text-accent-cyan">{capacity} kg</span>
              </label>
              <span className="font-mono text-[11px] text-text-muted">{minCap} .. {maxCap}</span>
            </div>
            <input
              id="ship-cap-slider"
              type="range"
              min={minCap}
              max={maxCap}
              value={capacity}
              onChange={(e) => {
                setCapacity(Number(e.target.value));
                playback.reset();
              }}
              className="w-full accent-cyan-400"
            />
          </div>
          <div
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
              simulation.feasible
                ? 'border border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald'
                : 'border border-accent-rose/35 bg-accent-rose/15 text-accent-rose'
            }`}
          >
            Days: {simulation.daysUsed} / {daysLimit}
          </div>
        </div>
      }
    >
      <div className="space-y-3">
        {/* Conveyor Belt Packages */}
        <div className="flex flex-wrap items-center gap-1.5">
          {weights.map((w, idx) => (
            <div
              key={idx}
              className={`rounded border px-2 py-1 font-mono text-xs transition-colors ${
                idx === frame.loadedIdx
                  ? 'border-accent-cyan bg-accent-cyan/20 font-bold text-text-primary'
                  : idx < frame.loadedIdx
                    ? 'border-accent-emerald/30 bg-accent-emerald/10 text-text-muted'
                    : 'border-border-subtle bg-bg-secondary text-text-secondary'
              }`}
            >
              {w}kg
            </div>
          ))}
        </div>

        {/* Cargo Ship SVG */}
        <svg viewBox="0 0 460 120" className="w-full max-h-[135px]" role="img" aria-label="Cargo ship loading packages">
          {/* Water */}
          <path d="M 0 95 Q 30 88 60 95 T 120 95 T 180 95 T 240 95 T 300 95 T 360 95 T 420 95 T 460 95 L 460 120 L 0 120 Z" fill="#0ea5e9" opacity="0.22" />
          {/* Ship Hull */}
          <polygon points="75,65 385,65 355,96 105,96" fill="#334155" stroke="#64748b" strokeWidth="2" />
          <rect x="310" y="38" width="44" height="27" rx="4" fill="#475569" />
          {/* Loaded Containers on Deck */}
          {currentBatch.map((w, idx) => (
            <g key={idx}>
              <rect x={95 + idx * 34} y={39} width={30} height={24} rx="3" fill="#0284c7" stroke="#38bdf8" strokeWidth="1.2" />
              <text x={110 + idx * 34} y={55} textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
                {w}
              </text>
            </g>
          ))}
          <text x="230" y="84" textAnchor="middle" className="fill-slate-100 font-mono text-xs font-bold">
            Day {frame.day} · Load: {frame.load} / {capacity} kg
          </text>
        </svg>
      </div>
    </SceneShell>
  );
}
