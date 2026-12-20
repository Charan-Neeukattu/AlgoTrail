import type { GraphVisualState, StepHighlights } from '@algovision/engine';

export function GraphRenderer({
  state,
  highlights,
}: {
  state: GraphVisualState;
  highlights: StepHighlights;
}) {
  const hasDirected = state.edges.some((e) => e.directed);

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <svg
        viewBox="0 0 360 260"
        className="h-56 w-full max-w-md overflow-visible"
        role="img"
        aria-label="Graph traversal visualization"
      >
        {hasDirected && (
          <defs>
            <marker
              id="arrow-head"
              markerWidth="8"
              markerHeight="8"
              refX="24"
              refY="3"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L0,6 L7,3 z" fill="rgba(148,163,184,0.65)" />
            </marker>
          </defs>
        )}

        {state.edges.map((edge) => {
          const from = state.nodes.find((n) => n.id === edge.from);
          const to = state.nodes.find((n) => n.id === edge.to);
          if (!from || !to) return null;
          const isComparing = highlights.comparing?.includes(edge.id);
          const midX = (from.x + to.x) / 2;
          const midY = (from.y + to.y) / 2;
          return (
            <g key={edge.id}>
              <line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={isComparing ? '#8b5cf6' : 'rgba(148,163,184,0.35)'}
                strokeWidth={isComparing ? 3 : 2}
                markerEnd={edge.directed ? 'url(#arrow-head)' : undefined}
              />
              {edge.weight !== undefined && (
                <g>
                  <circle
                    cx={midX}
                    cy={midY}
                    r={10}
                    fill="var(--bg-secondary)"
                    stroke="var(--border-strong)"
                    strokeWidth={1.2}
                  />
                  <text
                    x={midX}
                    y={midY + 3.5}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    className="font-mono text-[10px] font-bold"
                  >
                    {edge.weight}
                  </text>
                </g>
              )}
            </g>
          );
        })}

        {state.nodes.map((node) => {
          const isActive = highlights.active?.includes(node.id);
          const isUpdated = highlights.updated?.includes(node.id);
          const isDone = highlights.done?.includes(node.id);
          const isSolution = highlights.solutionPath?.includes(node.id);

          let fill = 'var(--bg-secondary)';
          let stroke = 'var(--border-strong)';
          let textFill = 'var(--text-primary)';

          if (isSolution) {
            fill = '#10b981';
            stroke = '#059669';
            textFill = '#ffffff';
          } else if (isActive) {
            fill = '#f59e0b';
            stroke = '#d97706';
            textFill = '#0f172a';
          } else if (isUpdated) {
            fill = '#06b6d4';
            stroke = '#0891b2';
            textFill = '#0f172a';
          } else if (isDone) {
            fill = '#3b82f6';
            stroke = '#2563eb';
            textFill = '#ffffff';
          }

          return (
            <g key={node.id}>
              <circle cx={node.x} cy={node.y} r={20} fill={fill} stroke={stroke} strokeWidth={2.2} />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fill={textFill}
                className="font-mono text-xs font-semibold"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="font-mono text-text-muted">Frontier:</span>
        {state.queueOrFrontier.length === 0 ? (
          <span className="rounded border border-border-subtle px-2 py-0.5 font-mono text-text-muted">
            empty
          </span>
        ) : (
          state.queueOrFrontier.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="rounded border border-accent-cyan/30 bg-accent-cyan/10 px-2 py-0.5 font-mono text-accent-cyan"
            >
              {item}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
