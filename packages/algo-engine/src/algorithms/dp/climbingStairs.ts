import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const stairsSchema = z.object({
  n: z.number().int().min(1).max(15),
});

type StairsInput = z.infer<typeof stairsSchema>;

const STAIRS_CODE = `function climbStairs(n: number): number {
  if (n <= 2) return n;
  const dp = new Array(n + 1).fill(0);
  dp[0] = 1; dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }
  return dp[n];
}`;

function generateStairsTrace({ n }: StairsInput): VisualizationTrace {
  const dp: Array<number | string> = Array.from({ length: n + 1 }, () => '?');
  dp[0] = 1;
  dp[1] = 1;
  const makeCells = () => dp.map((value, i) => ({ id: `c-${i}`, label: `dp[${i}]`, value }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 4,
      lineNumbers: { cpp: 5, python: 3, typescript: 4 },
      eventType: 'init',
      explanation: `Base cases: dp[0] = 1 way (stay), dp[1] = 1 way (1 step).`,
      variables: { n, dp0: 1, dp1: 1 },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { done: ['c-0', 'c-1'] },
    },
  ];

  for (let i = 2; i <= n; i++) {
    dp[i] = Number(dp[i - 1]) + Number(dp[i - 2]);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 6, python: 5, typescript: 6 },
      eventType: 'update',
      explanation: `Step ${i}: dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]}.`,
      variables: { i, prev1: Number(dp[i - 1]), prev2: Number(dp[i - 2]), ways: Number(dp[i]) },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { updated: [`c-${i}`], comparing: [`c-${i - 1}`, `c-${i - 2}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 7, python: 6, typescript: 8 },
    eventType: 'complete',
    explanation: `Total distinct ways to climb ${n} stairs = ${dp[n]}.`,
    variables: { result: Number(dp[n]) },
    visualState: { kind: 'grid1d', cells: makeCells(), resultSummary: `Ways(${n}) = ${dp[n]}` },
    highlights: { solutionPath: [`c-${n}`] },
  });

  return { algorithmId: 'climbing-stairs', approachId: 'tabulation', frames, finalResult: String(dp[n]) };
}

export const climbingStairsAlgorithm: AlgorithmDefinition<StairsInput> = {
  id: 'climbing-stairs',
  slug: 'climbing-stairs',
  title: 'Climbing Stairs',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '1D Linear DP',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Fibonacci Number (DP)'],
  shortDescription: 'Count distinct ways to reach the nth stair taking 1 or 2 steps at a time.',
  problemStatement: 'You are climbing a staircase with n steps. Each time you can either climb 1 or 2 steps. In how many distinct ways can you reach the top?',
  inputFormat: 'Positive integer n.',
  outputFormat: 'Number of distinct ways.',
  visualExplanation: 'To arrive at step i, your last move was either a 1-step from i-1 or a 2-step from i-2, so dp[i] = dp[i-1] + dp[i-2].',
  examples: [
    { input: 'n = 4', output: '5', explanation: 'Ways: 1+1+1+1, 1+1+2, 1+2+1, 2+1+1, 2+2.' },
    { input: 'n = 5', output: '8', explanation: 'dp[5] = dp[4] + dp[3] = 5 + 3 = 8.' },
  ],
  constraints: ['1 <= n <= 45'],
  intuition: ['Direct application of Fibonacci recurrence with dp[0] = 1, dp[1] = 1.'],
  keyTakeaways: ['Can be space-optimized to O(1) using two rolling variables.'],
  edgeCases: [{ label: 'n = 1', input: 'n = 1', expected: '1' }],
  commonMistakes: ['Setting dp[0] = 0 instead of 1.'],
  interviewFollowUps: ['What if you can climb 1, 2, ..., k steps at a time?'],
  defaultInput: { n: 5 },
  rawDefaultInputs: { n: '5' },
  inputFields: [{ key: 'n', label: 'Stairs n', placeholder: '5', type: 'number' }],
  parseRawInputs: (raw) => {
    const parsed = stairsSchema.safeParse({ n: Number(raw.n) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'n must be in [1, 15].' };
  },
  inputSchema: stairsSchema,
  approaches: [
    {
      id: 'tabulation',
      name: '1D Tabulation',
      tier: 'optimal',
      description: 'Bottom-up DP computing dp[i] = dp[i-1] + dp[i-2].',
      intuition: 'Each step builds directly on the previous two subproblems.',
      pseudocode: 'dp[0]=1, dp[1]=1; for i=2..n: dp[i]=dp[i-1]+dp[i-2]',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Single loop of n-1 additions.',
      codeLanguage: 'typescript',
      displayCode: STAIRS_CODE,
      generateTrace: generateStairsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  long long a = 1, b = 1;\n  for (int i = 2; i <= n; i++) { long long c = a + b; a = b; b = c; }\n  cout << b;\n  return 0;\n}`,
    python: `import sys\nn = int(sys.stdin.read().strip().split()[-1])\na, b = 1, 1\nfor _ in range(2, n + 1):\n    a, b = b, a + b\nprint(b)`,
  },
  starterCode: {
    cpp: `int climbStairs(int n) {\n  // TODO\n  return 0;\n}`,
    python: `def climb_stairs(n: int) -> int:\n    # TODO\n    return 0`,
    typescript: STAIRS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'n = 1', inputSummary: '1', expectedOutput: '1' },
    { id: 'tc-2', label: 'n = 5', inputSummary: '5', expectedOutput: '8' },
  ],
};
