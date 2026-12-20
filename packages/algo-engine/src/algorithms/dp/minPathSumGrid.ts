import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const minPathSchema = z.object({
  preset: z.enum(['standard-3x3', 'ridge-3x4', 'flat-2x3']),
});

type MinPathInput = z.infer<typeof minPathSchema>;

const PRESETS: Record<MinPathInput['preset'], number[][]> = {
  'standard-3x3': [
    [1, 3, 1],
    [1, 5, 1],
    [4, 2, 1],
  ],
  'ridge-3x4': [
    [5, 9, 6, 1],
    [11, 5, 2, 3],
    [4, 2, 8, 1],
  ],
  'flat-2x3': [
    [1, 2, 3],
    [4, 5, 6],
  ],
};

const MIN_PATH_CODE = `function minPathSum(grid: number[][]): number {
  const m = grid.length, n = grid[0].length;
  const dp = Array.from({ length: m }, () => new Array(n).fill(0));
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (r === 0 && c === 0) dp[r][c] = grid[0][0];
      else {
        const top = r > 0 ? dp[r - 1][c] : Infinity;
        const left = c > 0 ? dp[r][c - 1] : Infinity;
        dp[r][c] = grid[r][c] + Math.min(top, left);
      }
    }
  }
  return dp[m - 1][n - 1];
}`;

function generateMinPathTrace({ preset }: MinPathInput): VisualizationTrace {
  const grid = PRESETS[preset];
  const m = grid.length;
  const n = grid[0]!.length;
  const dp = Array.from({ length: m }, () => new Array<number>(n).fill(0));
  const rowHeaders = Array.from({ length: m }, (_, r) => `r${r}`);
  const colHeaders = Array.from({ length: n }, (_, c) => `c${c}`);
  const makeRows = () =>
    dp.map((row, r) => row.map((value, c) => ({ id: `g-${r}-${c}`, value })));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 6, python: 3, typescript: 3 },
      eventType: 'init',
      explanation: `Compute minimum cost path in ${m}x${n} grid (${preset}).`,
      variables: { m, n },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
      highlights: {},
    },
  ];

  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (r === 0 && c === 0) {
        dp[r]![c] = grid[0]![0]!;
      } else {
        const top = r > 0 ? dp[r - 1]![c]! : Infinity;
        const left = c > 0 ? dp[r]![c - 1]! : Infinity;
        dp[r]![c] = grid[r]![c]! + Math.min(top, left);
      }
      frames.push({
        stepIndex: frames.length,
        lineNumber: 10,
        lineNumbers: { cpp: 12, python: 10, typescript: 10 },
        eventType: 'update',
        explanation: `dp[${r}][${c}] = grid[${r}][${c}] (${grid[r]![c]}) + min(top, left) = ${dp[r]![c]}.`,
        variables: { r, c, cellCost: grid[r]![c]!, dpVal: dp[r]![c]! },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
        highlights: { updated: [`g-${r}-${c}`] },
      });
    }
  }

  const ans = dp[m - 1]![n - 1]!;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 15, python: 11, typescript: 14 },
    eventType: 'complete',
    explanation: `Minimum path sum to bottom-right = ${ans}.`,
    variables: { minPathSum: ans },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows(), resultSummary: `Min Sum = ${ans}` },
    highlights: { solutionPath: [`g-${m - 1}-${n - 1}`] },
  });

  return { algorithmId: 'min-path-sum-grid', approachId: 'tabulation-2d', frames, finalResult: String(ans) };
}

export const minPathSumGridAlgorithm: AlgorithmDefinition<MinPathInput> = {
  id: 'min-path-sum-grid',
  slug: 'min-path-sum-grid',
  title: 'Minimum Path Sum in Grid',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '2D Grid DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: ['Grid Unique Paths'],
  shortDescription: 'Find a path from top-left to bottom-right minimizing the sum of cell weights.',
  problemStatement: 'Given an m x n grid filled with non-negative numbers, find a path from top-left to bottom-right moving only right or down which minimizes the sum of all numbers along its path.',
  inputFormat: 'Matrix dimensions m, n followed by m*n integers.',
  outputFormat: 'Minimum path sum.',
  visualExplanation: 'Each cell accumulates its own cost plus the cheaper of arriving from top (r-1, c) or left (r, c-1).',
  examples: [
    { input: '[[1,3,1],[1,5,1],[4,2,1]]', output: '7', explanation: 'Path 1 -> 3 -> 1 -> 1 -> 1 sums to 7.' },
    { input: '[[1,2,3],[4,5,6]]', output: '12', explanation: 'Path 1 -> 2 -> 3 -> 6 sums to 12.' },
  ],
  constraints: ['1 <= m, n <= 200'],
  intuition: ['Direct weighted extension of Grid Unique Paths.'],
  keyTakeaways: ['Can be space-optimized to a single 1D row array of length n.'],
  edgeCases: [{ label: '1x1 grid', input: '[[5]]', expected: '5' }],
  commonMistakes: ['Using 0 instead of +Infinity for out-of-bounds top/left borders.'],
  interviewFollowUps: ['What if diagonal moves are also allowed?'],
  defaultInput: { preset: 'standard-3x3' },
  rawDefaultInputs: { preset: 'standard-3x3' },
  inputFields: [{ key: 'preset', label: 'Grid Preset (standard-3x3, ridge-3x4, flat-2x3)', placeholder: 'standard-3x3', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = minPathSchema.safeParse({ preset: (raw.preset ?? '').trim() });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Use standard-3x3, ridge-3x4, or flat-2x3.' };
  },
  inputSchema: minPathSchema,
  approaches: [
    {
      id: 'tabulation-2d',
      name: '2D Cost Tabulation',
      tier: 'optimal',
      description: 'Accumulate minimum incoming path cost per cell.',
      intuition: 'Only top and left neighbors can precede (r, c).',
      pseudocode: 'dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])',
      timeComplexity: 'O(m * n)',
      spaceComplexity: 'O(m * n)',
      complexityExplanation: 'Visits each cell once.',
      codeLanguage: 'typescript',
      displayCode: MIN_PATH_CODE,
      generateTrace: generateMinPathTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int m, n; if (!(cin >> m >> n)) return 0;\n  vector<int> dp(n, 1e9); dp[0] = 0;\n  for (int r = 0; r < m; r++) {\n    for (int c = 0; c < n; c++) {\n      int v; cin >> v;\n      int best = dp[c];\n      if (c > 0) best = min(best, dp[c - 1]);\n      dp[c] = v + best;\n    }\n  }\n  cout << dp[n - 1];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nm, n = data[0], data[1]\ndp = [10**15] * n; dp[0] = 0\nidx = 2\nfor _ in range(m):\n    for c in range(n):\n        v = data[idx]; idx += 1\n        best = dp[c] if c == 0 else min(dp[c], dp[c - 1])\n        dp[c] = v + best\nprint(dp[-1])`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint minPathSum(vector<vector<int>>& grid) { return 0; }`,
    python: `def min_path_sum(grid: list[list[int]]) -> int:\n    return 0`,
    typescript: MIN_PATH_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '3x3 Grid', inputSummary: '3 3\n1 3 1\n1 5 1\n4 2 1', expectedOutput: '7' },
    { id: 'tc-2', label: '2x3 Grid', inputSummary: '2 3\n1 2 3\n4 5 6', expectedOutput: '12' },
  ],
};
