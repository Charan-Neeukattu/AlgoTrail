import { useMemo, useState } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

export function AggressiveCowsScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const stalls = useMemo(() => {
    const raw = Array.isArray(parsedInput.stalls) && parsedInput.stalls.length >= 2
      ? (parsedInput.stalls as number[])
      : [1, 2, 8, 4, 9];
    return [...raw].sort((a, b) => a - b);
  }, [parsedInput.stalls]);

  const targetCows = typeof parsedInput.cows === 'number' && parsedInput.cows >= 2
    ? Math.min(parsedInput.cows, stalls.length)
    : Math.min(3, stalls.length);

  const maxGap = Math.max(1, stalls[stalls.length - 1]! - stalls[0]!);
  const [candidateDist, setCandidateDist] = useState<number>(() => Math.min(3, maxGap));

  const simulation = useMemo(() => {
    const steps: Array<{
      stallIdx: number;
      placedIndices: number[];
      rejectedIndices: number[];
      msg: string;
    }> = [
      {
        stallIdx: 0,
        placedIndices: [0],
        rejectedIndices: [],
        msg: `Place Cow #1 at first sorted stall ${stalls[0]}. Try keeping minimum gap >= ${candidateDist}.`,
      },
    ];

    const placed = [0];
    const rejected: number[] = [];
    let lastPos = stalls[0]!;

    for (let i = 1; i < stalls.length; i++) {
      const gap = stalls[i]! - lastPos;
      if (gap >= candidateDist && placed.length < targetCows) {
        placed.push(i);
        lastPos = stalls[i]!;
        steps.push({
          stallIdx: i,
          placedIndices: [...placed],
          rejectedIndices: [...rejected],
          msg: `Stall ${stalls[i]}: distance from ${stalls[placed[placed.length - 2]!]} is ${gap} >= ${candidateDist} -> PLACE Cow #${placed.length}!`,
        });
      } else if (placed.length < targetCows) {
        rejected.push(i);
        steps.push({
          stallIdx: i,
          placedIndices: [...placed],
          rejectedIndices: [...rejected],
          msg: `Stall ${stalls[i]}: distance from ${lastPos} is ${gap} < ${candidateDist} -> TOO CLOSE, skip.`,
        });
      }
    }

    return { steps, totalPlaced: placed.length, feasible: placed.length >= targetCows };
  }, [stalls, candidateDist, targetCows]);

  const playback = useScenePlayback(simulation.steps.length, 800);
  const frame = simulation.steps[playback.step] ?? simulation.steps[0]!;
  const minPos = stalls[0]!;
  const span = Math.max(1, stalls[stalls.length - 1]! - minPos);

  return (
    <SceneShell
      title="Aggressive Cows — Farm Stall Placement"
      subtitle={`Place ${targetCows} cows into ${stalls.length} sorted stalls maximizing their minimum gap.`}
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
                ? `SUCCESS: Placed all ${targetCows} cows with minimum gap >= ${candidateDist}. Try increasing the distance slider to find the maximum feasible gap!`
                : `FAILED: Only placed ${simulation.totalPlaced} of ${targetCows} cows at gap ${candidateDist}. Reduce the distance slider.`
            }`
          : frame.msg
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-[200px] flex-1">
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="cow-dist-slider" className="font-semibold text-text-primary">
                Candidate Min Distance <span className="font-mono text-accent-cyan">d = {candidateDist}</span>
              </label>
              <span className="font-mono text-[11px] text-text-muted">1 .. {maxGap}</span>
            </div>
            <input
              id="cow-dist-slider"
              type="range"
              min={1}
              max={maxGap}
              value={candidateDist}
              onChange={(e) => {
                setCandidateDist(Number(e.target.value));
                playback.reset();
              }}
              className="w-full accent-emerald-400"
            />
          </div>
          <div
            className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${
              simulation.feasible
                ? 'border border-accent-emerald/35 bg-accent-emerald/15 text-accent-emerald'
                : 'border border-accent-rose/35 bg-accent-rose/15 text-accent-rose'
            }`}
          >
            Placed: {simulation.totalPlaced} / {targetCows} ({simulation.feasible ? 'Feasible' : 'Impossible'})
          </div>
        </div>
      }
    >
      <svg viewBox="0 0 480 155" className="w-full max-h-[180px]" role="img" aria-label="Farm stalls and cows">
        {/* Fence line */}
        <line x1="35" y1="108" x2="445" y2="108" stroke="#475569" strokeWidth="3" />
        {stalls.map((pos, idx) => {
          const x = 45 + ((pos - minPos) / span) * 390;
          const isPlaced = frame.placedIndices.includes(idx);
          const isRejected = frame.rejectedIndices.includes(idx);
          const isCurrent = frame.stallIdx === idx;
          return (
            <g key={idx}>
              {/* Stall post */}
              <rect
                x={x - 16}
                y={82}
                width={32}
                height={34}
                rx={5}
                fill={isPlaced ? '#065f46' : isRejected ? '#881337' : 'var(--bg-secondary)'}
                stroke={isCurrent ? '#06b6d4' : isPlaced ? '#10b981' : isRejected ? '#f43f5e' : 'var(--border-strong)'}
                strokeWidth={isCurrent ? 2.5 : 1.5}
              />
              {/* Cow SVG */}
              {isPlaced && (
                <g transform={`translate(${x}, 55)`}>
                  <ellipse cx="0" cy="4" rx="13" ry="9" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
                  <circle cx="8" cy="-4" r="6" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
                  <circle cx="-3" cy="3" r="3.5" fill="#1e293b" />
                  <circle cx="10" cy="-5" r="1.2" fill="#0f172a" />
                </g>
              )}
              <text
                x={x}
                y={103}
                textAnchor="middle"
                fill={isPlaced || isRejected ? '#ffffff' : 'var(--text-primary)'}
                className="font-mono text-[11px] font-bold"
              >
                {pos}
              </text>
              <text x={x} y={136} textAnchor="middle" className="fill-text-muted font-mono text-[9px]">
                {isPlaced ? 'COW' : isRejected ? 'skip' : `S${idx + 1}`}
              </text>
            </g>
          );
        })}
      </svg>
    </SceneShell>
  );
}
