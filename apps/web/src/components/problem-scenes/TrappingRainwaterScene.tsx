import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

export function TrappingRainwaterScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const height = useMemo(
    () =>
      Array.isArray(parsedInput.height) && parsedInput.height.length > 0
        ? (parsedInput.height as number[])
        : [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1],
    [parsedInput.height]
  );

  const [mode, setMode] = useState<'brute' | 'prefix' | 'two-pointer'>('two-pointer');
  const maxH = Math.max(...height, 1);

  const { leftMax, rightMax, trappedPerBar, totalWater } = useMemo(() => {
    const n = height.length;
    const lm = new Array<number>(n).fill(0);
    const rm = new Array<number>(n).fill(0);
    lm[0] = height[0]!;
    for (let i = 1; i < n; i++) lm[i] = Math.max(lm[i - 1]!, height[i]!);
    rm[n - 1] = height[n - 1]!;
    for (let i = n - 2; i >= 0; i--) rm[i] = Math.max(rm[i + 1]!, height[i]!);
    const trapped = height.map((h, i) => Math.max(0, Math.min(lm[i]!, rm[i]!) - h));
    return {
      leftMax: lm,
      rightMax: rm,
      trappedPerBar: trapped,
      totalWater: trapped.reduce((a, b) => a + b, 0),
    };
  }, [height]);

  const playback = useScenePlayback(height.length, 650);
  const idx = playback.step;

  return (
    <SceneShell
      title="Trapping Rainwater — Elevation Map & Rainfall"
      subtitle="See how much water pools above each bar bounded by the tallest walls on both sides."
      step={playback.step}
      totalSteps={height.length}
      isPlaying={playback.isPlaying}
      onTogglePlay={playback.togglePlay}
      onPrev={playback.prev}
      onNext={playback.next}
      onReset={playback.reset}
      onGoToLayer={onGoToLayer}
      explanation={
        mode === 'brute'
          ? `Brute Force at bar ${idx}: scan left [0..${idx}] (max=${leftMax[idx]}) & right [${idx}..${height.length - 1}] (max=${rightMax[idx]}) -> water = min(${leftMax[idx]}, ${rightMax[idx]}) - ${height[idx]} = ${trappedPerBar[idx]}.`
          : mode === 'prefix'
            ? `Prefix/Suffix Max at bar ${idx}: precomputed leftMax[${idx}]=${leftMax[idx]} & rightMax[${idx}]=${rightMax[idx]} -> water = ${trappedPerBar[idx]} (Total = ${totalWater}).`
            : `Two-Pointer Insight: water at bar ${idx} only depends on the SHORTER outer wall! Total trapped water across all bars = ${totalWater} units.`
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {([
              ['brute', 'Brute Force'],
              ['prefix', 'Prefix / Suffix Max'],
              ['two-pointer', 'Two Pointers'],
            ] as const).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  mode === m
                    ? 'bg-accent-cyan/20 text-accent-cyan border border-accent-cyan/40'
                    : 'bg-bg-primary text-text-secondary border border-border-subtle hover:text-text-primary'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="rounded-md border border-accent-cyan/35 bg-accent-cyan/10 px-2.5 py-1 font-mono text-xs font-bold text-accent-cyan">
            Total Water: {totalWater} units
          </div>
        </div>
      }
    >
      <svg viewBox="0 0 460 175" className="w-full max-h-[195px]" role="img" aria-label="Elevation bars and trapped rainwater">
        {/* Raindrops */}
        {[55, 115, 175, 235, 295, 355, 405].map((rx, i) => (
          <line key={i} x1={rx} y1={8} x2={rx - 3} y2={20} stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        ))}
        {/* Bars + Trapped Water */}
        {height.map((h, i) => {
          const w = Math.floor(380 / height.length);
          const x = 40 + i * w;
          const barPx = Math.round((h / maxH) * 105);
          const waterH = trappedPerBar[i]!;
          const waterPx = Math.round((waterH / maxH) * 105);
          const active = i === idx;
          return (
            <g key={i}>
              {waterPx > 0 && (
                <rect
                  x={x + 1}
                  y={145 - barPx - waterPx}
                  width={Math.max(8, w - 3)}
                  height={waterPx}
                  fill="#0ea5e9"
                  opacity="0.55"
                />
              )}
              <rect
                x={x + 1}
                y={145 - barPx}
                width={Math.max(8, w - 3)}
                height={Math.max(2, barPx)}
                rx="2"
                fill={active ? '#f59e0b' : '#475569'}
                stroke={active ? '#fbbf24' : '#64748b'}
                strokeWidth="1"
              />
              <text x={x + w / 2} y={162} textAnchor="middle" className="fill-text-muted font-mono text-[10px]">
                {h}
              </text>
            </g>
          );
        })}
      </svg>
    </SceneShell>
  );
}
