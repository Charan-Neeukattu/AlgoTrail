export function AuthIllustration({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <svg
        viewBox="0 0 360 88"
        className="w-full rounded-xl border border-border-subtle bg-bg-secondary/90 p-2"
        role="img"
        aria-label="AlgoTrail connected algorithm path"
      >
        <defs>
          <pattern id="auth-grid-compact" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="var(--border-subtle)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="360" height="88" rx="8" fill="url(#auth-grid-compact)" />
        <path
          d="M 38 56 L 116 32 L 194 52 L 272 28 L 326 44"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {[
          { x: 38, y: 56, label: 'Problem', active: false, done: true },
          { x: 116, y: 32, label: 'Visual', active: false, done: true },
          { x: 194, y: 52, label: 'Dry Run', active: true, done: false },
          { x: 272, y: 28, label: 'Code', active: false, done: false },
          { x: 326, y: 44, label: 'Master', active: false, done: false },
        ].map((node) => (
          <g key={node.label} transform={`translate(${node.x}, ${node.y})`}>
            {node.active && (
              <circle
                r="13"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="1.5"
                strokeOpacity="0.35"
                className="motion-safe:animate-pulse"
              />
            )}
            <circle
              r={node.active ? 9 : 7.5}
              fill={node.active || node.done ? 'var(--accent-primary)' : 'var(--bg-secondary)'}
              stroke={node.active || node.done ? 'var(--accent-primary)' : 'var(--border-strong)'}
              strokeWidth="1.8"
            />
            <text
              y="21"
              textAnchor="middle"
              fontSize="9"
              fontFamily="Inter, sans-serif"
              fontWeight="600"
              fill="var(--text-secondary)"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 540 340"
      className="w-full rounded-2xl border border-border-subtle bg-bg-secondary shadow-sm"
      role="img"
      aria-label="Interactive algorithm visualization showing arrays, binary trees, graph nodes, and synchronized code execution"
    >
      <defs>
        <pattern id="auth-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--border-subtle)" strokeWidth="0.6" />
        </pattern>
      </defs>

      {/* Warm grid canvas */}
      <rect width="540" height="340" rx="14" fill="url(#auth-grid)" />

      {/* Top Window Chrome */}
      <rect x="0" y="0" width="540" height="34" rx="14" fill="var(--bg-tertiary)" />
      <rect x="0" y="20" width="540" height="14" fill="var(--bg-tertiary)" />
      <line x1="0" y1="34" x2="540" y2="34" stroke="var(--border-subtle)" strokeWidth="1" />
      <circle cx="20" cy="17" r="4" fill="var(--border-strong)" />
      <circle cx="34" cy="17" r="4" fill="var(--border-strong)" />
      <circle cx="48" cy="17" r="4" fill="var(--border-strong)" />
      <text
        x="72"
        y="21"
        fontSize="10.5"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="600"
        fill="var(--text-muted)"
      >
        algotrail · interactive trace &amp; dry run
      </text>
      <rect x="442" y="9" width="80" height="16" rx="8" fill="var(--accent-soft)" />
      <text
        x="482"
        y="20"
        textAnchor="middle"
        fontSize="9.5"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="600"
        fill="var(--accent-primary)"
      >
        Step 3 / 6
      </text>

      {/* 1. Array with Binary Search Pointers (Top Left) */}
      <g transform="translate(24, 52)">
        <text
          x="0"
          y="10"
          fontSize="9.5"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
          letterSpacing="0.06em"
          fill="var(--text-muted)"
        >
          SORTED ARRAY · SEARCH SPACE
        </text>
        {[3, 8, 12, 16, 23, 38].map((val, idx) => {
          const inWindow = idx >= 2 && idx <= 5;
          const isMid = idx === 3;
          return (
            <g key={val} transform={`translate(${idx * 44}, 20)`}>
              <rect
                width="38"
                height="32"
                rx="6"
                fill={
                  isMid
                    ? 'var(--accent-primary)'
                    : inWindow
                      ? 'var(--accent-soft)'
                      : 'var(--bg-primary)'
                }
                stroke={isMid ? 'var(--accent-primary)' : 'var(--border-strong)'}
                strokeWidth={isMid ? '1.8' : '1.1'}
              />
              <text
                x="19"
                y="20"
                textAnchor="middle"
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fontWeight="700"
                fill={isMid ? '#FFFFFF' : 'var(--text-primary)'}
              >
                {val}
              </text>
              {idx === 2 && (
                <text
                  x="19"
                  y="45"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="var(--accent-primary)"
                >
                  low
                </text>
              )}
              {isMid && (
                <text
                  x="19"
                  y="45"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="var(--accent-primary)"
                >
                  mid
                </text>
              )}
              {idx === 5 && (
                <text
                  x="19"
                  y="45"
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="700"
                  fill="var(--text-muted)"
                >
                  high
                </text>
              )}
            </g>
          );
        })}
      </g>

      {/* 2. Synchronized Code Execution Card (Top Right) */}
      <g transform="translate(306, 52)">
        <rect
          width="210"
          height="108"
          rx="10"
          fill="var(--bg-primary)"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
        <text
          x="12"
          y="19"
          fontSize="9.5"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
          fill="var(--text-muted)"
        >
          CODE EXECUTION
        </text>
        <line x1="0" y1="27" x2="210" y2="27" stroke="var(--border-subtle)" strokeWidth="1" />

        {/* Highlighted executing line */}
        <rect x="4" y="51" width="202" height="20" rx="4" fill="var(--accent-soft)" />
        <rect x="4" y="51" width="3" height="20" rx="1.5" fill="var(--accent-primary)" />

        <text x="12" y="43" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="var(--text-muted)">
          1  while (low &lt;= high) {'{'}
        </text>
        <text
          x="12"
          y="64"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="700"
          fill="var(--accent-primary)"
        >
          2    mid = (low + high) / 2;
        </text>
        <text x="12" y="83" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="var(--text-secondary)">
          3    if (a[mid] == target)
        </text>
        <text x="12" y="99" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="var(--text-muted)">
          4      return mid;
        </text>
      </g>

      {/* 3. Binary Tree Traversal (Bottom Left) */}
      <g transform="translate(24, 176)">
        <rect
          width="218"
          height="140"
          rx="10"
          fill="var(--bg-primary)"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
        <text
          x="12"
          y="19"
          fontSize="9.5"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
          fill="var(--text-muted)"
        >
          BINARY TREE · RECURSION
        </text>
        {/* Tree edges */}
        <line x1="109" y1="48" x2="64" y2="82" stroke="var(--accent-primary)" strokeWidth="2" />
        <line x1="109" y1="48" x2="154" y2="82" stroke="var(--border-strong)" strokeWidth="1.6" />
        <line x1="64" y1="82" x2="40" y2="116" stroke="var(--border-strong)" strokeWidth="1.6" />
        <line x1="64" y1="82" x2="88" y2="116" stroke="var(--accent-primary)" strokeWidth="2" />
        <line x1="154" y1="82" x2="178" y2="116" stroke="var(--border-strong)" strokeWidth="1.6" />

        {/* Tree nodes */}
        {[
          { x: 109, y: 48, val: '10', active: false, visited: true },
          { x: 64, y: 82, val: '6', active: false, visited: true },
          { x: 154, y: 82, val: '15', active: false, visited: false },
          { x: 40, y: 116, val: '3', active: false, visited: false },
          { x: 88, y: 116, val: '8', active: true, visited: false },
          { x: 178, y: 116, val: '20', active: false, visited: false },
        ].map((n) => (
          <g key={n.val} transform={`translate(${n.x}, ${n.y})`}>
            {n.active && (
              <circle
                r="17"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="1.5"
                strokeOpacity="0.4"
                className="motion-safe:animate-pulse"
              />
            )}
            <circle
              r="13"
              fill={
                n.active
                  ? 'var(--accent-primary)'
                  : n.visited
                    ? 'var(--accent-soft)'
                    : 'var(--bg-secondary)'
              }
              stroke={n.active || n.visited ? 'var(--accent-primary)' : 'var(--border-strong)'}
              strokeWidth="1.8"
            />
            <text
              y="4"
              textAnchor="middle"
              fontSize="10.5"
              fontFamily="JetBrains Mono, monospace"
              fontWeight="700"
              fill={n.active ? '#FFFFFF' : 'var(--text-primary)'}
            >
              {n.val}
            </text>
          </g>
        ))}
      </g>

      {/* 4. Connected Learning Trail / Graph Nodes (Bottom Right) */}
      <g transform="translate(258, 176)">
        <rect
          width="258"
          height="140"
          rx="10"
          fill="var(--bg-primary)"
          stroke="var(--border-subtle)"
          strokeWidth="1.2"
        />
        <text
          x="12"
          y="19"
          fontSize="9.5"
          fontFamily="Inter, sans-serif"
          fontWeight="700"
          letterSpacing="0.05em"
          fill="var(--text-muted)"
        >
          CONNECTED LEARNING TRAIL
        </text>
        {/* Graph edges */}
        <path
          d="M 38 96 L 96 58 L 160 82 L 222 48"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M 96 58 L 130 112 L 194 108 L 222 48"
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {[
          { x: 38, y: 96, label: 'Math', done: true, active: false },
          { x: 96, y: 58, label: 'Arrays', done: true, active: false },
          { x: 160, y: 82, label: 'Graphs', done: false, active: true },
          { x: 222, y: 48, label: 'DP', done: false, active: false },
          { x: 130, y: 112, label: 'Trees', done: false, active: false },
          { x: 194, y: 108, label: 'Tries', done: false, active: false },
        ].map((g) => (
          <g key={g.label} transform={`translate(${g.x}, ${g.y})`}>
            {g.active && (
              <circle
                r="16"
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="1.5"
                strokeOpacity="0.4"
                className="motion-safe:animate-pulse"
              />
            )}
            <circle
              r={g.active ? 12 : 10}
              fill={
                g.active
                  ? 'var(--accent-primary)'
                  : g.done
                    ? 'var(--accent-soft)'
                    : 'var(--bg-secondary)'
              }
              stroke={g.active || g.done ? 'var(--accent-primary)' : 'var(--border-strong)'}
              strokeWidth="1.8"
            />
            <text
              y="22"
              textAnchor="middle"
              fontSize="9"
              fontFamily="Inter, sans-serif"
              fontWeight="600"
              fill="var(--text-secondary)"
            >
              {g.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}
