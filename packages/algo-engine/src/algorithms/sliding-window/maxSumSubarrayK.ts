import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const maxWinSchema = z.object({
  nums: z.array(z.number().int().min(-500).max(500)).min(1).max(12),
  k: z.number().int().min(1).max(12),
});

type MaxWinInput = z.infer<typeof maxWinSchema>;

const MAX_WIN_CODE = `function maxSumSubarrayK(nums: number[], k: number): number {
  let winSum = 0;
  for (let i = 0; i < k; i++) winSum += nums[i];
  let best = winSum;
  for (let r = k; r < nums.length; r++) {
    winSum += nums[r] - nums[r - k];
    best = Math.max(best, winSum);
  }
  return best;
}`;

function generateMaxWinTrace({ nums, k }: MaxWinInput): VisualizationTrace {
  const winK = Math.min(k, nums.length);
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let winSum = 0;
  for (let i = 0; i < winK; i++) winSum += nums[i]!;
  let best = winSum;
  let bestStart = 0;

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 7, python: 3, typescript: 3 },
      eventType: 'init',
      explanation: `Initial window [0..${winK - 1}] sum = ${winSum}.`,
      variables: { k: winK, winSum, best },
      visualState: { kind: 'array', items, pointers: [], range: { start: 0, end: winK - 1, label: 'Window' } },
      highlights: { active: Array.from({ length: winK }, (_, i) => `a-${i}`) },
    },
  ];

  for (let r = winK; r < nums.length; r++) {
    winSum += nums[r]! - nums[r - winK]!;
    if (winSum > best) {
      best = winSum;
      bestStart = r - winK + 1;
    }
    const l = r - winK + 1;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 9, python: 5, typescript: 6 },
      eventType: 'pointer-move',
      explanation: `Slide window [${l}..${r}]: +${nums[r]} -${nums[r - winK]} → sum=${winSum}, best=${best}.`,
      variables: { left: l, right: r, winSum, best },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: l, color: 'blue' },
          { name: 'R', index: r, color: 'cyan' },
        ],
        range: { start: l, end: r, label: 'Window' },
      },
      highlights: { updated: Array.from({ length: winK }, (_, idx) => `a-${l + idx}`) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 10, python: 7, typescript: 9 },
    eventType: 'complete',
    explanation: `Maximum sum subarray of size ${winK} is ${best}.`,
    variables: { maxSum: best },
    visualState: {
      kind: 'array',
      items,
      pointers: [],
      range: { start: bestStart, end: bestStart + winK - 1, label: 'Best Window' },
      resultSummary: `Max Sum = ${best}`,
    },
    highlights: { solutionPath: Array.from({ length: winK }, (_, idx) => `a-${bestStart + idx}`) },
  });

  return { algorithmId: 'max-sum-subarray-size-k', approachId: 'fixed-window', frames, finalResult: String(best) };
}

export const maxSumSubarraySizeKAlgorithm: AlgorithmDefinition<MaxWinInput> = {
  id: 'max-sum-subarray-size-k',
  slug: 'max-sum-subarray-size-k',
  title: 'Maximum Sum Subarray of Size K',
  topic: 'sliding-window',
  topicLabel: 'Sliding Window',
  subtopic: 'Fixed & Basic Variable Windows',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Find maximum sum of any contiguous subarray of exact length k in O(n) time.',
  problemStatement: 'Given an integer array nums and an integer k, find the maximum sum of a contiguous subarray of size k.',
  inputFormat: 'Integer array nums and window size k.',
  outputFormat: 'Maximum window sum.',
  visualExplanation: 'Compute the first k elements once, then slide the fixed window by adding the incoming right element and subtracting the outgoing left element.',
  examples: [
    { input: 'nums=[2, 1, 5, 1, 3, 2], k=3', output: '9', explanation: 'Subarray [5, 1, 3] sums to 9.' },
    { input: 'nums=[4, -1, 2], k=3', output: '5', explanation: 'Window covers entire array for sum 5.' },
  ],
  constraints: ['1 <= k <= n <= 10^5'],
  intuition: ['O(1) per slide avoids O(n * k) repeated summation.'],
  keyTakeaways: ['Canonical fixed-size sliding window template.'],
  edgeCases: [{ label: 'k == n', input: 'nums=[4, -1, 2], k=3', expected: '5' }],
  commonMistakes: ['Initializing best = 0 when all numbers can be negative.'],
  interviewFollowUps: ['How to find the maximum element in every window of size k? (Monotonic deque).'],
  defaultInput: { nums: [2, 1, 5, 1, 3, 2], k: 3 },
  rawDefaultInputs: { nums: '2, 1, 5, 1, 3, 2', k: '3' },
  inputFields: [
    { key: 'nums', label: 'Array nums', placeholder: '2, 1, 5, 1, 3, 2', type: 'number-array' },
    { key: 'k', label: 'Window Size k', placeholder: '3', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = maxWinSchema.safeParse({ nums: arr, k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: maxWinSchema,
  approaches: [
    {
      id: 'fixed-window',
      name: 'Fixed Sliding Window',
      tier: 'optimal',
      description: 'Slide window of size k in O(n) time and O(1) space.',
      intuition: 'Reuse previous window sum by +in -out.',
      pseudocode: 'win+=a[r]-a[r-k]; best=max(best,win)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single linear pass.',
      codeLanguage: 'typescript',
      displayCode: MAX_WIN_CODE,
      generateTrace: generateMaxWinTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  long long s = 0; for (int i = 0; i < k; i++) s += a[i];\n  long long best = s;\n  for (int r = k; r < n; r++) { s += a[r] - a[r - k]; best = max(best, s); }\n  cout << best;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, k = data[0], data[1]; a = data[2:2+n]\ns = sum(a[:k]); best = s\nfor r in range(k, n):\n    s += a[r] - a[r - k]\n    best = max(best, s)\nprint(best)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint maxSumSubarray(vector<int>& nums, int k) { return 0; }`,
    python: `def max_sum_subarray(nums: list[int], k: int) -> int:\n    return 0`,
    typescript: MAX_WIN_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '6 3\n2 1 5 1 3 2', expectedOutput: '9' },
    { id: 'tc-2', label: 'All Negative', inputSummary: '3 2\n-5 -2 -9', expectedOutput: '-7' },
  ],
};
