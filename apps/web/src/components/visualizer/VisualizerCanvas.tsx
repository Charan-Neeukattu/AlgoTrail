import type { StepFrame } from '@algovision/engine';
import { Grid1DRenderer } from './Grid1DRenderer';
import { Grid2DRenderer } from './Grid2DRenderer';
import { ArrayRenderer } from './ArrayRenderer';
import { SortingBarsRenderer } from './SortingBarsRenderer';
import { StackQueueRenderer } from './StackQueueRenderer';
import { GraphRenderer } from './GraphRenderer';
import { LinkedListRenderer } from './LinkedListRenderer';
import { TreeRenderer } from './TreeRenderer';
import { SegmentTreeTrieRenderer } from './SegmentTreeTrieRenderer';

export function VisualizerCanvas({
  frame,
  preferBars = false,
}: {
  frame: StepFrame;
  preferBars?: boolean;
}) {
  const { visualState, highlights } = frame;

  const isNumericArray =
    visualState.kind === 'array' &&
    visualState.items.every((it) => typeof it.value === 'number');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2 text-[11px] text-text-muted">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-amber" /> Active
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-violet" /> Comparing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-cyan" /> Updated
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-blue/60" /> Done
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-accent-emerald" /> Solution
          </span>
        </div>

        {'resultSummary' in visualState && visualState.resultSummary && (
          <span className="rounded-md border border-accent-emerald/35 bg-accent-emerald/15 px-2.5 py-0.5 font-mono text-xs font-medium text-accent-emerald">
            {visualState.resultSummary}
          </span>
        )}
      </div>

      <div className="flex items-center justify-center py-1">
        {visualState.kind === 'grid1d' && (
          <Grid1DRenderer state={visualState} highlights={highlights} />
        )}
        {visualState.kind === 'grid2d' && (
          <Grid2DRenderer state={visualState} highlights={highlights} />
        )}
        {visualState.kind === 'array' &&
          (preferBars && isNumericArray ? (
            <SortingBarsRenderer state={visualState} highlights={highlights} />
          ) : (
            <ArrayRenderer state={visualState} highlights={highlights} />
          ))}
        {visualState.kind === 'stack-queue' && (
          <StackQueueRenderer state={visualState} highlights={highlights} />
        )}
        {visualState.kind === 'graph' && (
          <GraphRenderer state={visualState} highlights={highlights} />
        )}
        {visualState.kind === 'linked-list' && (
          <LinkedListRenderer state={visualState} highlights={highlights} />
        )}
        {visualState.kind === 'tree' && (
          <TreeRenderer state={visualState} highlights={highlights} />
        )}
        {(visualState.kind === 'segment-tree' || visualState.kind === 'trie') && (
          <SegmentTreeTrieRenderer state={visualState} highlights={highlights} />
        )}
      </div>
    </div>
  );
}
