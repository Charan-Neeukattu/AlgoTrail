import { useMemo } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { normalizeTrace } from '@algovision/engine';
import { VisualizerCanvas } from '@/components/visualizer/VisualizerCanvas';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';

export function SortingScene({ algorithm, parsedInput, onGoToLayer }: ProblemSceneProps) {
  const trace = useMemo(() => {
    const approach = algorithm.approaches[0];
    if (!approach) return null;
    return normalizeTrace(approach.generateTrace(parsedInput), algorithm.prerequisites);
  }, [algorithm, parsedInput]);

  const total = trace?.frames.length ?? 1;
  const playback = useScenePlayback(total, 700);
  const frame = trace?.frames[playback.step] ?? trace?.frames[0];

  return (
    <SceneShell
      title={`${algorithm.title} — Visual Comparison & Ordering`}
      subtitle="Step through element comparisons, partitions, and merges with live height bars."
      badgeText="Layer 2 · Interactive Sorting Bars"
      onGoToLayer={onGoToLayer}
      explanation={frame?.explanation ?? algorithm.visualExplanation}
      controls={
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-xs text-text-muted">
            Step {playback.step + 1} / {total}
          </span>
          <div className="flex items-center gap-1.5">
            <Button size="icon" variant="secondary" onClick={playback.reset} aria-label="Reset">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <Button size="icon" variant="secondary" onClick={playback.prev} disabled={playback.step === 0} aria-label="Previous">
              <SkipBack className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" onClick={playback.togglePlay}>
              {playback.isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playback.isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button size="icon" variant="secondary" onClick={playback.next} disabled={playback.step >= total - 1} aria-label="Next">
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      }
    >
      {frame && (
        <div className="rounded-lg border border-border-subtle bg-bg-primary/50 p-3">
          <VisualizerCanvas frame={frame} preferBars />
        </div>
      )}
    </SceneShell>
  );
}
