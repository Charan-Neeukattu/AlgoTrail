import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const kadaneSchema = z.object({
  nums: z.array(z.number().int().min(-99).max(99)).min(1).max(12),
});

type KadaneInput = z.infer<typeof kadaneSchema>;

const KADANE_CODE = `function maxSubarray(nums: number[]): number {
  let currSum = nums[0];
  let maxSum = nums[0];

  for (let i = 1; i < nums.length; i++) {
    currSum = Math.max(nums[i], currSum + nums[i]);
    maxSum = Math.max(maxSum, currSum);
  }

  return maxSum;
}`;

function generateKadaneTrace({ nums }: KadaneInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let currSum = nums[0]!;
  let maxSum = nums[0]!;
  let currStart = 0;
  let bestStart = 0;
  let bestEnd = 0;

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 2, python: 2, typescript: 3 },
      explanation: `Initialize currSum = ${currSum} and maxSum = ${maxSum} at index 0.`,
      variables: { i: 0, currSum, maxSum },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'i', index: 0, color: 'blue' }],
        range: { start: 0, end: 0, label: 'Best Subarray' },
      },
      highlights: { active: ['a-0'] },
    },
  ];

  for (let i = 1; i < nums.length; i++) {
    const val = nums[i]!;
    if (val > currSum + val) {
      currSum = val;
      currStart = i;
    } else {
      currSum = currSum + val;
    }

    if (currSum > maxSum) {
      maxSum = currSum;
      bestStart = currStart;
      bestEnd = i;
    }

    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 4, python: 4, typescript: 6 },
      explanation: `Index ${i} (val=${val}): currSum = ${currSum}, maxSum = ${maxSum}.`,
      variables: { i, 'nums[i]': val, currSum, maxSum },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'i', index: i, color: 'blue' }],
        range: { start: bestStart, end: bestEnd, label: `Best (${maxSum})` },
      },
      highlights: {
        active: [`a-${i}`],
        solutionPath: Array.from({ length: bestEnd - bestStart + 1 }, (_, k) => `a-${bestStart + k}`),
      },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 7, python: 6, typescript: 10 },
    explanation: `Finished! Maximum subarray sum is ${maxSum} (indices ${bestStart}..${bestEnd}).`,
    variables: { maxSum, bestStart, bestEnd },
    visualState: {
      kind: 'array',
      items,
      pointers: [],
      range: { start: bestStart, end: bestEnd, label: `Max Sum = ${maxSum}` },
      resultSummary: `Max Subarray Sum = ${maxSum}`,
    },
    highlights: {
      solutionPath: Array.from({ length: bestEnd - bestStart + 1 }, (_, k) => `a-${bestStart + k}`),
    },
  });

  return { algorithmId: 'kadane-max-subarray', approachId: 'kadane', frames, finalResult: String(maxSum) };
}

export const kadaneAlgorithm: AlgorithmDefinition<KadaneInput> = {
  id: 'kadane-max-subarray',
  slug: 'maximum-subarray-kadane',
  title: "Maximum Subarray (Kadane's)",
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Subarray Optimization',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays', 'Prefix Sum'],
  shortDescription: 'Find the contiguous subarray with the largest sum in a single linear pass.',
  problemStatement:
    'Given an integer array nums (which may contain negative numbers), find the contiguous non-empty subarray with the maximum possible sum and return that sum.',
  inputFormat: 'Non-empty integer array nums.',
  outputFormat: 'Single integer representing the maximum contiguous subarray sum.',
  visualExplanation: 'The highlighted range tracks the best contiguous segment discovered so far as pointer i scans left-to-right.',
  examples: [
    { input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explanation: 'Subarray [4, -1, 2, 1] has sum 6.' },
    { input: 'nums = [-5, -2, -8]', output: '-2', explanation: 'When all elements are negative, the largest single element (-2) is the maximum subarray.' },
  ],
  constraints: ['1 <= nums.length <= 12 (visualization limit)'],
  intuition: [
    'At each element, either extend the current subarray or start fresh from the current element if the running sum became negative.',
  ],
  keyTakeaways: ['Reduces O(n²) brute-force subarray checks to O(n) time and O(1) space.'],
  edgeCases: [{ label: 'All negative', input: '[-5, -2, -8]', expected: '-2' }],
  commonMistakes: ['Initializing maxSum = 0 instead of nums[0], which fails when all elements are negative.'],
  interviewFollowUps: ['How do you return the actual start and end indices of the maximum subarray?'],
  defaultInput: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
  rawDefaultInputs: { nums: '-2, 1, -3, 4, -1, 2, 1, -5, 4' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '-2, 1, -3, 4, -1, 2, 1, -5, 4', type: 'number-array' }],
  inputSchema: kadaneSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!nums) return { success: false, error: 'Array must contain 1–12 comma-separated integers.' };
    const parsed = kadaneSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'kadane',
      name: "Kadane's Linear Scan (Optimal)",
      tier: 'optimal',
      description: 'Maintains local maximum ending at index i and global maximum.',
      intuition: 'A negative prefix can never help a future subarray, so reset to nums[i].',
      pseudocode: `curr = maxSum = nums[0]\nfor i from 1 to n-1:\n  curr = max(nums[i], curr + nums[i])\n  maxSum = max(maxSum, curr)\nreturn maxSum`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single pass with two scalar variables.',
      codeLanguage: 'typescript',
      displayCode: KADANE_CODE,
      generateTrace: generateKadaneTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int maxSubarray(const vector<int>& nums) {
    int curr = nums[0], best = nums[0];
    for (size_t i = 1; i < nums.size(); ++i) {
        curr = max(nums[i], curr + nums[i]);
        best = max(best, curr);
    }
    return best;
}`,
    python: `def max_subarray(nums: list[int]) -> int:
    curr = best = nums[0]
    for x in nums[1:]:
        curr = max(x, curr + x)
        best = max(best, curr)
    return best`,
  },
  starterCode: {
    cpp: `int maxSubarray(vector<int>& nums) {\n    return 0;\n}`,
    python: `def max_subarray(nums: list[int]) -> int:\n    return 0`,
    typescript: `function maxSubarray(nums: number[]): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Mixed', inputSummary: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6' },
    { id: 'tc-2', label: 'All Negative', inputSummary: '[-5,-2,-8]', expectedOutput: '-2' },
  ],
};
