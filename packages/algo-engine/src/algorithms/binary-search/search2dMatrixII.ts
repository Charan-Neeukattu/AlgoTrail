import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const mat2Schema = z.object({
  target: z.number().int().min(1).max(40),
});

type Mat2Input = z.infer<typeof mat2Schema>;

const MATRIX = [
  [1, 4, 7, 11],
  [2, 5, 8, 12],
  [3, 6, 9, 16],
  [10, 13, 14, 17],
];

const MAT2_CODE = `function searchMatrixII(matrix: number[][], target: number): boolean {
  let r = 0, c = matrix[0].length - 1;
  while (r < matrix.length && c >= 0) {
    if (matrix[r][c] === target) return true;
    if (matrix[r][c] > target) c--;
    else r++;
  }
  return false;
}`;

function generateMat2Trace({ target }: Mat2Input): VisualizationTrace {
  const m = MATRIX.length;
  const n = MATRIX[0]!.length;
  const rowHeaders = Array.from({ length: m }, (_, r) => `r${r}`);
  const colHeaders = Array.from({ length: n }, (_, c) => `c${c}`);
  const rows = MATRIX.map((row, r) => row.map((value, c) => ({ id: `g-${r}-${c}`, value })));

  let r = 0;
  let c = n - 1;
  let found = false;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 5, typescript: 2 },
      eventType: 'init',
      explanation: `Start at top-right corner (0, ${c}) = ${MATRIX[0]![c]} searching for ${target}.`,
      variables: { r, c, target },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows },
      highlights: { active: [`g-0-${c}`] },
    },
  ];

  while (r < m && c >= 0) {
    const val = MATRIX[r]![c]!;
    if (val === target) {
      found = true;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 9, python: 8, typescript: 4 },
        eventType: 'complete',
        explanation: `Found target ${target} at (${r}, ${c})!`,
        variables: { r, c, val, found: true },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows, resultSummary: `Found at (${r}, ${c})` },
        highlights: { solutionPath: [`g-${r}-${c}`] },
      });
      break;
    }
    const moveLeft = val > target;
    frames.push({
      stepIndex: frames.length,
      lineNumber: moveLeft ? 5 : 6,
      lineNumbers: moveLeft ? { cpp: 10, python: 9, typescript: 5 } : { cpp: 10, python: 10, typescript: 6 },
      eventType: 'pointer-move',
      explanation: `matrix[${r}][${c}] = ${val} ${moveLeft ? `> ${target} -> eliminate col ${c} (c--)` : `< ${target} -> eliminate row ${r} (r++)`}.`,
      variables: { r, c, val, target },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows },
      highlights: { comparing: [`g-${r}-${c}`] },
    });
    if (moveLeft) c--;
    else r++;
  }

  if (!found) {
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 12, python: 11, typescript: 8 },
      eventType: 'complete',
      explanation: `Exited matrix bounds; ${target} is not present (false).`,
      variables: { found: false },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows, resultSummary: 'false' },
      highlights: {},
    });
  }

  return { algorithmId: 'search-2d-matrix-ii', approachId: 'staircase-search', frames, finalResult: String(found) };
}

export const search2dMatrixIIAlgorithm: AlgorithmDefinition<Mat2Input> = {
  id: 'search-2d-matrix-ii',
  slug: 'search-2d-matrix-ii',
  title: 'Search Row & Column Sorted Matrix',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on 2D Matrices',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: ['Search in a 2D Matrix'],
  shortDescription: 'Search target in an m x n matrix where rows and columns are individually sorted in O(m + n).',
  problemStatement: 'Given an m x n matrix where each row is sorted left-to-right and each column is sorted top-to-bottom, determine if target exists.',
  inputFormat: 'Matrix dimensions m, n, target, and m*n integers.',
  outputFormat: 'true or false.',
  visualExplanation: 'From top-right (0, n-1), values decrease leftward and increase downward — acting like a Binary Search Tree root.',
  examples: [
    { input: 'target = 14', output: 'true', explanation: 'Top-right walk visits 11 -> 12 -> 16 -> 9 -> 13 -> 14.' },
    { input: 'target = 15', output: 'false', explanation: 'Staircase search exits bounds without finding 15.' },
  ],
  constraints: ['1 <= m, n <= 300'],
  intuition: ['Top-right or bottom-left corners are the only two unambiguous decision points.'],
  keyTakeaways: ['O(m + n) time, O(1) space staircase elimination.'],
  edgeCases: [{ label: 'Target absent', input: 'target = 15', expected: 'false' }],
  commonMistakes: ['Starting at top-left (0, 0), where both right and down increase.'],
  interviewFollowUps: ['When is O(m log n) binary search faster than O(m + n) staircase search?'],
  defaultInput: { target: 14 },
  rawDefaultInputs: { target: '14' },
  inputFields: [{ key: 'target', label: 'Target (1..40)', placeholder: '14', type: 'number' }],
  parseRawInputs: (raw) => {
    const parsed = mat2Schema.safeParse({ target: Number(raw.target) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Target must be in [1, 40].' };
  },
  inputSchema: mat2Schema,
  approaches: [
    {
      id: 'staircase-search',
      name: 'Top-Right Staircase Search',
      tier: 'optimal',
      description: 'Eliminate one row or column per comparison from (0, n-1).',
      intuition: 'Top-right corner splits smaller-left vs larger-down.',
      pseudocode: 'r=0, c=n-1; while r<m && c>=0: if mat[r][c]==t return true; if >t c-- else r++',
      timeComplexity: 'O(m + n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Pointer moves at most m times down and n times left.',
      codeLanguage: 'typescript',
      displayCode: MAT2_CODE,
      generateTrace: generateMat2Trace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int m, n, t; if (!(cin >> m >> n >> t)) return 0;\n  vector<vector<int>> a(m, vector<int>(n));\n  for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) cin >> a[i][j];\n  int r = 0, c = n - 1;\n  while (r < m && c >= 0) {\n    if (a[r][c] == t) { cout << "true"; return 0; }\n    if (a[r][c] > t) c--; else r++;\n  }\n  cout << "false";\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nm, n, t = data[0], data[1], data[2]\na = [data[3+i*n:3+(i+1)*n] for i in range(m)]\nr, c = 0, n - 1\nfound = False\nwhile r < m and c >= 0:\n    if a[r][c] == t: found = True; break\n    if a[r][c] > t: c -= 1\n    else: r += 1\nprint("true" if found else "false")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nbool searchMatrix(vector<vector<int>>& matrix, int target) { return false; }`,
    python: `def search_matrix_ii(matrix: list[list[int]], target: int) -> bool:\n    return False`,
    typescript: MAT2_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Found', inputSummary: '4 4 14\n1 4 7 11\n2 5 8 12\n3 6 9 16\n10 13 14 17', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Not Found', inputSummary: '4 4 15\n1 4 7 11\n2 5 8 12\n3 6 9 16\n10 13 14 17', expectedOutput: 'false' },
  ],
};
