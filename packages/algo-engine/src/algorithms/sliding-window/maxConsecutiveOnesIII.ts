import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const onesSchema = z.object({
  nums: z.array(z.number().int().min(0).max(1)).min(1).max(14),
  k: z.number().int().min(0).max(14),
});

type OnesInput = z.infer<typeof onesSchema>;

const ONES_CODE = `function longestOnes(nums: number[], k: number): number {
  let l = 0, zeros = 0, best = 0;
  for (let r = 0; r < nums.length; r++) {
    if (nums[r] === 0) zeros++;
    while (zeros > k) {
      if (nums[l] === 0) zeros--;
      l++;
    }
    best = Math.max(best, r - l + 1);
  }
  return best;
}`;

function generateOnesTrace({ nums, k }: OnesInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let l = 0;
  let zeros = 0;
  let best = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Find longest subarray with at most k=${k} zeros.`,
      variables: { l, zeros, k, best },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let r = 0; r < nums.length; r++) {
    if (nums[r] === 0) zeros++;
    while (zeros > k) {
      if (nums[l] === 0) zeros--;
      l++;
    }
    best = Math.max(best, r - l + 1);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 11, python: 9, typescript: 9 },
      eventType: 'pointer-move',
      explanation: `r=${r}: window [${l}..${r}] has ${zeros} zero(s) <= ${k}, len=${r - l + 1}, best=${best}.`,
      variables: { l, r, zeros, windowLen: r - l + 1, best },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: l, color: 'blue' },
          { name: 'R', index: r, color: 'cyan' },
        ],
        range: { start: l, end: r, label: 'Valid Window' },
      },
      highlights: { done: Array.from({ length: r - l + 1 }, (_, i) => `a-${l + i}`) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 13, python: 10, typescript: 11 },
    eventType: 'complete',
    explanation: `Longest contiguous 1s with at most ${k} flips = ${best}.`,
    variables: { longest: best },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Max Len = ${best}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'max-consecutive-ones-iii', approachId: 'variable-window', frames, finalResult: String(best) };
}

export const maxConsecutiveOnesIIIAlgorithm: AlgorithmDefinition<OnesInput> = {
  id: 'max-consecutive-ones-iii',
  slug: 'max-consecutive-ones-iii',
  title: 'Max Consecutive Ones III (Flip K Zeros)',
  topic: 'sliding-window',
  topicLabel: 'Sliding Window',
  subtopic: 'Fixed & Basic Variable Windows',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Maximum Sum Subarray of Size K'],
  shortDescription: 'Find longest subarray containing at most k zeros (flipped to 1s) in O(n).',
  problemStatement: 'Given a binary array nums and an integer k, return the maximum number of consecutive 1s in the array if you can flip at most k 0s.',
  inputFormat: 'Binary array nums and integer k.',
  outputFormat: 'Maximum window length.',
  visualExplanation: 'Expand right pointer; whenever zero count inside [l..r] exceeds k, advance left pointer until zero count <= k.',
  examples: [
    { input: 'nums=[1,1,1,0,0,0,1,1,1,1,0], k=2', output: '6', explanation: 'Flipping two zeros gives 6 consecutive 1s.' },
    { input: 'nums=[1,0,1,1,0], k=0', output: '2', explanation: 'With k=0 flips allowed, longest 1s run is [1, 1] of length 2.' },
  ],
  constraints: ['1 <= n <= 10^5', '0 <= k <= n'],
  intuition: ['Each element enters and leaves the window at most once -> O(n) total time.'],
  keyTakeaways: ['Can even avoid the inner while loop by never shrinking window size below best.'],
  edgeCases: [{ label: 'k == 0', input: 'nums=[1,0,1,1,0], k=0', expected: '2' }],
  commonMistakes: ['Resetting the window completely on zero overflow instead of sliding left by 1.'],
  interviewFollowUps: ['What if the input is an infinite stream?'],
  defaultInput: { nums: [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k: 2 },
  rawDefaultInputs: { nums: '1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0', k: '2' },
  inputFields: [
    { key: 'nums', label: 'Binary Array (0/1)', placeholder: '1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0', type: 'number-array' },
    { key: 'k', label: 'Max Flips k', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 14);
    if (!arr) return { success: false, error: 'Provide 1–14 binary values (0 or 1).' };
    const parsed = onesSchema.safeParse({ nums: arr, k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Only 0/1 allowed and k in [0,14].' };
  },
  inputSchema: onesSchema,
  approaches: [
    {
      id: 'variable-window',
      name: 'Variable Sliding Window',
      tier: 'optimal',
      description: 'Maintain zero count <= k in O(n) time, O(1) space.',
      intuition: 'Shrink left only when zero count exceeds k.',
      pseudocode: 'for r=0..n-1: if a[r]==0 z++; while z>k: if a[l++]==0 z--; best=max(best,r-l+1)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most 2n pointer increments.',
      codeLanguage: 'typescript',
      displayCode: ONES_CODE,
      generateTrace: generateOnesTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  int l = 0, z = 0, best = 0;\n  for (int r = 0; r < n; r++) {\n    if (a[r] == 0) z++;\n    while (z > k) { if (a[l] == 0) z--; l++; }\n    best = max(best, r - l + 1);\n  }\n  cout << best;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, k = data[0], data[1]; a = data[2:2+n]\nl = z = best = 0\nfor r in range(n):\n    if a[r] == 0: z += 1\n    while z > k:\n        if a[l] == 0: z -= 1\n        l += 1\n    best = max(best, r - l + 1)\nprint(best)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint longestOnes(vector<int>& nums, int k) { return 0; }`,
    python: `def longest_ones(nums: list[int], k: int) -> int:\n    return 0`,
    typescript: ONES_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Flip 2 Zeros', inputSummary: '11 2\n1 1 1 0 0 0 1 1 1 1 0', expectedOutput: '6' },
    { id: 'tc-2', label: 'Zero Flips', inputSummary: '5 0\n1 0 1 1 0', expectedOutput: '2' },
  ],
};
