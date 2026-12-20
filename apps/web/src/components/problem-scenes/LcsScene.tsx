import { useMemo } from 'react';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';

export function LcsScene({ parsedInput, onGoToLayer }: ProblemSceneProps) {
  const s1 = typeof parsedInput.text1 === 'string' && parsedInput.text1.length > 0 ? parsedInput.text1 : 'abcde';
  const s2 = typeof parsedInput.text2 === 'string' && parsedInput.text2.length > 0 ? parsedInput.text2 : 'ace';

  const simulation = useMemo(() => {
    const m = s1.length;
    const n = s2.length;
    const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i]![j] = s1[i - 1] === s2[j - 1] ? 1 + dp[i - 1]![j - 1]! : Math.max(dp[i - 1]![j]!, dp[i]![j - 1]!);
      }
    }

    // Reconstruct one optimal LCS matching sequence
    const matches: Array<{ i: number; j: number; ch: string }> = [];
    let i = m;
    let j = n;
    while (i > 0 && j > 0) {
      if (s1[i - 1] === s2[j - 1]) {
        matches.push({ i: i - 1, j: j - 1, ch: s1[i - 1]! });
        i--;
        j--;
      } else if (dp[i - 1]![j]! >= dp[i]![j - 1]!) {
        i--;
      } else {
        j--;
      }
    }
    matches.reverse();

    const steps: Array<{ matchedCount: number; msg: string }> = [
      {
        matchedCount: 0,
        msg: `Compare "${s1}" and "${s2}". A subsequence keeps relative order (not necessarily contiguous).`,
      },
    ];
    matches.forEach((mt, k) => {
      steps.push({
        matchedCount: k + 1,
        msg: `Match '${mt.ch}' at s1[${mt.i}] and s2[${mt.j}] -> LCS so far: "${matches
          .slice(0, k + 1)
          .map((x) => x.ch)
          .join('')}" (length ${k + 1}).`,
      });
    });

    return { steps, matches, lcsStr: matches.map((x) => x.ch).join('') };
  }, [s1, s2]);

  const playback = useScenePlayback(simulation.steps.length, 800);
  const frame = simulation.steps[playback.step] ?? simulation.steps[0]!;
  const activeMatches = simulation.matches.slice(0, frame.matchedCount);

  return (
    <SceneShell
      title="Longest Common Subsequence — Character Tile Matching"
      subtitle="Build a shared subsequence in left-to-right order by matching or skipping tiles."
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
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="w-16 font-mono text-xs text-text-muted">text1:</span>
            {s1.split('').map((ch, idx) => {
              const matched = activeMatches.some((m) => m.i === idx);
              return (
                <div
                  key={idx}
                  className={`flex h-9 w-9 items-center justify-center rounded-md border font-mono text-sm font-bold ${
                    matched
                      ? 'border-accent-emerald bg-accent-emerald/20 text-accent-emerald'
                      : 'border-border-subtle bg-bg-secondary text-text-secondary'
                  }`}
                >
                  {ch}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="w-16 font-mono text-xs text-text-muted">text2:</span>
            {s2.split('').map((ch, idx) => {
              const matched = activeMatches.some((m) => m.j === idx);
              return (
                <div
                  key={idx}
                  className={`flex h-9 w-9 items-center justify-center rounded-md border font-mono text-sm font-bold ${
                    matched
                      ? 'border-accent-emerald bg-accent-emerald/20 text-accent-emerald'
                      : 'border-border-subtle bg-bg-secondary text-text-secondary'
                  }`}
                >
                  {ch}
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-border-subtle bg-bg-secondary/70 px-3 py-2 font-mono text-xs">
          Constructed Subsequence:{' '}
          <strong className="text-accent-cyan">
            {activeMatches.map((m) => m.ch).join(' ') || '(none yet)'}
          </strong>{' '}
          (Length: {activeMatches.length} / {simulation.matches.length})
        </div>
      </div>
    </SceneShell>
  );
}
