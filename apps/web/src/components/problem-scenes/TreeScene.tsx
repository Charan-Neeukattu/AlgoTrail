import { useMemo } from 'react';
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { normalizeTrace } from '@algovision/engine';
import { VisualizerCanvas } from '@/components/visualizer/VisualizerCanvas';
import { SceneShell } from './SceneShell';
import { useScenePlayback, type ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';

export function TreeScene({ algorithm, parsedInput, onGoToLayer }: ProblemSceneProps) {
  const trace = useMemo(() => {
    const approach = algorithm.approaches[0];
    if (!approach) return null;
    return normalizeTrace(approach.generateTrace(parsedInput), algorithm.prerequisites);
  }, [algorithm, parsedInput]);

  const total = trace?.frames.length ?? 1;
  const playback = useScenePlayback(total, 850);
  const frame = trace?.frames[playback.step] ?? trace?.frames[0];

  return (
    <SceneShell
      title={`${algorithm.title} — Tree Structure & Traversal`}
      subtitle="Observe node visits, depth/bounds updates, and recursion order across the tree."
      badgeText="Layer 2 · Interactive Tree Diagram"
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
        <div className="space-y-2 rounded-lg border border-border-subtle bg-bg-primary/50 p-3">
          <VisualizerCanvas frame={frame} />
          {frame.memory?.callStack && frame.memory.callStack.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 border-t border-border-subtle pt-2 text-[11px]">
              <span className="text-text-muted">Call Stack:</span>
              {frame.memory.callStack.map((c, idx) => (
                <span key={idx} className="rounded bg-bg-secondary px-2 py-0.5 font-mono text-text-primary">
                  {c.fn}({c.args})
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </SceneShell>
  );
}
