import { VisualizerCanvas } from '@/components/visualizer/VisualizerCanvas';
import { SceneShell } from './SceneShell';
import type { ProblemSceneProps } from './types';

export function DefaultDiagramScene({ algorithm, parsedInput, onGoToLayer }: ProblemSceneProps) {
  const initialTrace = algorithm.approaches[0]?.generateTrace(parsedInput);
  const initialFrame = initialTrace?.frames[0];

  return (
    <SceneShell
      title={`${algorithm.title} — Visual Problem Setup`}
      subtitle="Inspect the input structure and goal state before diving into the step-by-step algorithm trace."
      badgeText="Layer 1 · Interactive Structure Diagram"
      onGoToLayer={onGoToLayer}
      explanation={algorithm.visualExplanation}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {Object.entries(parsedInput).map(([key, val]) => (
            <div
              key={key}
              className="rounded-md border border-border-subtle bg-bg-secondary px-2.5 py-1 font-mono text-xs"
            >
              <span className="text-text-muted">{key}: </span>
              <span className="text-accent-cyan">{JSON.stringify(val)}</span>
            </div>
          ))}
        </div>
        {initialFrame && (
          <div className="rounded-lg border border-border-subtle bg-bg-primary/50 p-3">
            <VisualizerCanvas frame={initialFrame} />
          </div>
        )}
      </div>
    </SceneShell>
  );
}
