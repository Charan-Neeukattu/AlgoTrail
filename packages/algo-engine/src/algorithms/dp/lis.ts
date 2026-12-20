import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const lisSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(12),
});

type LisInput = z.infer<typeof lisSchema>;

const LIS_CODE = `function lengthOfLIS(nums: number[]): number {
  const dp = new Array(nums.length).fill(1);
  let best = 1;
  for (let i = 1; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    }
    best = Math.max(best, dp[i]);
  }
  return best;
}`;

function generateLisTrace({ nums }: LisInput): VisualizationTrace {
  const dp = new Array<number>(nums.length).fill(1);
  let best = 1;
  const frames: StepFrame[] = [];
  const toCells = () => dp.map((v, i) => ({ id: `c-${i}`, label: `${nums[i]} (dp[${i}])`, value: v }));

  for (let i = 1; i < nums.length; i++) {
    for (let j = 0; j < i; j++) {
      if (nums[j]! < nums[i]!) {
        dp[i] = Math.max(dp[i]!, dp[j]! + 1);
      }
    }
    best = Math.max(best, dp[i]!);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 5, python: 6, typescript: 8 },
      explanation: `At i=${i} (val=${nums[i]}): dp[${i}] = ${dp[i]}, global LIS best = ${best}.`,
      variables: { i, 'nums[i]': nums[i]!, [`dp[${i}]`]: dp[i]!, best },
      visualState: { kind: 'grid1d', cells: toCells() },
      highlights: { updated: [`c-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 8, python: 10, typescript: 10 },
    explanation: `Longest Increasing Subsequence length = ${best}.`,
    variables: { result: best },
    visualState: { kind: 'grid1d', cells: toCells(), resultSummary: `LIS Length = ${best}` },
    highlights: {},
  });

  return { algorithmId: 'lis', approachId: 'dp-n2', frames, finalResult: String(best) };
}

export const lisAlgorithm: AlgorithmDefinition<LisInput> = {
  id: 'lis',
  slug: 'longest-increasing-subsequence',
  title: 'Longest Increasing Subsequence',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'Subsequence DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Fibonacci Sequence'],
  shortDescription: 'Find the length of the longest strictly increasing subsequence in an array.',
  problemStatement: 'Given an integer array nums, return the length of the longest strictly increasing subsequence.',
  inputFormat: 'Integer array nums.',
  outputFormat: 'Length of LIS.',
  visualExplanation: 'dp[i] stores the longest increasing subsequence ending at index i by extending any earlier j < i with nums[j] < nums[i].',
  examples: [
    { input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4', explanation: '[2, 3, 7, 101] has length 4.' },
    { input: 'nums = [5, 4, 3, 2]', output: '1', explanation: 'Strictly decreasing array has LIS length 1.' },
  ],
  constraints: ['1 <= nums.length <= 12'],
  intuition: ['Each element starts a subsequence of length 1 and can extend any smaller predecessor.'],
  keyTakeaways: ['O(n²) DP; can be optimized to O(n log n) with Patience Sorting + Binary Search.'],
  edgeCases: [{ label: 'Strictly decreasing', input: '[5, 4, 3, 2]', expected: '1' }],
  commonMistakes: ['Returning `dp[n-1]` instead of `max(dp)` (LIS does not have to end at the last element).'],
  interviewFollowUps: ['How does Patience Sorting + Lower Bound solve LIS in O(n log n)?'],
  defaultInput: { nums: [10, 9, 2, 5, 3, 7, 101, 18] },
  rawDefaultInputs: { nums: '10, 9, 2, 5, 3, 7, 101, 18' },
  inputFields: [{ key: 'nums', label: 'Array', placeholder: '10, 9, 2, 5, 3, 7, 101, 18', type: 'number-array' }],
  inputSchema: lisSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!nums) return { success: false, error: 'Provide 1–12 integers.' };
    return { success: true, data: { nums } };
  },
  approaches: [
    {
      id: 'dp-n2',
      name: 'Bottom-Up 1D DP (Better)',
      tier: 'better',
      description: 'Computes dp[i] = LIS ending at i in O(n²) time.',
      intuition: 'Extend smaller predecessors.',
      pseudocode: `dp = [1]*n\nfor i in 1..n-1:\n  for j in 0..i-1:\n    if nums[j] < nums[i]: dp[i] = max(dp[i], dp[j] + 1)\nreturn max(dp)`,
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Nested loops over pairs (j < i).',
      codeLanguage: 'typescript',
      displayCode: LIS_CODE,
      generateTrace: generateLisTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int lengthOfLIS(const vector<int>& nums) {
    vector<int> tails;
    for (int x : nums) {
        auto it = lower_bound(tails.begin(), tails.end(), x);
        if (it == tails.end()) tails.push_back(x);
        else *it = x;
    }
    return static_cast<int>(tails.size());
}`,
    python: `import bisect
def length_of_lis(nums: list[int]) -> int:
    tails: list[int] = []
    for x in nums:
        idx = bisect.bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)`,
  },
  starterCode: {
    cpp: `int lengthOfLIS(vector<int>& nums) {\n    return 0;\n}`,
    python: `def length_of_lis(nums: list[int]) -> int:\n    return 0`,
    typescript: `function lengthOfLIS(nums: number[]): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[10,9,2,5,3,7,101,18]', expectedOutput: '4' },
    { id: 'tc-2', label: 'Decreasing', inputSummary: '[5,4,3,2]', expectedOutput: '1' },
  ],
};
