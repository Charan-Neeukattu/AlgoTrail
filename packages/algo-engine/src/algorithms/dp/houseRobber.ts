import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const robSchema = z.object({
  nums: z.array(z.number().int().min(0).max(500)).min(1).max(12),
});

type RobInput = z.infer<typeof robSchema>;

const ROB_CODE = `function rob(nums: number[]): number {
  const n = nums.length;
  if (n === 1) return nums[0];
  const dp = new Array(n).fill(0);
  dp[0] = nums[0];
  dp[1] = Math.max(nums[0], nums[1]);
  for (let i = 2; i < n; i++) {
    dp[i] = Math.max(dp[i - 1], nums[i] + dp[i - 2]);
  }
  return dp[n - 1];
}`;

function generateRobTrace({ nums }: RobInput): VisualizationTrace {
  const n = nums.length;
  const dp: Array<number | string> = Array.from({ length: n }, () => '?');
  dp[0] = nums[0]!;
  if (n > 1) dp[1] = Math.max(nums[0]!, nums[1]!);
  const makeCells = () => dp.map((value, i) => ({ id: `c-${i}`, label: `dp[${i}]`, value }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 5,
      lineNumbers: { cpp: 6, python: 4, typescript: 5 },
      eventType: 'init',
      explanation: `Base cases: dp[0]=${dp[0]}${n > 1 ? `, dp[1]=max(${nums[0]}, ${nums[1]})=${dp[1]}` : ''}.`,
      variables: { n, dp0: Number(dp[0]), ...(n > 1 ? { dp1: Number(dp[1]) } : {}) },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { done: n > 1 ? ['c-0', 'c-1'] : ['c-0'] },
    },
  ];

  for (let i = 2; i < n; i++) {
    const skip = Number(dp[i - 1]);
    const pick = nums[i]! + Number(dp[i - 2]);
    dp[i] = Math.max(skip, pick);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 7, python: 6, typescript: 8 },
      eventType: 'update',
      explanation: `House ${i} ($${nums[i]}): pick=${pick} vs skip=${skip} → dp[${i}] = ${dp[i]}.`,
      variables: { i, money: nums[i]!, pick, skip, best: Number(dp[i]) },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { updated: [`c-${i}`], comparing: [`c-${i - 1}`, `c-${i - 2}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 8, python: 7, typescript: 10 },
    eventType: 'complete',
    explanation: `Maximum non-adjacent sum = ${dp[n - 1]}.`,
    variables: { maxRobbed: Number(dp[n - 1]) },
    visualState: { kind: 'grid1d', cells: makeCells(), resultSummary: `Max = ${dp[n - 1]}` },
    highlights: { solutionPath: [`c-${n - 1}`] },
  });

  return { algorithmId: 'house-robber', approachId: 'tabulation', frames, finalResult: String(dp[n - 1]) };
}

export const houseRobberAlgorithm: AlgorithmDefinition<RobInput> = {
  id: 'house-robber',
  slug: 'house-robber',
  title: 'House Robber (Max Non-Adjacent Sum)',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '1D Linear DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Climbing Stairs'],
  shortDescription: 'Maximize sum of elements in an array with no two adjacent elements selected.',
  problemStatement: 'Given an integer array nums representing money in each house along a street, return the maximum amount you can collect without picking two adjacent houses.',
  inputFormat: 'Non-negative integer array nums.',
  outputFormat: 'Maximum non-adjacent sum.',
  visualExplanation: 'At house i, either skip it (keeping dp[i-1]) or rob it (adding nums[i] + dp[i-2]).',
  examples: [
    { input: 'nums=[2, 7, 9, 3, 1]', output: '12', explanation: 'Pick 2 + 9 + 1 = 12.' },
    { input: 'nums=[2, 1, 1, 2]', output: '4', explanation: 'Skip two middle houses and pick 2 + 2 = 4.' },
  ],
  constraints: ['1 <= n <= 100'],
  intuition: ['Pick / not-pick recurrence over linear array.'],
  keyTakeaways: ['Foundation for House Robber II (circular) and Tree DP (House Robber III).'],
  edgeCases: [{ label: 'Single house', input: 'nums=[9]', expected: '9' }],
  commonMistakes: ['Assuming alternating odd/even indices is always optimal (counterexample: [2, 1, 1, 2]).'],
  interviewFollowUps: ['What if the houses are arranged in a circle?'],
  defaultInput: { nums: [2, 7, 9, 3, 1] },
  rawDefaultInputs: { nums: '2, 7, 9, 3, 1' },
  inputFields: [{ key: 'nums', label: 'House Values', placeholder: '2, 7, 9, 3, 1', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 values.' };
    const parsed = robSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: robSchema,
  approaches: [
    {
      id: 'tabulation',
      name: '1D Pick / Skip DP',
      tier: 'optimal',
      description: 'Bottom-up DP computing max(dp[i-1], nums[i] + dp[i-2]).',
      intuition: 'Cannot rob adjacent house i-1 if robbing house i.',
      pseudocode: 'dp[i] = max(dp[i-1], nums[i] + dp[i-2])',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Single pass over n houses.',
      codeLanguage: 'typescript',
      displayCode: ROB_CODE,
      generateTrace: generateRobTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  long long p2 = 0, p1 = 0;\n  for (int i = 0; i < n; i++) { long long x; cin >> x; long long c = max(p1, p2 + x); p2 = p1; p1 = c; }\n  cout << p1;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\np2 = p1 = 0\nfor x in data[1:1+n]:\n    p2, p1 = p1, max(p1, p2 + x)\nprint(p1)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint rob(vector<int>& nums) { return 0; }`,
    python: `def rob(nums: list[int]) -> int:\n    return 0`,
    typescript: ROB_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '5 Houses', inputSummary: '5\n2 7 9 3 1', expectedOutput: '12' },
    { id: 'tc-2', label: 'Skip Two', inputSummary: '4\n2 1 1 2', expectedOutput: '4' },
  ],
};
