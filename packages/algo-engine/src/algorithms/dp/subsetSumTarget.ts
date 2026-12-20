import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const subsetSumSchema = z.object({
  nums: z.array(z.number().int().min(1).max(30)).min(1).max(6),
  target: z.number().int().min(0).max(20),
});

type SubsetSumInput = z.infer<typeof subsetSumSchema>;

const SUBSET_SUM_CODE = `function subsetSum(nums: number[], target: number): boolean {
  const n = nums.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(target + 1).fill(false));
  for (let i = 0; i <= n; i++) dp[i][0] = true;
  for (let i = 1; i <= n; i++) {
    for (let s = 1; s <= target; s++) {
      const skip = dp[i - 1][s];
      const pick = s >= nums[i - 1] ? dp[i - 1][s - nums[i - 1]] : false;
      dp[i][s] = skip || pick;
    }
  }
  return dp[n][target];
}`;

function generateSubsetSumTrace({ nums, target }: SubsetSumInput): VisualizationTrace {
  const n = nums.length;
  const dp = Array.from({ length: n + 1 }, () => new Array<boolean>(target + 1).fill(false));
  for (let i = 0; i <= n; i++) dp[i]![0] = true;
  const rowHeaders = ['∅', ...nums.map((v, i) => `a${i}=${v}`)];
  const colHeaders = Array.from({ length: target + 1 }, (_, s) => `s=${s}`);
  const makeRows = () =>
    dp.map((row, r) => row.map((val, c) => ({ id: `g-${r}-${c}`, value: val ? 'T' : 'F' })));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 4,
      lineNumbers: { cpp: 6, python: 4, typescript: 4 },
      eventType: 'init',
      explanation: `Base case: sum 0 is always achievable (T) with empty subset.`,
      variables: { n, target },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
      highlights: {},
    },
  ];

  for (let i = 1; i <= n; i++) {
    const val = nums[i - 1]!;
    for (let s = 1; s <= target; s++) {
      const skip = dp[i - 1]![s]!;
      const pick = s >= val ? dp[i - 1]![s - val]! : false;
      dp[i]![s] = skip || pick;
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 7, python: 7, typescript: 9 },
      eventType: 'update',
      explanation: `Processed item a[${i - 1}]=${val}: updated row ${i} sums 1..${target}.`,
      variables: { itemIndex: i - 1, val, targetAchieved: dp[i]![target]! },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows() },
      highlights: { updated: Array.from({ length: target + 1 }, (_, c) => `g-${i}-${c}`) },
    });
  }

  const ans = dp[n]![target]!;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 8, python: 8, typescript: 12 },
    eventType: 'complete',
    explanation: `Target sum ${target} is ${ans ? 'achievable (true)' : 'not achievable (false)'}.`,
    variables: { result: ans },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: makeRows(), resultSummary: String(ans) },
    highlights: { solutionPath: [`g-${n}-${target}`] },
  });

  return { algorithmId: 'subset-sum-target', approachId: 'tabulation-2d', frames, finalResult: String(ans) };
}

export const subsetSumTargetAlgorithm: AlgorithmDefinition<SubsetSumInput> = {
  id: 'subset-sum-target',
  slug: 'subset-sum-target',
  title: 'Subset Sum Equals Target',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'Subsequence & Partition DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: ['0/1 Knapsack'],
  shortDescription: 'Determine whether any subset of positive integers sums to an exact target.',
  problemStatement: 'Given an array of positive integers nums and a target sum, return true if there exists a subset of nums whose sum equals target, and false otherwise.',
  inputFormat: 'Positive integer array nums and integer target.',
  outputFormat: 'true or false.',
  visualExplanation: '2D boolean DP where dp[i][s] indicates whether sum s can be formed using the first i items.',
  examples: [
    { input: 'nums=[1, 2, 3, 4], target=4', output: 'true', explanation: 'Subset {1, 3} or {4} sums to 4.' },
    { input: 'nums=[2, 4, 6], target=5', output: 'false', explanation: 'All elements are even, so odd sum 5 is impossible.' },
  ],
  constraints: ['1 <= n <= 200', '0 <= target <= 10^4'],
  intuition: ['Each item can either be skipped (dp[i-1][s]) or picked if s >= val (dp[i-1][s-val]).'],
  keyTakeaways: ['Foundation for Partition Equal Subset Sum and Target Sum.'],
  edgeCases: [{ label: 'Target 0', input: 'nums=[2, 3], target=0', expected: 'true' }],
  commonMistakes: ['Iterating sum forward in 1D space optimization (must iterate target down to val).'],
  interviewFollowUps: ['How to count the number of subsets instead of boolean feasibility?'],
  defaultInput: { nums: [1, 2, 3, 4], target: 6 },
  rawDefaultInputs: { nums: '1, 2, 3, 4', target: '6' },
  inputFields: [
    { key: 'nums', label: 'Items', placeholder: '1, 2, 3, 4', type: 'number-array' },
    { key: 'target', label: 'Target Sum', placeholder: '6', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 6);
    if (!arr) return { success: false, error: 'Provide 1–6 items.' };
    const parsed = subsetSumSchema.safeParse({ nums: arr, target: Number(raw.target) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Target must be 0..20.' };
  },
  inputSchema: subsetSumSchema,
  approaches: [
    {
      id: 'tabulation-2d',
      name: '2D Boolean Tabulation',
      tier: 'optimal',
      description: 'Tabulate dp[i][s] = dp[i-1][s] || dp[i-1][s-nums[i-1]].',
      intuition: 'Classic pick / not-pick subset feasibility.',
      pseudocode: 'dp[i][s] = dp[i-1][s] || (s>=a[i-1] && dp[i-1][s-a[i-1]])',
      timeComplexity: 'O(n * target)',
      spaceComplexity: 'O(n * target)',
      complexityExplanation: 'n rows by target+1 columns.',
      codeLanguage: 'typescript',
      displayCode: SUBSET_SUM_CODE,
      generateTrace: generateSubsetSumTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n, t; if (!(cin >> n >> t)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  vector<char> dp(t + 1, 0); dp[0] = 1;\n  for (int x : a) for (int s = t; s >= x; s--) if (dp[s - x]) dp[s] = 1;\n  cout << (dp[t] ? "true" : "false");\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, t = data[0], data[1]\na = data[2:2+n]\ndp = [False] * (t + 1); dp[0] = True\nfor x in a:\n    for s in range(t, x - 1, -1):\n        if dp[s - x]: dp[s] = True\nprint("true" if dp[t] else "false")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nbool subsetSumToK(int n, int k, vector<int>& arr) { return false; }`,
    python: `def subset_sum(nums: list[int], target: int) -> bool:\n    return False`,
    typescript: SUBSET_SUM_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Achievable', inputSummary: '4 6\n1 2 3 4', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Unachievable', inputSummary: '3 5\n2 4 6', expectedOutput: 'false' },
  ],
};
