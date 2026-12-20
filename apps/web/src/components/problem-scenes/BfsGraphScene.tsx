import { useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';
import type { ProblemSceneProps } from './types';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const GRAPH_NODES = [
  { id: 'A', x: 180, y: 36, level: 0 },
  { id: 'B', x: 95, y: 105, level: 1 },
  { id: 'C', x: 265, y: 105, level: 1 },
  { id: 'D', x: 55, y: 180, level: 2 },
  { id: 'E', x: 180, y: 180, level: 2 },
  { id: 'F', x: 305, y: 180, level: 2 },
];

const GRAPH_EDGES = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['B', 'E'],
  ['C', 'E'],
  ['C', 'F'],
];

const BFS_WAVES = [
  { visited: ['A'], frontier: ['A'], desc: 'Wave 0: Start at A, push A into the FIFO queue.' },
  { visited: ['A', 'B', 'C'], frontier: ['B', 'C'], desc: 'Wave 1: Pop A and discover its direct neighbors B and C.' },
  { visited: ['A', 'B', 'C', 'D', 'E', 'F'], frontier: ['D', 'E', 'F'], desc: 'Wave 2: Pop B & C to discover D, E, and F (E is only enqueued once).' },
];

export function BfsGraphScene({ onGoToLayer }: ProblemSceneProps) {
  const [wave, setWave] = useState(0);
  const current = BFS_WAVES[Math.min(wave, BFS_WAVES.length - 1)]!;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            Visual Explanation · Level-by-Level Wavefront
          </span>
          <h3 className="text-base font-semibold text-text-primary">
            Exploring Nearest Neighbors First with a Queue
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={wave >= BFS_WAVES.length - 1}
            onClick={() => setWave((w) => Math.min(BFS_WAVES.length - 1, w + 1))}
          >
            <StepForward className="h-3.5 w-3.5" />
            Next Wave
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setWave(0)}>
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-12">
        <div className="rounded-xl border border-border-subtle bg-bg-primary/60 p-3 sm:col-span-7">
          <svg viewBox="0 0 360 220" className="w-full" role="img" aria-label="BFS level-by-level graph">
            {GRAPH_EDGES.map(([u, v]) => {
              const nu = GRAPH_NODES.find((n) => n.id === u)!;
              const nv = GRAPH_NODES.find((n) => n.id === v)!;
              return (
                <line
                  key={`${u}-${v}`}
                  x1={nu.x}
                  y1={nu.y}
                  x2={nv.x}
                  y2={nv.y}
                  stroke="var(--border-strong)"
                  strokeWidth="2"
                />
              );
            })}
            {GRAPH_NODES.map((node) => {
              const isFrontier = current.frontier.includes(node.id);
              const isVisited = current.visited.includes(node.id);
              return (
                <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                  <circle
                    r="18"
                    fill={
                      isFrontier
                        ? 'var(--accent-primary)'
                        : isVisited
                          ? 'var(--accent-soft)'
                          : 'var(--bg-secondary)'
                    }
                    stroke={isVisited ? 'var(--accent-primary)' : 'var(--border-strong)'}
                    strokeWidth="2"
                  />
                  <text
                    y="5"
                    textAnchor="middle"
                    fontSize="13"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                    fill={isFrontier ? '#FFFFFF' : 'var(--text-primary)'}
                  >
                    {node.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-col justify-between space-y-3 rounded-xl border border-border-subtle bg-bg-secondary p-4 text-xs sm:col-span-5">
          <div className="space-y-2">
            <div className="font-semibold text-text-primary">{current.desc}</div>
            <div>
              <span className="text-text-muted">Queue Frontier: </span>
              <span className="font-mono font-semibold text-[var(--accent-primary)]">
                [{current.frontier.join(', ')}]
              </span>
            </div>
            <div>
              <span className="text-text-muted">Visited Order: </span>
              <span className="font-mono text-text-primary">
                {current.visited.join(' → ')}
              </span>
            </div>
          </div>
          <Button size="sm" variant="secondary" onClick={() => onGoToLayer?.('dry-run')}>
            View Code Dry Run →
          </Button>
        </div>
      </div>
    </Card>
  );
}
