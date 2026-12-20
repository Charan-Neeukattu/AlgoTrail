import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const unbSchema = z.object({
  weights: z.array(z.number().int().min(1).max(20)).min(1).max(6),
  values: z.array(z.number().int().min(1).max(100)).min(1).max(6),
  capacity: z.number().int().min(1).max(20),
}).refine((v) => v.weights.length === v.values.length, 'weights and values must match in length');

type UnbInput = z.infer<typeof unbSchema>;

const UNB_CODE = `function unboundedKnapsack(wt: number[], val: number[], W: number): number {
  const dp = new Array(W + 1).fill(0);
  for (let i = 0; i < wt.length; i++) {
    for (let w = wt[i]; w <= W; w++) {
      dp[w] = Math.max(dp[w], val[i] + dp[w - wt[i]]);
    }
  }
  return dp[W];
}`;

function generateUnbTrace({ weights, values, capacity }: UnbInput): VisualizationTrace {
  const dp = new Array<number>(capacity + 1).fill(0);
  const makeCells = () => dp.map((v, w) => ({ id: `c-${w}`, label: `w=${w}`, value: v }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Unbounded Knapsack capacity W=${capacity} with ${weights.length} reusable item types.`,
      variables: { capacity, itemCount: weights.length },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: {},
    },
  ];

  for (let i = 0; i < weights.length; i++) {
    const wi = weights[i]!;
    const vi = values[i]!;
    for (let w = wi; w <= capacity; w++) {
      dp[w] = Math.max(dp[w]!, vi + dp[w - wi]!);
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 8, python: 7, typescript: 5 },
      eventType: 'update',
      explanation: `Item ${i} (wt=${wi}, val=${vi}) forward pass: dp[${capacity}] = ${dp[capacity]}.`,
      variables: { itemIndex: i, wt: wi, val: vi, bestAtCap: dp[capacity]! },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { updated: [`c-${capacity}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 9, python: 8, typescript: 8 },
    eventType: 'complete',
    explanation: `Maximum achievable value with unlimited item supply = ${dp[capacity]}.`,
    variables: { maxValue: dp[capacity]! },
    visualState: { kind: 'grid1d', cells: makeCells(), resultSummary: `Max Value = ${dp[capacity]}` },
    highlights: { solutionPath: [`c-${capacity}`] },
  });

  return { algorithmId: 'unbounded-knapsack', approachId: 'tabulation-1d', frames, finalResult: String(dp[capacity]) };
}

export const unboundedKnapsackAlgorithm: AlgorithmDefinition<UnbInput> = {
  id: 'unbounded-knapsack',
  slug: 'unbounded-knapsack',
  title: 'Unbounded Knapsack',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'Knapsack Patterns',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['0/1 Knapsack'],
  shortDescription: 'Maximize total value within capacity W when each item type has infinite supply.',
  problemStatement: 'Given n item types with weights wt[i] and values val[i], and a knapsack of capacity W, find the maximum value achievable when each item can be chosen any number of times.',
  inputFormat: 'Weights array, values array, and capacity W.',
  outputFormat: 'Maximum achievable value.',
  visualExplanation: 'Unlike 0/1 Knapsack, iterating capacity w forward from wt[i] to W lets item i build upon updated states containing item i itself.',
  examples: [
    { input: 'wt=[2, 4, 6], val=[5, 11, 13], W=10', output: '27', explanation: 'Pick wt=4 twice (22) + wt=2 once (5) = 27.' },
    { input: 'wt=[3], val=[5], W=9', output: '15', explanation: 'Pick the single item 3 times for value 15.' },
  ],
  constraints: ['1 <= n, W <= 1000'],
  intuition: ['Forward capacity loop enables unlimited reuse in O(W) space.'],
  keyTakeaways: ['Direct foundation for Rod Cutting and Coin Change.'],
  edgeCases: [{ label: 'Single item type', input: 'wt=[3], val=[5], W=9', expected: '15' }],
  commonMistakes: ['Iterating w backward like 0/1 Knapsack (restricts items to 1 copy).'],
  interviewFollowUps: ['Compare 0/1 Knapsack vs Unbounded Knapsack loop direction.'],
  defaultInput: { weights: [2, 4, 6], values: [5, 11, 13], capacity: 10 },
  rawDefaultInputs: { weights: '2, 4, 6', values: '5, 11, 13', capacity: '10' },
  inputFields: [
    { key: 'weights', label: 'Weights', placeholder: '2, 4, 6', type: 'number-array' },
    { key: 'values', label: 'Values', placeholder: '5, 11, 13', type: 'number-array' },
    { key: 'capacity', label: 'Capacity W', placeholder: '10', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const wt = parseNumberArray(raw.weights ?? '', 1, 6);
    const val = parseNumberArray(raw.values ?? '', 1, 6);
    if (!wt || !val) return { success: false, error: 'Provide 1–6 weights and values.' };
    const parsed = unbSchema.safeParse({ weights: wt, values: val, capacity: Number(raw.capacity) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Weights/values must match and capacity in [1,20].' };
  },
  inputSchema: unbSchema,
  approaches: [
    {
      id: 'tabulation-1d',
      name: '1D Forward-Loop DP',
      tier: 'optimal',
      description: 'Iterate w from wt[i] to W allowing unlimited item reuse.',
      intuition: 'Forward iteration reuses current-row transitions.',
      pseudocode: 'for i=0..n-1: for w=wt[i]..W: dp[w]=max(dp[w], val[i]+dp[w-wt[i]])',
      timeComplexity: 'O(n * W)',
      spaceComplexity: 'O(W)',
      complexityExplanation: 'n item passes over capacity W.',
      codeLanguage: 'typescript',
      displayCode: UNB_CODE,
      generateTrace: generateUnbTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, W; if (!(cin >> n >> W)) return 0;\n  vector<int> wt(n), val(n); for (int i = 0; i < n; i++) cin >> wt[i]; for (int i = 0; i < n; i++) cin >> val[i];\n  vector<int> dp(W + 1, 0);\n  for (int i = 0; i < n; i++) for (int w = wt[i]; w <= W; w++) dp[w] = max(dp[w], val[i] + dp[w - wt[i]]);\n  cout << dp[W];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, W = data[0], data[1]\nwt = data[2:2+n]; val = data[2+n:2+2*n]\ndp = [0] * (W + 1)\nfor i in range(n):\n    for w in range(wt[i], W + 1):\n        dp[w] = max(dp[w], val[i] + dp[w - wt[i]])\nprint(dp[W])`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint unboundedKnapsack(int n, int w, vector<int>& profit, vector<int>& weight) { return 0; }`,
    python: `def unbounded_knapsack(wt: list[int], val: list[int], capacity: int) -> int:\n    return 0`,
    typescript: UNB_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '3 10\n2 4 6\n5 11 13', expectedOutput: '27' },
    { id: 'tc-2', label: 'Single Item', inputSummary: '1 9\n3\n5', expectedOutput: '15' },
  ],
};
