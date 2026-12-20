import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const partSchema = z.object({
  nums: z.array(z.number().int().min(1).max(30)).min(1).max(8),
});

type PartInput = z.infer<typeof partSchema>;

const PART_CODE = `function canPartition(nums: number[]): boolean {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) return false;
  const target = total / 2;
  const dp = new Array(target + 1).fill(false);
  dp[0] = true;
  for (const x of nums) {
    for (let s = target; s >= x; s--) {
      if (dp[s - x]) dp[s] = true;
    }
  }
  return dp[target];
}`;

function generatePartTrace({ nums }: PartInput): VisualizationTrace {
  const total = nums.reduce((a, b) => a + b, 0);
  if (total % 2 !== 0) {
    return {
      algorithmId: 'partition-equal-subset-sum',
      approachId: 'subset-dp-1d',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 3,
          lineNumbers: { cpp: 7, python: 5, typescript: 3 },
          eventType: 'complete',
          explanation: `Total sum = ${total} is odd; cannot split into two equal integer subsets (false).`,
          variables: { total, result: false },
          visualState: { kind: 'grid1d', cells: [{ id: 'c-0', label: 'total', value: total }], resultSummary: 'false (odd sum)' },
          highlights: {},
        },
      ],
      finalResult: 'false',
    };
  }

  const target = total / 2;
  const dp = new Array<boolean>(target + 1).fill(false);
  dp[0] = true;
  const makeCells = () => dp.map((v, s) => ({ id: `c-${s}`, label: `s=${s}`, value: v ? 'T' : 'F' }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 6,
      lineNumbers: { cpp: 8, python: 8, typescript: 6 },
      eventType: 'init',
      explanation: `Total sum = ${total} (even) → search subset summing to target = ${target}.`,
      variables: { total, target },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { done: ['c-0'] },
    },
  ];

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]!;
    for (let s = target; s >= x; s--) {
      if (dp[s - x]) dp[s] = true;
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 9, python: 11, typescript: 9 },
      eventType: 'update',
      explanation: `After considering nums[${i}]=${x}: dp[${target}] = ${dp[target]}.`,
      variables: { item: x, targetAchieved: dp[target]! },
      visualState: { kind: 'grid1d', cells: makeCells() },
      highlights: { updated: dp.map((v, s) => (v ? `c-${s}` : '')).filter(Boolean) },
    });
  }

  const ans = dp[target]!;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 10, python: 12, typescript: 12 },
    eventType: 'complete',
    explanation: `Equal partition possible: ${ans}.`,
    variables: { canPartition: ans },
    visualState: { kind: 'grid1d', cells: makeCells(), resultSummary: String(ans) },
    highlights: { solutionPath: [`c-${target}`] },
  });

  return { algorithmId: 'partition-equal-subset-sum', approachId: 'subset-dp-1d', frames, finalResult: String(ans) };
}

export const partitionEqualSubsetSumAlgorithm: AlgorithmDefinition<PartInput> = {
  id: 'partition-equal-subset-sum',
  slug: 'partition-equal-subset-sum',
  title: 'Partition Equal Subset Sum',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'Subsequence & Partition DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Subset Sum Equals Target'],
  shortDescription: 'Check if an array can be partitioned into two subsets with equal sums.',
  problemStatement: 'Given a non-empty array of positive integers nums, return true if it can be partitioned into two subsets such that the sum of elements in both subsets is equal.',
  inputFormat: 'Positive integer array nums.',
  outputFormat: 'true or false.',
  visualExplanation: 'If totalSum is odd, return false immediately. Otherwise reduce to Subset Sum with target = totalSum / 2.',
  examples: [
    { input: 'nums=[1, 5, 11, 5]', output: 'true', explanation: '[1, 5, 5] and [11] both sum to 11.' },
    { input: 'nums=[1, 2, 3, 5]', output: 'false', explanation: 'Total sum is 11 (odd), so equal partition is impossible.' },
  ],
  constraints: ['1 <= n <= 200'],
  intuition: ['Finding one subset of sum total/2 automatically leaves the remaining elements summing to total/2.'],
  keyTakeaways: ['1D boolean DP iterates target down to x so each element is used at most once.'],
  edgeCases: [{ label: 'Odd total sum', input: 'nums=[1, 2, 3, 5]', expected: 'false' }],
  commonMistakes: ['Iterating s from x up to target, which turns 0/1 into unbounded knapsack.'],
  interviewFollowUps: ['How to minimize |S1 - S2| when equal partition is impossible?'],
  defaultInput: { nums: [1, 5, 11, 5] },
  rawDefaultInputs: { nums: '1, 5, 11, 5' },
  inputFields: [{ key: 'nums', label: 'Array nums', placeholder: '1, 5, 11, 5', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 8);
    if (!arr) return { success: false, error: 'Provide 1–8 positive integers.' };
    const parsed = partSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be 1..30.' };
  },
  inputSchema: partSchema,
  approaches: [
    {
      id: 'subset-dp-1d',
      name: '1D Subset Sum Reduction',
      tier: 'optimal',
      description: 'Reduce to Subset Sum(total/2) using 1D reverse-loop DP.',
      intuition: 'One half summing to total/2 guarantees the other half also equals total/2.',
      pseudocode: 'if sum%2: false; target=sum/2; for x in nums: for s=target..x: dp[s]|=dp[s-x]',
      timeComplexity: 'O(n * sum)',
      spaceComplexity: 'O(sum)',
      complexityExplanation: 'Single 1D boolean array of size total/2 + 1.',
      codeLanguage: 'typescript',
      displayCode: PART_CODE,
      generateTrace: generatePartTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); int tot = 0;\n  for (int i = 0; i < n; i++) { cin >> a[i]; tot += a[i]; }\n  if (tot % 2) { cout << "false"; return 0; }\n  int t = tot / 2; vector<char> dp(t + 1, 0); dp[0] = 1;\n  for (int x : a) for (int s = t; s >= x; s--) if (dp[s - x]) dp[s] = 1;\n  cout << (dp[t] ? "true" : "false");\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\ntot = sum(a)\nif tot % 2:\n    print("false")\nelse:\n    t = tot // 2\n    dp = [False] * (t + 1); dp[0] = True\n    for x in a:\n        for s in range(t, x - 1, -1):\n            if dp[s - x]: dp[s] = True\n    print("true" if dp[t] else "false")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nbool canPartition(vector<int>& nums) { return false; }`,
    python: `def can_partition(nums: list[int]) -> bool:\n    return False`,
    typescript: PART_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Can Partition', inputSummary: '4\n1 5 11 5', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Odd Sum', inputSummary: '4\n1 2 3 5', expectedOutput: 'false' },
  ],
};
