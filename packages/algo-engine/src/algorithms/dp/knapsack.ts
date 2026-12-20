import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const knapsackSchema = z
  .object({
    weights: z.array(z.number().int().min(1).max(20)).min(1).max(6),
    values: z.array(z.number().int().min(0).max(200)).min(1).max(6),
    capacity: z.number().int().min(1).max(12),
  })
  .refine((d) => d.weights.length === d.values.length, {
    message: 'Weights and values must have the same number of items.',
  });

type KnapsackInput = z.infer<typeof knapsackSchema>;

const KNAPSACK_CODE = `function knapsack(weights: number[], values: number[], W: number): number {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let w = 0; w <= W; w++) {
      if (weights[i - 1] <= w) {
        dp[i][w] = Math.max(
          dp[i - 1][w],
          values[i - 1] + dp[i - 1][w - weights[i - 1]]
        );
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }
  return dp[n][W];
}`;

function snapshotRows(dp: number[][]) {
  return dp.map((row, i) =>
    row.map((val, j) => ({
      id: `c-${i}-${j}`,
      value: val,
    }))
  );
}

function generateKnapsackTrace({ weights, values, capacity }: KnapsackInput): VisualizationTrace {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => Array<number>(capacity + 1).fill(0));
  const rowHeaders = ['0 items', ...weights.map((wt, idx) => `Item ${idx + 1} (w=${wt}, v=${values[idx]})`)];
  const colHeaders = Array.from({ length: capacity + 1 }, (_, w) => `W=${w}`);
  const frames: StepFrame[] = [];
  const doneIds = new Set<string>();

  for (let w = 0; w <= capacity; w++) doneIds.add(`c-0-${w}`);

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    lineNumbers: { cpp: 3, python: 2, typescript: 3 },
    explanation: `Initialized (${n + 1} × ${capacity + 1}) DP table with zeros. Row 0 represents 0 items selected.`,
    variables: { items: n, capacity, i: 0, w: 0 },
    visualState: {
      kind: 'grid2d',
      rowHeaders,
      colHeaders,
      rows: snapshotRows(dp),
    },
    highlights: { done: Array.from(doneIds) },
  });

  for (let i = 1; i <= n; i++) {
    const wt = weights[i - 1]!;
    const val = values[i - 1]!;
    for (let w = 0; w <= capacity; w++) {
      const cellId = `c-${i}-${w}`;
      const skipId = `c-${i - 1}-${w}`;
      const canInclude = wt <= w;
      const takeId = canInclude ? `c-${i - 1}-${w - wt}` : undefined;

      frames.push({
        stepIndex: frames.length,
        lineNumber: canInclude ? 7 : 12,
        lineNumbers: { cpp: 6, python: 5, typescript: canInclude ? 7 : 12 },
        explanation: canInclude
          ? `Item ${i} (w=${wt}, v=${val}) fits in capacity w=${w}. Compare skip (${dp[i - 1]![w]}) vs take (${val} + ${dp[i - 1]![w - wt]}).`
          : `Item ${i} (w=${wt}) exceeds capacity w=${w}. Copy skip value dp[${i - 1}][${w}] = ${dp[i - 1]![w]}.`,
        variables: { i, w, itemWeight: wt, itemValue: val, skip: dp[i - 1]![w] ?? 0 },
        condition: { expression: `${wt} <= ${w}`, result: canInclude },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshotRows(dp) },
        highlights: {
          active: [cellId],
          comparing: takeId ? [skipId, takeId] : [skipId],
          done: Array.from(doneIds),
        },
      });

      if (canInclude) {
        const skipVal = dp[i - 1]![w] ?? 0;
        const takeVal = val + (dp[i - 1]![w - wt] ?? 0);
        dp[i]![w] = Math.max(skipVal, takeVal);
      } else {
        dp[i]![w] = dp[i - 1]![w] ?? 0;
      }
      doneIds.add(cellId);

      frames.push({
        stepIndex: frames.length,
        lineNumber: canInclude ? 8 : 13,
        lineNumbers: { cpp: 6, python: 5, typescript: canInclude ? 8 : 13 },
        explanation: `Updated dp[${i}][${w}] = ${dp[i]![w]}.`,
        variables: { i, w, [`dp[${i}][${w}]`]: dp[i]![w] ?? 0 },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshotRows(dp) },
        highlights: {
          updated: [cellId],
          done: Array.from(doneIds),
        },
      });
    }
  }

  const chosenItems: number[] = [];
  const solutionPath: string[] = [`c-${n}-${capacity}`];
  let remW = capacity;
  for (let i = n; i >= 1; i--) {
    if (dp[i]![remW] !== dp[i - 1]![remW]) {
      chosenItems.push(i);
      remW -= weights[i - 1]!;
    }
    solutionPath.push(`c-${i - 1}-${remW}`);
  }
  chosenItems.reverse();

  const maxVal = dp[n]![capacity] ?? 0;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 17,
    lineNumbers: { cpp: 9, python: 6, typescript: 17 },
    explanation: `Optimal value is ${maxVal}. Backtracked selected items: [${chosenItems.map((idx) => `#${idx}`).join(', ') || 'None'}].`,
    variables: { maxValue: maxVal, selectedItems: chosenItems.join(', ') || 'None' },
    visualState: {
      kind: 'grid2d',
      rowHeaders,
      colHeaders,
      rows: snapshotRows(dp),
      resultSummary: `Max Value = ${maxVal} (Items: ${chosenItems.map((idx) => `#${idx}`).join(', ') || 'None'})`,
    },
    highlights: { done: Array.from(doneIds), solutionPath },
  });

  return {
    algorithmId: 'knapsack-01',
    approachId: 'tabulation-2d',
    frames,
    finalResult: String(maxVal),
  };
}

export const knapsackAlgorithm: AlgorithmDefinition<KnapsackInput> = {
  id: 'knapsack-01',
  slug: 'knapsack-01',
  title: '0/1 Knapsack',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '2D Choice DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  legacyPreserved: true,
  prerequisites: ['Fibonacci Sequence', '2D Arrays'],
  shortDescription:
    'Maximize total item value within a weight capacity where each item can be taken at most once.',
  problemStatement:
    'Given n items with weights[i] and values[i], and a knapsack of maximum weight capacity W, determine the maximum total value achievable without exceeding W. Each item may either be included once or excluded.',
  inputFormat: 'Integer arrays weights and values of length n, and integer capacity W.',
  outputFormat: 'Single integer representing the maximum achievable value.',
  visualExplanation:
    'Each cell dp[i][w] compares the cell directly above it (skip item i) with values[i-1] + dp[i-1][w - weights[i-1]] (include item i). Green path highlights the backtracked optimal item choices.',
  examples: [
    {
      input: 'weights = [1, 3, 4], values = [15, 20, 30], W = 4',
      output: '35',
      explanation: 'Take Item 1 (w=1, v=15) and Item 2 (w=3, v=20) for total weight 4 and value 35.',
    },
    {
      input: 'weights = [2, 3, 4, 5], values = [3, 4, 5, 6], W = 5',
      output: '7',
      explanation: 'Take Item 1 (w=2, v=3) and Item 2 (w=3, v=4) for weight 5 and value 7, beating Item 4 alone (v=6).',
    },
  ],
  constraints: ['1 <= items <= 6 (visualization limit)', '1 <= weight <= 20', '1 <= capacity <= 12'],
  intuition: [
    'At each item i and remaining capacity w, you have two choices: exclude item i or include it (if weights[i-1] <= w).',
    'dp[i][w] stores the best value achievable using the first i items within capacity w.',
    'Walking backward from dp[n][W] reveals which items formed the optimal subset.',
  ],
  keyTakeaways: [
    '2D state (item index, remaining capacity) captures the 0/1 choice cleanly.',
    'Space can be compressed to 1D by iterating capacity right-to-left.',
  ],
  edgeCases: [
    { label: 'No item fits', input: 'weights=[5,6], values=[10,20], W=3', expected: '0' },
    { label: 'Exact fit', input: 'weights=[2,3], values=[10,50], W=3', expected: '50' },
  ],
  commonMistakes: [
    'Iterating capacity left-to-right in 1D space-optimized DP (turns 0/1 Knapsack into Unbounded Knapsack).',
    'Off-by-one indexing between 1-based DP row i and 0-based weights[i - 1].',
  ],
  interviewFollowUps: [
    'How do you optimize space from O(n·W) to O(W)?',
    'What changes if each item can be picked infinitely many times (Unbounded Knapsack)?',
  ],
  defaultInput: { weights: [1, 3, 4], values: [15, 20, 30], capacity: 4 },
  rawDefaultInputs: { weights: '1, 3, 4', values: '15, 20, 30', capacity: '4' },
  inputFields: [
    { key: 'weights', label: 'Weights (comma-separated)', placeholder: '1, 3, 4', type: 'number-array' },
    { key: 'values', label: 'Values (comma-separated)', placeholder: '15, 20, 30', type: 'number-array' },
    { key: 'capacity', label: 'Capacity (W)', placeholder: '4', type: 'number' },
  ],
  inputSchema: knapsackSchema,
  parseRawInputs: (raw) => {
    const weights = parseNumberArray(raw.weights ?? '', 1, 6);
    const values = parseNumberArray(raw.values ?? '', 1, 6);
    const capacity = Number(raw.capacity?.trim());
    if (!weights) return { success: false, error: 'Weights must be 1–6 comma-separated integers.' };
    if (!values) return { success: false, error: 'Values must be 1–6 comma-separated integers.' };
    if (Number.isNaN(capacity)) return { success: false, error: 'Capacity must be a valid integer.' };
    const parsed = knapsackSchema.safeParse({ weights, values, capacity });
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid knapsack inputs.' };
    }
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'tabulation-2d',
      name: '2D Tabulation + Backtrack',
      tier: 'optimal',
      description: 'Builds the full (n+1) × (W+1) matrix and reconstructs the chosen items.',
      intuition: 'Cache best value for every prefix of items and every capacity 0..W.',
      pseudocode: `dp[0..n][0..W] = 0\nfor i from 1 to n:\n  for w from 0 to W:\n    dp[i][w] = dp[i-1][w]\n    if weights[i-1] <= w:\n      dp[i][w] = max(dp[i][w], values[i-1] + dp[i-1][w - weights[i-1]])`,
      timeComplexity: 'O(n · W)',
      spaceComplexity: 'O(n · W)',
      complexityExplanation: 'Evaluates n × W states and stores the full table for backtracking.',
      codeLanguage: 'typescript',
      displayCode: KNAPSACK_CODE,
      generateTrace: generateKnapsackTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int knapsack(const vector<int>& weights, const vector<int>& values, int W) {
    int n = static_cast<int>(weights.size());
    vector<int> dp(W + 1, 0);
    for (int i = 0; i < n; ++i) {
        for (int w = W; w >= weights[i]; --w) {
            dp[w] = max(dp[w], values[i] + dp[w - weights[i]]);
        }
    }
    return dp[W];
}`,
    python: `def knapsack(weights: list[int], values: list[int], W: int) -> int:
    dp = [0] * (W + 1)
    for wt, val in zip(weights, values):
        for w in range(W, wt - 1, -1):
            dp[w] = max(dp[w], val + dp[w - wt])
    return dp[W]`,
  },
  starterCode: {
    cpp: `int knapsack(vector<int>& weights, vector<int>& values, int W) {\n    // Write your solution here\n    return 0;\n}`,
    python: `def knapsack(weights: list[int], values: list[int], W: int) -> int:\n    # Write your solution here\n    return 0`,
    typescript: `function knapsack(weights: number[], values: number[], W: number): number {\n  // Write your solution here\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'w=[1,3,4], v=[15,20,30], W=4', expectedOutput: '35' },
    { id: 'tc-2', label: 'Single Item Fits', inputSummary: 'w=[2,5], v=[10,50], W=3', expectedOutput: '10' },
  ],
};
