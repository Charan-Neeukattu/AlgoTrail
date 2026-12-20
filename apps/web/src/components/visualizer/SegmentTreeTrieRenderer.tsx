import type { SegmentTreeVisualState, StepHighlights, TrieVisualState } from '@algovision/engine';

export function SegmentTreeTrieRenderer({
  state,
  highlights,
}: {
  state: SegmentTreeVisualState | TrieVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <svg viewBox="0 0 360 220" className="h-52 w-full max-w-md overflow-visible">
        {state.nodes.map((node) => {
          if (!node.parentId) return null;
          const parent = state.nodes.find((n) => n.id === node.parentId);
          if (!parent) return null;
          return (
            <line
              key={`${parent.id}-${node.id}`}
              x1={parent.x}
              y1={parent.y}
              x2={node.x}
              y2={node.y}
              stroke="rgba(148,163,184,0.38)"
              strokeWidth={2}
            />
          );
        })}
        {state.nodes.map((node) => {
          const isActive = highlights.active?.includes(node.id);
          const isSolution = highlights.solutionPath?.includes(node.id);
          const stroke = isSolution ? '#10b981' : isActive ? '#f59e0b' : 'rgba(148,163,184,0.45)';
          const fill = isSolution ? 'rgba(16,185,129,0.22)' : isActive ? 'rgba(245,158,11,0.22)' : '#131b2e';
          const label = 'label' in node ? node.label : node.char;
          return (
            <g key={node.id}>
              <circle cx={node.x} cy={node.y} r={17} fill={fill} stroke={stroke} strokeWidth={2} />
              <text x={node.x} y={node.y + 4} textAnchor="middle" fill="#f1f5f9" className="font-mono text-xs">
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
