import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const splitSchema = z.object({
  nums: z.array(z.number().int().min(0).max(1000)).min(1).max(12),
  k: z.number().int().min(1).max(12),
});

type SplitInput = z.infer<typeof splitSchema>;

const SPLIT_CODE = `function splitArray(nums: number[], k: number): number {
  let low = Math.max(...nums), high = nums.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let splits = 1, curr = 0;
    for (const x of nums) {
      if (curr + x > mid) { splits++; curr = x; }
      else curr += x;
    }
    if (splits <= k) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateSplitTrace({ nums, k }: SplitInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  const targetK = Math.min(k, nums.length);
  let low = Math.max(...nums);
  let high = nums.reduce((a, b) => a + b, 0);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Search min largest subarray sum in [${low} .. ${high}] for k=${targetK} parts.`,
      variables: { low, high, k: targetK },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let splits = 1;
    let curr = 0;
    for (const x of nums) {
      if (curr + x > mid) {
        splits++;
        curr = x;
      } else {
        curr += x;
      }
    }
    const ok = splits <= targetK;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 10 : 11,
      lineNumbers: ok ? { cpp: 11, python: 14, typescript: 10 } : { cpp: 11, python: 16, typescript: 11 },
      eventType: 'compare',
      explanation: `Cap mid = ${mid}: uses ${splits} subarrays (limit ${targetK}) → ${ok ? 'feasible, high=mid' : 'exceeds k, low=mid+1'}.`,
      variables: { low, high, capMid: mid, splitsUsed: splits, limitK: targetK, feasible: ok },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: items.map((x) => x.id) } : { comparing: items.map((x) => x.id) },
    });
    if (ok) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 13, python: 17, typescript: 13 },
    eventType: 'complete',
    explanation: `Minimized largest subarray sum is ${low}.`,
    variables: { minLargestSum: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Largest Sum = ${low}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'split-array-largest-sum', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const splitArrayLargestSumAlgorithm: AlgorithmDefinition<SplitInput> = {
  id: 'split-array-largest-sum',
  slug: 'split-array-largest-sum',
  title: 'Split Array Largest Sum',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Book Allocation Problem'],
  shortDescription: 'Split array into k non-empty contiguous subarrays minimizing the largest subarray sum.',
  problemStatement: 'Given a non-negative integer array nums and an integer k, split nums into k non-empty contiguous subarrays such that the largest sum among these subarrays is minimized.',
  inputFormat: 'Non-negative integer array nums and integer k.',
  outputFormat: 'Minimized largest subarray sum.',
  visualExplanation: 'Binary search the maximum allowed subarray sum between max(nums) and sum(nums), greedily packing elements into each subarray.',
  examples: [
    { input: 'nums=[7, 2, 5, 10, 8], k=2', output: '18', explanation: 'Split into [7, 2, 5] (14) and [10, 8] (18).' },
    { input: 'nums=[1, 4, 4], k=1', output: '9', explanation: 'With k=1, the entire array sum is 9.' },
  ],
  constraints: ['1 <= nums.length <= 1000', '1 <= k <= min(50, nums.length)'],
  intuition: ['Mathematically equivalent to Book Allocation with contiguous subarrays.'],
  keyTakeaways: ['Works for non-negative elements because adding elements never decreases subarray sum.'],
  edgeCases: [{ label: 'All zeros', input: 'nums=[0,0,0], k=2', expected: '0' }],
  commonMistakes: ['Using signed 32-bit int when summing large arrays in C++.'],
  interviewFollowUps: ['Why would binary search fail if nums contained negative integers?'],
  defaultInput: { nums: [7, 2, 5, 10, 8], k: 2 },
  rawDefaultInputs: { nums: '7, 2, 5, 10, 8', k: '2' },
  inputFields: [
    { key: 'nums', label: 'Array nums', placeholder: '7, 2, 5, 10, 8', type: 'number-array' },
    { key: 'k', label: 'Subarrays (k)', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'nums must be 1–12 integers.' };
    const parsed = splitSchema.safeParse({ nums: arr, k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid nums or k.' };
  },
  inputSchema: splitSchema,
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Subarray Sum',
      tier: 'optimal',
      description: 'Search [max..sum] and greedily count subarrays needed.',
      intuition: 'Number of required splits shrinks monotonically as sum cap rises.',
      pseudocode: 'binary search cap in [max..sum]; count subarrays <= cap',
      timeComplexity: 'O(n log(sum))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(log S) iterations with O(n) linear greedy pass.',
      codeLanguage: 'typescript',
      displayCode: SPLIT_CODE,
      generateTrace: generateSplitTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<int> a(n); long long lo = 0, hi = 0;\n  for (int i = 0; i < n; i++) { cin >> a[i]; lo = max<long long>(lo, a[i]); hi += a[i]; }\n  while (lo < hi) {\n    long long mid = lo + (hi - lo) / 2, curr = 0; int cnt = 1;\n    for (int x : a) { if (curr + x > mid) { cnt++; curr = x; } else curr += x; }\n    if (cnt <= k) hi = mid; else lo = mid + 1;\n  }\n  cout << lo;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, k = data[0], data[1]\na = data[2:2+n]\nlo, hi = max(a), sum(a)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    cnt, curr = 1, 0\n    for x in a:\n        if curr + x > mid:\n            cnt += 1\n            curr = x\n        else:\n            curr += x\n    if cnt <= k:\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint splitArray(vector<int>& nums, int k) {\n  // TODO\n  return 0;\n}`,
    python: `def split_array(nums: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    typescript: SPLIT_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard Case', inputSummary: '5 2\n7 2 5 10 8', expectedOutput: '18' },
    { id: 'tc-2', label: 'Single Partition', inputSummary: '3 1\n1 4 4', expectedOutput: '9' },
  ],
};
