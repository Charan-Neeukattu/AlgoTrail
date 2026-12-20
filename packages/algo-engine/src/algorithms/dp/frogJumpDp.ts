import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const frogSchema = z.object({
  heights: z.array(z.number().int().min(0).max(500)).min(1).max(12),
});

type FrogInput = z.infer<typeof frogSchema>;

const FROG_CODE = `function frogJump(h: number[]): number {
  const n = h.length, dp = new Array(n).fill(0);
  for (let i = 1; i < n; i++) {
    const oneStep = dp[i - 1] + Math.abs(h[i] - h[i - 1]);
    const twoStep = i > 1 ? dp[i - 2] + Math.abs(h[i] - h[i - 2]) : Infinity;
    dp[i] = Math.min(oneStep, twoStep);
  }
  return dp[n - 1];
}`;

function generateFrogTrace({ heights }: FrogInput): VisualizationTrace {
  const n = heights.length;
  const dp: Array<number | string> = Array.from({ length: n }, () => '?');
  dp[0] = 0;
  const makeCells = () => dp.map((value, i) => ({ id: `c-${i}`, label: `dp[${i}]`, value }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 8, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Base case: dp[0] = 0 energy at stone 0 (height ${heights[0]}).`,
      variables: { n, dp0: 0 },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { done: ['c-0'] },
    },
  ];

  for (let i = 1; i < n; i++) {
    const one = Number(dp[i - 1]) + Math.abs(heights[i]! - heights[i - 1]!);
    const two = i > 1 ? Number(dp[i - 2]) + Math.abs(heights[i]! - heights[i - 2]!) : Infinity;
    dp[i] = Math.min(one, two);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 12, python: 7, typescript: 6 },
      eventType: 'update',
      explanation: `Stone ${i} (h=${heights[i]}): 1-step=${one}, 2-step=${two === Infinity ? 'Inf' : two} → dp[${i}] = ${dp[i]}.`,
      variables: { i, height: heights[i]!, oneStep: one, twoStep: two === Infinity ? 'Inf' : two, dpI: Number(dp[i]) },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { updated: [`c-${i}`], comparing: i > 1 ? [`c-${i - 1}`, `c-${i - 2}`] : [`c-${i - 1}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 15, python: 8, typescript: 8 },
    eventType: 'complete',
    explanation: `Minimum energy to reach stone ${n - 1} = ${dp[n - 1]}.`,
    variables: { minEnergy: Number(dp[n - 1]) },
    visualState: { kind: 'grid1d', cells: makeCells(), resultSummary: `Min Energy = ${dp[n - 1]}` },
    highlights: { solutionPath: [`c-${n - 1}`] },
  });

  return { algorithmId: 'frog-jump-dp', approachId: 'tabulation', frames, finalResult: String(dp[n - 1]) };
}

export const frogJumpDpAlgorithm: AlgorithmDefinition<FrogInput> = {
  id: 'frog-jump-dp',
  slug: 'frog-jump-dp',
  title: 'Frog Jump (Min Energy)',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '1D Linear DP',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Climbing Stairs'],
  shortDescription: 'Find minimum energy for a frog to jump from stone 0 to n-1 taking 1 or 2 steps.',
  problemStatement: 'Given stone heights h[0..n-1], a frog starts at stone 0 and can jump +1 or +2 stones at energy cost |h[i] - h[j]|. Return minimum total energy to reach stone n-1.',
  inputFormat: 'Integer array heights.',
  outputFormat: 'Minimum total energy.',
  visualExplanation: 'Greedy choice fails when a slightly larger jump avoids a tall spike; DP checks both 1-step and 2-step arrivals at every stone.',
  examples: [
    { input: 'heights=[10, 20, 30, 10]', output: '20', explanation: '0->1 (10) -> 3 (10) = 20.' },
    { input: 'heights=[10]', output: '0', explanation: 'Already at the destination stone, so energy cost is 0.' },
  ],
  constraints: ['1 <= n <= 10^5'],
  intuition: ['Optimal substructure: min energy to stone i depends only on stones i-1 and i-2.'],
  keyTakeaways: ['Can be space-optimized to O(1) using two variables.'],
  edgeCases: [{ label: 'Single stone', input: 'heights=[10]', expected: '0' }],
  commonMistakes: ['Greedily picking the cheaper next jump instead of using DP.'],
  interviewFollowUps: ['How to generalize to jumps of up to K stones?'],
  defaultInput: { heights: [30, 10, 60, 10, 60, 50] },
  rawDefaultInputs: { heights: '30, 10, 60, 10, 60, 50' },
  inputFields: [{ key: 'heights', label: 'Stone Heights', placeholder: '30, 10, 60, 10, 60, 50', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.heights ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 heights.' };
    const parsed = frogSchema.safeParse({ heights: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid heights.' };
  },
  inputSchema: frogSchema,
  approaches: [
    {
      id: 'tabulation',
      name: '1D Tabulation',
      tier: 'optimal',
      description: 'Bottom-up DP over stones 0..n-1.',
      intuition: 'Transition from i-1 or i-2 taking minimum energy.',
      pseudocode: 'dp[i] = min(dp[i-1]+|h[i]-h[i-1]|, dp[i-2]+|h[i]-h[i-2]|)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Single pass computing n states.',
      codeLanguage: 'typescript',
      displayCode: FROG_CODE,
      generateTrace: generateFrogTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> h(n); for (int i = 0; i < n; i++) cin >> h[i];\n  int prev2 = 0, prev1 = 0;\n  for (int i = 1; i < n; i++) {\n    int one = prev1 + abs(h[i] - h[i - 1]);\n    int two = i > 1 ? prev2 + abs(h[i] - h[i - 2]) : 1e9;\n    int cur = min(one, two);\n    prev2 = prev1; prev1 = cur;\n  }\n  cout << prev1;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; h = data[1:1+n]\np2 = p1 = 0\nfor i in range(1, n):\n    one = p1 + abs(h[i] - h[i - 1])\n    two = p2 + abs(h[i] - h[i - 2]) if i > 1 else float('inf')\n    p2, p1 = p1, min(one, two)\nprint(p1)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint frogJump(vector<int>& heights) { return 0; }`,
    python: `def frog_jump(heights: list[int]) -> int:\n    return 0`,
    typescript: FROG_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '6 Stones', inputSummary: '6\n30 10 60 10 60 50', expectedOutput: '40' },
    { id: 'tc-2', label: 'Single Stone', inputSummary: '1\n10', expectedOutput: '0' },
  ],
};
