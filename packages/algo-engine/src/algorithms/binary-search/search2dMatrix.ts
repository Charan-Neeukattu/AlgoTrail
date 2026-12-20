import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const matrixSchema = z.object({
  matrix: z.array(z.array(z.number().int())).min(1).max(5),
  target: z.number().int(),
});

type MatrixInput = z.infer<typeof matrixSchema>;

const MATRIX_CODE = `function searchMatrix(matrix: number[][], target: number): boolean {
  const m = matrix.length, n = matrix[0].length;
  let low = 0, high = m * n - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const r = Math.floor(mid / n), c = mid % n;
    if (matrix[r][c] === target) return true;
    if (matrix[r][c] < target) low = mid + 1;
    else high = mid - 1;
  }
  return false;
}`;

function generateMatrixTrace({ matrix, target }: MatrixInput): VisualizationTrace {
  const m = matrix.length;
  const n = matrix[0]!.length;
  const rowHeaders = matrix.map((_, r) => `R${r}`);
  const colHeaders = Array.from({ length: n }, (_, c) => `C${c}`);
  const rows = matrix.map((row, r) => row.map((val, c) => ({ id: `c-${r}-${c}`, value: val })));

  let low = 0;
  let high = m * n - 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 3, typescript: 3 },
      explanation: `Treat ${m}×${n} sorted matrix as flattened 1D range [0..${high}]. Target = ${target}.`,
      variables: { m, n, low, high, target },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const r = Math.floor(mid / n);
    const c = mid % n;
    const val = matrix[r]![c]!;
    const cellId = `c-${r}-${c}`;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 6, python: 6, typescript: 6 },
      explanation: `mid=${mid} maps to (r=${r}, c=${c}) with value ${val}.`,
      variables: { low, high, mid, r, c, val, target },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows },
      highlights: { active: [cellId] },
    });

    if (val === target) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 7,
        lineNumbers: { cpp: 7, python: 8, typescript: 7 },
        explanation: `Found target ${target} at (${r}, ${c})!`,
        variables: { r, c, result: true },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows, resultSummary: `Found at (${r}, ${c})` },
        highlights: { solutionPath: [cellId] },
      });
      return { algorithmId: 'search-2d-matrix', approachId: 'flattened-bs', frames, finalResult: 'true' };
    }

    if (val < target) low = mid + 1;
    else high = mid - 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 11, python: 13, typescript: 11 },
    explanation: `Target ${target} not found in matrix (false).`,
    variables: { result: false },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows, resultSummary: 'Not Found (false)' },
    highlights: {},
  });

  return { algorithmId: 'search-2d-matrix', approachId: 'flattened-bs', frames, finalResult: 'false' };
}

export const search2dMatrixAlgorithm: AlgorithmDefinition<MatrixInput> = {
  id: 'search-2d-matrix',
  slug: 'search-2d-matrix',
  title: 'Search a 2D Sorted Matrix',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: '2D Matrix Search',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: ['Binary Search', '2D Arrays'],
  shortDescription: 'Search a row-wise and column-wise sorted matrix in O(log(m · n)) time.',
  problemStatement: 'Given an m × n matrix where each row is sorted and the first integer of each row is greater than the last integer of the previous row, determine if target exists.',
  inputFormat: 'Rows separated by ";" (e.g., "1,3,5,7; 10,11,16,20; 23,30,34,60") and integer target.',
  outputFormat: 'Boolean true or false.',
  visualExplanation: 'Flattening index `mid` into `(mid / n, mid % n)` performs standard binary search directly on the 2D grid.',
  examples: [
    { input: 'matrix=[[1,3,5,7],[10,11,16,20],[23,30,34,60]], target=16', output: 'true', explanation: '16 is at (1, 2).' },
    { input: 'matrix=[[1,3,5,7],[10,11,16,20],[23,30,34,60]], target=13', output: 'false', explanation: '13 is absent from the matrix.' },
  ],
  constraints: ['1 <= m, n <= 5 (visualization limit)'],
  intuition: ['Row-major order forms a single strictly sorted 1D sequence of length m · n.'],
  keyTakeaways: ['Index mapping `r = mid / n`, `c = mid % n` achieves O(log(m·n)) time and O(1) space.'],
  edgeCases: [{ label: 'Missing target', input: 'target=13', expected: 'false' }],
  commonMistakes: ['Dividing by m (rows) instead of n (columns) when mapping mid to (r, c).'],
  interviewFollowUps: ['What if rows and columns are sorted, but row[0] is NOT guaranteed > prevRow[n-1]? (Staircase search in O(m + n)).'],
  defaultInput: {
    matrix: [
      [1, 3, 5, 7],
      [10, 11, 16, 20],
      [23, 30, 34, 60],
    ],
    target: 16,
  },
  rawDefaultInputs: { matrix: '1,3,5,7; 10,11,16,20; 23,30,34,60', target: '16' },
  inputFields: [
    { key: 'matrix', label: 'Matrix (rows by ";")', placeholder: '1,3,5,7; 10,11,16,20; 23,30,34,60', type: 'text' },
    { key: 'target', label: 'Target', placeholder: '16', type: 'number' },
  ],
  inputSchema: matrixSchema,
  parseRawInputs: (raw) => {
    const rowStrs = (raw.matrix ?? '').split(';').map((r) => r.trim()).filter(Boolean);
    const target = Number(raw.target?.trim());
    if (rowStrs.length < 1 || rowStrs.length > 5) return { success: false, error: 'Matrix must have 1–5 rows separated by ";".' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be an integer.' };
    const matrix: number[][] = [];
    let cols = -1;
    for (const rs of rowStrs) {
      const nums = rs.split(',').map((s) => Number(s.trim()));
      if (nums.some((n) => Number.isNaN(n) || !Number.isInteger(n)) || nums.length < 1 || nums.length > 5) {
        return { success: false, error: 'Each row must have 1–5 comma-separated integers.' };
      }
      if (cols === -1) cols = nums.length;
      else if (nums.length !== cols) return { success: false, error: 'All matrix rows must have the same length.' };
      matrix.push(nums);
    }
    return { success: true, data: { matrix, target } };
  },
  approaches: [
    {
      id: 'flattened-bs',
      name: 'Flattened 1D Binary Search (Optimal)',
      tier: 'optimal',
      description: 'Maps 1D mid index to (mid / n, mid % n) in O(log(m · n)) time.',
      intuition: 'Matrix is globally sorted in row-major order.',
      pseudocode: `low = 0, high = m*n - 1\nwhile low <= high:\n  mid = (low + high) / 2\n  val = matrix[mid / n][mid % n]\n  if val == target: return true`,
      timeComplexity: 'O(log(m · n))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single binary search over m · n cells.',
      codeLanguage: 'typescript',
      displayCode: MATRIX_CODE,
      generateTrace: generateMatrixTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool searchMatrix(const vector<vector<int>>& matrix, int target) {
    int m = static_cast<int>(matrix.size()), n = static_cast<int>(matrix[0].size());
    int low = 0, high = m * n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int val = matrix[mid / n][mid % n];
        if (val == target) return true;
        if (val < target) low = mid + 1;
        else high = mid - 1;
    }
    return false;
}`,
    python: `def search_matrix(matrix: list[list[int]], target: int) -> bool:
    m, n = len(matrix), len(matrix[0])
    low, high = 0, m * n - 1
    while low <= high:
        mid = low + (high - low) // 2
        val = matrix[mid // n][mid % n]
        if val == target:
            return True
        if val < target:
            low = mid + 1
        else:
            high = mid - 1
    return False`,
  },
  starterCode: {
    cpp: `bool searchMatrix(vector<vector<int>>& matrix, int target) {\n    return false;\n}`,
    python: `def search_matrix(matrix: list[list[int]], target: int) -> bool:\n    return False`,
    typescript: `function searchMatrix(matrix: number[][], target: number): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Found', inputSummary: '3x4 matrix, target=16', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Missing', inputSummary: '3x4 matrix, target=13', expectedOutput: 'false' },
  ],
};
