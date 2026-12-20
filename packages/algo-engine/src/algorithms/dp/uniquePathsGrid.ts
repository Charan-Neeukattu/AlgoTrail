import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const pathsSchema = z.object({
  m: z.number().int().min(1).max(7),
  n: z.number().int().min(1).max(7),
});

type PathsInput = z.infer<typeof pathsSchema>;

const PATHS_CODE = `function uniquePaths(m: number, n: number): number {
  const dp = Array.from({ length: m }, () => new Array(n).fill(1));
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
    }
  }
  return dp[m - 1][n - 1];
}`;

function generatePathsTrace({ m, n }: PathsInput): VisualizationTrace {
  const dp = Array.from({ length: m }, () => new Array<number>(n).fill(1));
  const rowHeaders = Array.from({ length: m }, (_, r) => `r${r}`);
  const colHeaders = Array.from({ length: n }, (_, c) => `c${c}`);
  const makeRows = () =>
    dp.map((row, r) => row.map((value, c) => ({ id: `g-${r}-${c}`, value })));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 5, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Initialize ${m}x${n} grid with 1s along row 0 and col 0 (only one straight path).`,
      variables: { m, n },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
      highlights: {},
    },
  ];

  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      dp[r]![c] = dp[r - 1]![c]! + dp[r]![c - 1]!;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 5,
        lineNumbers: { cpp: 6, python: 6, typescript: 5 },
        eventType: 'update',
        explanation: `dp[${r}][${c}] = top (${dp[r - 1]![c]}) + left (${dp[r]![c - 1]}) = ${dp[r]![c]}.`,
        variables: { r, c, top: dp[r - 1]![c]!, left: dp[r]![c - 1]!, ways: dp[r]![c]! },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
        highlights: { updated: [`g-${r}-${c}`], comparing: [`g-${r - 1}-${c}`, `g-${r}-${c - 1}`] },
      });
    }
  }

  const ans = dp[m - 1]![n - 1]!;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 7, python: 7, typescript: 8 },
    eventType: 'complete',
    explanation: `Total unique paths in ${m}x${n} grid = ${ans}.`,
    variables: { uniquePaths: ans },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows(), resultSummary: `Paths = ${ans}` },
    highlights: { solutionPath: [`g-${m - 1}-${n - 1}`] },
  });

  return { algorithmId: 'unique-paths-grid', approachId: 'tabulation-2d', frames, finalResult: String(ans) };
}

export const uniquePathsGridAlgorithm: AlgorithmDefinition<PathsInput> = {
  id: 'unique-paths-grid',
  slug: 'unique-paths-grid',
  title: 'Grid Unique Paths',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '2D Grid DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: [],
  shortDescription: 'Count distinct paths from top-left to bottom-right moving only right or down.',
  problemStatement: 'A robot sits at top-left (0, 0) of an m x n grid and can only move down or right. How many unique paths lead to bottom-right (m-1, n-1)?',
  inputFormat: 'Two integers m and n.',
  outputFormat: 'Total number of unique paths.',
  visualExplanation: 'Every cell (r, c) is reachable only from above (r-1, c) or left (r, c-1), so ways(r, c) = ways(r-1, c) + ways(r, c-1).',
  examples: [
    { input: 'm = 3, n = 7', output: '28', explanation: 'C(8, 2) = 28.' },
    { input: 'm = 1, n = 5', output: '1', explanation: 'Single row has only 1 straight path.' },
  ],
  constraints: ['1 <= m, n <= 100'],
  intuition: ['2D grid tabulation mirrors Pascal’s triangle rotated 45 degrees.'],
  keyTakeaways: ['Can also be computed in O(min(m, n)) using combinations C(m + n - 2, m - 1).'],
  edgeCases: [{ label: '1xN grid', input: 'm=1, n=5', expected: '1' }],
  commonMistakes: ['Forgetting to initialize the first row and first column to 1.'],
  interviewFollowUps: ['How do you adapt when certain grid cells have obstacles?'],
  defaultInput: { m: 3, n: 4 },
  rawDefaultInputs: { m: '3', n: '4' },
  inputFields: [
    { key: 'm', label: 'Rows m', placeholder: '3', type: 'number' },
    { key: 'n', label: 'Cols n', placeholder: '4', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const parsed = pathsSchema.safeParse({ m: Number(raw.m), n: Number(raw.n) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'm and n must be in [1, 7].' };
  },
  inputSchema: pathsSchema,
  approaches: [
    {
      id: 'tabulation-2d',
      name: '2D Grid Tabulation',
      tier: 'optimal',
      description: 'Fill m x n DP table summing top and left neighbors.',
      intuition: 'Each cell counts paths arriving from top or left.',
      pseudocode: 'dp[r][c] = dp[r-1][c] + dp[r][c-1]',
      timeComplexity: 'O(m * n)',
      spaceComplexity: 'O(m * n)',
      complexityExplanation: 'Computes m*n grid states.',
      codeLanguage: 'typescript',
      displayCode: PATHS_CODE,
      generateTrace: generatePathsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int m, n; if (!(cin >> m >> n)) return 0;\n  vector<long long> dp(n, 1);\n  for (int r = 1; r < m; r++) for (int c = 1; c < n; c++) dp[c] += dp[c - 1];\n  cout << dp[n - 1];\n  return 0;\n}`,
    python: `import sys\nm, n = map(int, sys.stdin.read().strip().split()[:2])\ndp = [1] * n\nfor _ in range(1, m):\n    for c in range(1, n):\n        dp[c] += dp[c - 1]\nprint(dp[-1])`,
  },
  starterCode: {
    cpp: `int uniquePaths(int m, int n) { return 0; }`,
    python: `def unique_paths(m: int, n: int) -> int:\n    return 0`,
    typescript: PATHS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '3x4 Grid', inputSummary: '3 4', expectedOutput: '10' },
    { id: 'tc-2', label: '3x7 Grid', inputSummary: '3 7', expectedOutput: '28' },
  ],
};
