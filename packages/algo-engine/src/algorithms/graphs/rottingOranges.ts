import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const rotSchema = z.object({
  preset: z.enum(['standard-3x3', 'impossible-3x3', 'already-rotten']),
});

type RotInput = z.infer<typeof rotSchema>;

const PRESETS: Record<RotInput['preset'], number[][]> = {
  'standard-3x3': [
    [2, 1, 1],
    [1, 1, 0],
    [0, 1, 1],
  ],
  'impossible-3x3': [
    [2, 1, 1],
    [0, 1, 1],
    [1, 0, 1],
  ],
  'already-rotten': [
    [0, 2],
    [2, 0],
  ],
};

const ROTTING_CODE = `function orangesRotting(grid: number[][]): number {
  const m = grid.length, n = grid[0].length, q: Array<[number, number]> = [];
  let fresh = 0, minutes = 0;
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) {
    if (grid[r][c] === 2) q.push([r, c]);
    else if (grid[r][c] === 1) fresh++;
  }
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  while (q.length > 0 && fresh > 0) {
    const sz = q.length;
    for (let k = 0; k < sz; k++) {
      const [r, c] = q.shift()!;
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr][nc] === 1) {
          grid[nr][nc] = 2; fresh--; q.push([nr, nc]);
        }
      }
    }
    minutes++;
  }
  return fresh === 0 ? minutes : -1;
}`;

function generateRottingTrace({ preset }: RotInput): VisualizationTrace {
  const grid = PRESETS[preset].map((row) => [...row]);
  const m = grid.length;
  const n = grid[0]!.length;
  const rowHeaders = Array.from({ length: m }, (_, r) => `r${r}`);
  const colHeaders = Array.from({ length: n }, (_, c) => `c${c}`);
  const makeRows = () => grid.map((row, r) => row.map((v, c) => ({ id: `g-${r}-${c}`, value: v })));

  const q: Array<[number, number]> = [];
  let fresh = 0;
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r]![c] === 2) q.push([r, c]);
      else if (grid[r]![c] === 1) fresh++;
    }
  }

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 8, python: 6, typescript: 3 },
      eventType: 'init',
      explanation: `Seed BFS queue with ${q.length} initially rotten orange(s). Fresh count = ${fresh}.`,
      variables: { minutes: 0, fresh, queueSize: q.length },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
      highlights: {},
    },
  ];

  let minutes = 0;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
  while (q.length > 0 && fresh > 0) {
    const sz = q.length;
    const newlyRotten: string[] = [];
    for (let k = 0; k < sz; k++) {
      const [r, c] = q.shift()!;
      for (const [dr, dc] of dirs) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < m && nc >= 0 && nc < n && grid[nr]![nc] === 1) {
          grid[nr]![nc] = 2;
          fresh--;
          q.push([nr, nc]);
          newlyRotten.push(`g-${nr}-${nc}`);
        }
      }
    }
    minutes++;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 19,
      lineNumbers: { cpp: 16, python: 17, typescript: 19 },
      eventType: 'update',
      explanation: `Minute ${minutes}: rotted ${newlyRotten.length} neighbor(s), remaining fresh = ${fresh}.`,
      variables: { minutes, fresh, rottedThisWave: newlyRotten.length },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
      highlights: { updated: newlyRotten },
    });
  }

  const ans = fresh === 0 ? minutes : -1;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 22,
    lineNumbers: { cpp: 18, python: 18, typescript: 22 },
    eventType: 'complete',
    explanation: ans >= 0 ? `All oranges rotted in ${ans} minute(s).` : `Unreachable fresh oranges remain: returning -1.`,
    variables: { result: ans },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows(), resultSummary: `Minutes = ${ans}` },
    highlights: {},
  });

  return { algorithmId: 'rotting-oranges', approachId: 'multi-source-bfs', frames, finalResult: String(ans) };
}

export const rottingOrangesAlgorithm: AlgorithmDefinition<RotInput> = {
  id: 'rotting-oranges',
  slug: 'rotting-oranges',
  title: 'Rotting Oranges (Multi-Source BFS)',
  topic: 'graphs',
  topicLabel: 'Graphs',
  subtopic: 'Graph Representation & Traversals',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: ['Graph Breadth-First Search (BFS)'],
  shortDescription: 'Find minimum minutes until all fresh oranges rot via simultaneous multi-source BFS.',
  problemStatement: 'In an m x n grid (0=empty, 1=fresh, 2=rotten), every minute any fresh orange 4-directionally adjacent to a rotten orange becomes rotten. Return minimum minutes until none are fresh, or -1 if impossible.',
  inputFormat: 'Matrix dimensions m, n followed by grid values (0, 1, 2).',
  outputFormat: 'Minimum minutes or -1.',
  visualExplanation: 'Push all initially rotten cells into the BFS queue at t=0 so rot spreads outward simultaneously in level-order waves.',
  examples: [
    { input: '[[2,1,1],[1,1,0],[0,1,1]]', output: '4', explanation: '4 BFS waves rot all fresh oranges.' },
    { input: '[[2,1,1],[0,1,1],[1,0,1]]', output: '-1', explanation: 'Bottom-left fresh orange is isolated and never rots.' },
  ],
  constraints: ['1 <= m, n <= 10'],
  intuition: ['Multi-source BFS models simultaneous spread in unweighted grids.'],
  keyTakeaways: ['Track remaining fresh count to return 0 immediately if no fresh oranges exist.'],
  edgeCases: [{ label: 'Isolated fresh orange', input: '[[2,1,1],[0,1,1],[1,0,1]]', expected: '-1' }],
  commonMistakes: ['Running separate BFS per rotten cell instead of seeding all at t=0.'],
  interviewFollowUps: ['Compare this with 0/1 Matrix nearest cell distance.'],
  defaultInput: { preset: 'standard-3x3' },
  rawDefaultInputs: { preset: 'standard-3x3' },
  inputFields: [{ key: 'preset', label: 'Grid Preset (standard-3x3, impossible-3x3, already-rotten)', placeholder: 'standard-3x3', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = rotSchema.safeParse({ preset: (raw.preset ?? '').trim() });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Use standard-3x3, impossible-3x3, or already-rotten.' };
  },
  inputSchema: rotSchema,
  approaches: [
    {
      id: 'multi-source-bfs',
      name: 'Multi-Source Level-Order BFS',
      tier: 'optimal',
      description: 'Simultaneous BFS waves from all initially rotten oranges.',
      intuition: 'Each queue level equals 1 elapsed minute.',
      pseudocode: 'enqueue all 2s; while q && fresh>0: process level, minutes++',
      timeComplexity: 'O(m * n)',
      spaceComplexity: 'O(m * n)',
      complexityExplanation: 'Each cell is enqueued at most once.',
      codeLanguage: 'typescript',
      displayCode: ROTTING_CODE,
      generateTrace: generateRottingTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() {\n  int m, n; if (!(cin >> m >> n)) return 0;\n  vector<vector<int>> g(m, vector<int>(n)); queue<pair<int,int>> q; int fresh = 0;\n  for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) { cin >> g[i][j]; if (g[i][j]==2) q.push({i,j}); else if (g[i][j]==1) fresh++; }\n  int mins = 0, dr[4]={1,-1,0,0}, dc[4]={0,0,1,-1};\n  while (!q.empty() && fresh > 0) {\n    int sz = q.size(); while (sz--) {\n      auto [r, c] = q.front(); q.pop();\n      for (int d = 0; d < 4; d++) { int nr = r+dr[d], nc = c+dc[d]; if (nr>=0 && nr<m && nc>=0 && nc<n && g[nr][nc]==1) { g[nr][nc]=2; fresh--; q.push({nr,nc}); } }\n    }\n    mins++;\n  }\n  cout << (fresh == 0 ? mins : -1);\n  return 0;\n}`,
    python: `import sys\nfrom collections import deque\ndata = list(map(int, sys.stdin.read().strip().split()))\nm, n = data[0], data[1]\ng = [data[2+i*n:2+(i+1)*n] for i in range(m)]\nq = deque(); fresh = 0\nfor r in range(m):\n    for c in range(n):\n        if g[r][c] == 2: q.append((r, c))\n        elif g[r][c] == 1: fresh += 1\nmins = 0\nwhile q and fresh > 0:\n    for _ in range(len(q)):\n        r, c = q.popleft()\n        for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):\n            nr, nc = r+dr, c+dc\n            if 0 <= nr < m and 0 <= nc < n and g[nr][nc] == 1:\n                g[nr][nc] = 2; fresh -= 1; q.append((nr, nc))\n    mins += 1\nprint(mins if fresh == 0 else -1)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint orangesRotting(vector<vector<int>>& grid) { return 0; }`,
    python: `def oranges_rotting(grid: list[list[int]]) -> int:\n    return 0`,
    typescript: ROTTING_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard 3x3', inputSummary: '3 3\n2 1 1\n1 1 0\n0 1 1', expectedOutput: '4' },
    { id: 'tc-2', label: 'Impossible', inputSummary: '3 3\n2 1 1\n0 1 1\n1 0 1', expectedOutput: '-1' },
  ],
};
