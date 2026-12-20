import type { StepHighlights, TreeVisualState } from '@algovision/engine';

export function TreeRenderer({
  state,
  highlights,
}: {
  state: TreeVisualState;
  highlights: StepHighlights;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <svg
        viewBox="0 0 360 220"
        className="h-52 w-full max-w-md overflow-visible"
        role="img"
        aria-label="Binary tree visualization"
      >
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
          const isSolution = highlights.solutionPath?.includes(node.id);
          const isActive = highlights.active?.includes(node.id);
          const isUpdated = highlights.updated?.includes(node.id);
          const isDone = highlights.done?.includes(node.id);

          let fill = '#131b2e';
          let stroke = 'rgba(148,163,184,0.45)';
          if (isSolution) {
            fill = 'rgba(16, 185, 129, 0.25)';
            stroke = '#10b981';
          } else if (isActive) {
            fill = 'rgba(245, 158, 11, 0.25)';
            stroke = '#f59e0b';
          } else if (isUpdated) {
            fill = 'rgba(6, 182, 212, 0.25)';
            stroke = '#06b6d4';
          } else if (isDone) {
            fill = 'rgba(59, 130, 246, 0.22)';
            stroke = '#3b82f6';
          }

          return (
            <g key={node.id}>
              <circle cx={node.x} cy={node.y} r={18} fill={fill} stroke={stroke} strokeWidth={2} />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fill="#f1f5f9"
                className="font-mono text-xs font-semibold"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {state.traversalOrder && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
          <span className="font-mono text-text-muted">Order:</span>
          {state.traversalOrder.length === 0 ? (
            <span className="font-mono text-text-muted">[]</span>
          ) : (
            state.traversalOrder.map((v, idx) => (
              <span
                key={`${v}-${idx}`}
                className="rounded border border-accent-cyan/30 bg-accent-cyan/10 px-2 py-0.5 font-mono text-accent-cyan"
              >
                {v}
              </span>
            ))
          )}
        </div>
      )}
    </div>
  );
}
