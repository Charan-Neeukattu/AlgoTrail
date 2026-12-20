import { z } from 'zod';
import type { AlgorithmDefinition, Grid2DVisualState, StepFrame, VisualizationTrace } from '../../types';

export interface NQueensInput {
  n: number;
}

const nQueensSchema = z.object({
  n: z.number().int().min(1).max(6),
});

const CPP_CODE = `bool solveNQueens(int row, int n, vector<int>& cols,
                  vector<bool>& usedCol, vector<bool>& diag1, vector<bool>& diag2) {
    if (row == n) return true;
    for (int col = 0; col < n; col++) {
        if (usedCol[col] || diag1[row - col + n] || diag2[row + col]) continue;
        cols[row] = col;
        usedCol[col] = diag1[row - col + n] = diag2[row + col] = true;
        if (solveNQueens(row + 1, n, cols, usedCol, diag1, diag2)) return true;
        cols[row] = -1;
        usedCol[col] = diag1[row - col + n] = diag2[row + col] = false;
    }
    return false;
}`;

const PYTHON_CODE = `def solve_n_queens(n: int) -> list[int]:
    cols = [-1] * n
    used_col, diag1, diag2 = set(), set(), set()
    def backtrack(row: int) -> bool:
        if row == n:
            return True
        for col in range(n):
            if col in used_col or (row - col) in diag1 or (row + col) in diag2:
                continue
            cols[row] = col
            used_col.add(col); diag1.add(row - col); diag2.add(row + col)
            if backtrack(row + 1):
                return True
            cols[row] = -1
            used_col.remove(col); diag1.remove(row - col); diag2.remove(row + col)
        return False
    backtrack(0)
    return cols`;

const TS_CODE = `function solveNQueens(n: number): number[] {
  const cols = Array(n).fill(-1);
  const usedCol = new Set<number>(), d1 = new Set<number>(), d2 = new Set<number>();
  function backtrack(row: number): boolean {
    if (row === n) return true;
    for (let col = 0; col < n; col++) {
      if (usedCol.has(col) || d1.has(row - col) || d2.has(row + col)) continue;
      cols[row] = col;
      usedCol.add(col); d1.add(row - col); d2.add(row + col);
      if (backtrack(row + 1)) return true;
      cols[row] = -1;
      usedCol.delete(col); d1.delete(row - col); d2.delete(row + col);
    }
    return false;
  }
  backtrack(0);
  return cols;
}`;

function boardVisual(n: number, cols: number[], summary?: string): Grid2DVisualState {
  const rows: Array<Array<{ id: string; value: number | string }>> = [];
  for (let r = 0; r < n; r++) {
    const row: Array<{ id: string; value: number | string }> = [];
    for (let c = 0; c < n; c++) {
      row.push({ id: `q-${r}-${c}`, value: cols[r] === c ? 'Q' : '·' });
    }
    rows.push(row);
  }
  return {
    kind: 'grid2d',
    rows,
    rowHeaders: Array.from({ length: n }, (_, r) => `R${r}`),
    colHeaders: Array.from({ length: n }, (_, c) => `C${c}`),
    ...(summary ? { resultSummary: summary } : {}),
  };
}

function generateNQueensTrace({ n }: NQueensInput): VisualizationTrace {
  const frames: StepFrame[] = [];
  let step = 0;
  const cols = Array<number>(n).fill(-1);
  const usedCol = new Set<number>();
  const diag1 = new Set<number>();
  const diag2 = new Set<number>();
  const callStack: Array<{ fn: string; args: string }> = [];

  frames.push({
    stepIndex: step++,
    operationId: 'init-board',
    lineNumber: 1,
    lineNumbers: { cpp: 1, python: 1, typescript: 1 },
    eventType: 'init',
    explanation: `Initialize empty ${n}×${n} chessboard and conflict sets for columns and diagonals.`,
    variables: { n, row: 0, placed: 0 },
    visualState: boardVisual(n, cols),
    highlights: {},
  });

  function backtrack(row: number): boolean {
    callStack.push({ fn: 'backtrack', args: `row=${row}` });
    if (row === n) {
      frames.push({
        stepIndex: step++,
        operationId: 'base-case-solved',
        lineNumber: 5,
        lineNumbers: { cpp: 3, python: 5, typescript: 5 },
        eventType: 'complete',
        explanation: `Base case reached: row == ${n}. All ${n} queens are safely placed!`,
        variables: { n, row, placed: n, queens: `[${cols.join(', ')}]` },
        condition: { expression: `${row} == ${n}`, result: true },
        memory: { callStack: [...callStack] },
        visualState: boardVisual(n, cols, `Solution: [${cols.join(', ')}]`),
        highlights: { solutionPath: cols.map((c, r) => `q-${r}-${c}`) },
      });
      callStack.pop();
      return true;
    }

    for (let col = 0; col < n; col++) {
      const conflict = usedCol.has(col) || diag1.has(row - col) || diag2.has(row + col);
      frames.push({
        stepIndex: step++,
        operationId: 'check-safe',
        lineNumber: 7,
        lineNumbers: { cpp: 5, python: 8, typescript: 7 },
        eventType: 'compare',
        explanation: conflict
          ? `Cell (R${row}, C${col}) is under attack by an existing queen; skip.`
          : `Cell (R${row}, C${col}) is safe (no column or diagonal conflict).`,
        variables: { row, col, safe: !conflict, placed: row },
        condition: { expression: `isSafe(row=${row}, col=${col})`, result: !conflict },
        memory: { callStack: [...callStack] },
        visualState: boardVisual(n, cols),
        highlights: {
          [conflict ? 'comparing' : 'active']: [`q-${row}-${col}`],
          done: cols.slice(0, row).map((c, r) => `q-${r}-${c}`),
        },
      });

      if (conflict) continue;

      cols[row] = col;
      usedCol.add(col);
      diag1.add(row - col);
      diag2.add(row + col);

      frames.push({
        stepIndex: step++,
        operationId: 'place-queen',
        lineNumber: 8,
        lineNumbers: { cpp: 6, python: 10, typescript: 8 },
        eventType: 'recurse',
        explanation: `Place Queen at (R${row}, C${col}) and recurse to row ${row + 1}.`,
        variables: { row, col, placed: row + 1, queens: `[${cols.join(', ')}]` },
        memory: { callStack: [...callStack] },
        visualState: boardVisual(n, cols),
        highlights: {
          updated: [`q-${row}-${col}`],
          done: cols.slice(0, row).map((c, r) => `q-${r}-${c}`),
        },
      });

      if (backtrack(row + 1)) {
        callStack.pop();
        return true;
      }

      cols[row] = -1;
      usedCol.delete(col);
      diag1.delete(row - col);
      diag2.delete(row + col);

      frames.push({
        stepIndex: step++,
        operationId: 'backtrack-remove',
        lineNumber: 11,
        lineNumbers: { cpp: 9, python: 14, typescript: 11 },
        eventType: 'backtrack',
        explanation: `No valid placement from row ${row + 1}; backtrack and remove Queen from (R${row}, C${col}).`,
        variables: { row, col, placed: row, queens: `[${cols.join(', ')}]` },
        memory: { callStack: [...callStack] },
        visualState: boardVisual(n, cols),
        highlights: { active: [`q-${row}-${col}`] },
      });
    }

    callStack.pop();
    return false;
  }

  const found = backtrack(0);
  if (!found) {
    frames.push({
      stepIndex: step++,
      operationId: 'no-solution',
      lineNumber: 14,
      lineNumbers: { cpp: 12, python: 16, typescript: 14 },
      eventType: 'complete',
      explanation: `No valid placement exists for n = ${n}. Return [].`,
      variables: { n, solved: false },
      visualState: boardVisual(n, cols, 'No solution'),
      highlights: {},
    });
  }

  return {
    algorithmId: 'n-queens',
    approachId: 'backtracking',
    frames,
    finalResult: found ? `[${cols.join(', ')}]` : '[]',
  };
}

export const nQueensAlgorithm: AlgorithmDefinition<NQueensInput> = {
  id: 'n-queens',
  slug: 'n-queens',
  title: 'N-Queens',
  topic: 'recursion-backtracking',
  topicLabel: 'Recursion & Backtracking',
  subtopic: 'Hard: Pruning & Grid Backtracking',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  publicationStatus: 'Published',
  capabilities: {
    referenceCode: true,
    visualization: true,
    educationalContent: true,
    executionTested: true,
  },
  visualizerKind: 'grid2d',
  prerequisites: ['Recursion', 'Backtracking'],
  shortDescription: 'Place n queens on an n×n chessboard so no two queens attack each other.',
  problemStatement:
    'Given an integer n, find a valid arrangement of n queens on an n×n chessboard such that no two queens share the same row, column, or diagonal.',
  inputFormat: 'Single integer n (1 <= n <= 6 for interactive visualization).',
  outputFormat: 'Column index assigned to each row, or [] if no solution exists (e.g. n = 2 or n = 3).',
  visualExplanation:
    'Row-by-row backtracking tries each safe column, recurses to the next row, and removes the queen on dead ends.',
  examples: [
    { input: 'n = 4', output: '[1, 3, 0, 2]', explanation: 'Queens placed at (0,1), (1,3), (2,0), (3,2) share no row, column, or diagonal.' },
    { input: 'n = 3', output: '[]', explanation: 'No valid 3-Queens placement exists on a 3×3 board.' },
  ],
  constraints: ['1 <= n <= 6 (visualization cap)'],
  intuition: [
    'Placing one queen per row eliminates row conflicts automatically.',
    'Tracking used columns and both diagonals (row - col and row + col) makes safety checks O(1).',
  ],
  keyTakeaways: ['Classic backtracking with O(1) constraint pruning and call-stack rollback.'],
  edgeCases: [
    { label: 'n = 1', input: 'n = 1', expected: '[0]' },
    { label: 'Impossible n = 3', input: 'n = 3', expected: '[]' },
  ],
  commonMistakes: ['Forgetting to unmark diagonals and columns when backtracking.'],
  interviewFollowUps: ['How can bitmasks replace the three boolean/set arrays for O(1) bitwise conflict checks?'],
  defaultInput: { n: 4 },
  rawDefaultInputs: { n: '4' },
  inputFields: [{ key: 'n', label: 'Board Size (n)', placeholder: '4', type: 'number' }],
  inputSchema: nQueensSchema,
  parseRawInputs: (raw) => {
    const n = Number((raw.n ?? '').trim());
    if (Number.isNaN(n) || !Number.isInteger(n)) return { success: false, error: 'n must be an integer.' };
    const parsed = nQueensSchema.safeParse({ n });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'n must be between 1 and 6.' };
  },
  approaches: [
    {
      id: 'backtracking',
      name: 'Row-by-Row Backtracking (Optimal)',
      tier: 'optimal',
      description: 'Places one queen per row using O(1) column and diagonal conflict sets.',
      intuition: 'Prune unsafe cells immediately and backtrack on dead ends.',
      pseudocode: `backtrack(row):\n  if row == n: return true\n  for col in 0..n-1:\n    if safe(row, col): place; if backtrack(row+1) return true; remove`,
      timeComplexity: 'O(n!)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Recursion depth and conflict sets scale linearly with board size n.',
      codeLanguage: 'typescript',
      displayCode: TS_CODE,
      generateTrace: generateNQueensTrace,
    },
  ],
  verifiedSolutions: { cpp: CPP_CODE, python: PYTHON_CODE },
  starterCode: {
    cpp: `vector<int> solveNQueens(int n) {\n    return {};\n}`,
    python: `def solve_n_queens(n: int) -> list[int]:\n    return []`,
    typescript: `function solveNQueens(n: number): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '4-Queens', inputSummary: '4', expectedOutput: '[1, 3, 0, 2]' },
    { id: 'tc-2', label: 'Impossible 3-Queens', inputSummary: '3', expectedOutput: '[]' },
  ],
};
