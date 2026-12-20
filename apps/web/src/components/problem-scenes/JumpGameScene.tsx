import { useMemo } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

export function JumpGameScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const nums = useMemo(
    () =>
      Array.isArray(parsedInput.nums) && parsedInput.nums.length > 0
        ? (parsedInput.nums as number[])
        : [2, 3, 1, 1, 4],
    [parsedInput.nums]
  );

  const simulation = useMemo(() => {
    const steps: Array<{ idx: number; maxReach: number; stuck: boolean; msg: string }> = [
      {
        idx: 0,
        maxReach: nums[0] ?? 0,
        stuck: false,
        msg: `Character starts on Platform 0 with jump power ${nums[0]}. Farthest reachable = ${nums[0]}.`,
      },
    ];
    let maxReach = nums[0] ?? 0;
    let stuck = false;
    for (let i = 1; i < nums.length; i++) {
      if (i > maxReach) {
        stuck = true;
        steps.push({
          idx: i,
          maxReach,
          stuck: true,
          msg: `Platform ${i} is UNREACHABLE (maxReach = ${maxReach} < ${i}). Character cannot reach the goal!`,
        });
        break;
      }
      maxReach = Math.max(maxReach, i + (nums[i] ?? 0));
      steps.push({
        idx: i,
        maxReach,
        stuck: false,
        msg: `Platform ${i} (jump +${nums[i]}): farthest reachable updates to ${Math.min(maxReach, nums.length - 1)}.`,
      });
    }
    return { steps, canReachEnd: !stuck && maxReach >= nums.length - 1 };
  }, [nums]);

  const playback = useScenePlayback(simulation.steps.length, 750);
  const frame = simulation.steps[playback.step] ?? simulation.steps[0]!;

  return (
    <SceneShell
      title="Jump Game — Platform Reachability"
      subtitle="Each platform shows max jump distance. Can the character reach the final flag?"
      step={playback.step}
      totalSteps={simulation.steps.length}
      isPlaying={playback.isPlaying}
      onTogglePlay={playback.togglePlay}
      onPrev={playback.prev}
      onNext={playback.next}
      onReset={playback.reset}
      onGoToLayer={onGoToLayer}
      explanation={frame.msg}
    >
      <svg viewBox="0 0 460 140" className="w-full max-h-[160px]" role="img" aria-label="Jump game platforms">
        {nums.map((jump, i) => {
          const w = Math.floor(400 / nums.length);
          const x = 30 + i * w;
          const reachable = i <= frame.maxReach;
          const isChar = i === frame.idx && !frame.stuck;
          const isGoal = i === nums.length - 1;
          return (
            <g key={i}>
              <rect
                x={x + 4}
                y={82}
                width={Math.max(24, w - 8)}
                height={24}
                rx="6"
                fill={reachable ? '#064e3b' : '#4c0519'}
                stroke={isChar ? '#22d3ee' : reachable ? '#10b981' : '#f43f5e'}
                strokeWidth={isChar ? 2.5 : 1.5}
              />
              <text x={x + w / 2} y={98} textAnchor="middle" className="fill-text-primary font-mono text-xs font-bold">
                +{jump}
              </text>
              <text x={x + w / 2} y={122} textAnchor="middle" className="fill-text-muted font-mono text-[10px]">
                P{i}
              </text>
              {/* Character */}
              {isChar && (
                <g transform={`translate(${x + w / 2}, 58)`}>
                  <circle cx="0" cy="-6" r="8" fill="#22d3ee" />
                  <rect x="-6" y="4" width="12" height="14" rx="4" fill="#0284c7" />
                </g>
              )}
              {/* Goal Flag */}
              {isGoal && (
                <g transform={`translate(${x + w / 2 + 12}, 48)`}>
                  <line x1="0" y1="0" x2="0" y2="34" stroke="#facc15" strokeWidth="2" />
                  <polygon points="0,0 14,6 0,12" fill="#facc15" />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </SceneShell>
  );
}
