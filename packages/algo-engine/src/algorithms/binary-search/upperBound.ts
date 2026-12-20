import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const ubSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(14),
  target: z.number().int().min(-999).max(999),
});

type UbInput = z.infer<typeof ubSchema>;

const UB_CODE = `function upperBound(nums: number[], target: number): number {
  let low = 0, high = nums.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] > target) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateUbTrace({ nums, target }: UbInput): VisualizationTrace {
  const sorted = [...nums].sort((a, b) => a - b);
  const items = sorted.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = sorted.length;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Find first index with nums[i] > ${target}. Bounds: [0, ${high}).`,
      variables: { low, high, target },
      visualState: { kind: 'array', items, pointers: [{ name: 'low', index: 0, color: 'cyan' }] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const val = sorted[mid]!;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 4, typescript: 4 },
      explanation: `mid=${mid} (${val}): ${val > target ? `${val} > ${target} → high = ${mid}` : `${val} <= ${target} → low = ${mid + 1}`}.`,
      variables: { low, high, mid, 'nums[mid]': val, target },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'cyan' },
          { name: 'mid', index: mid, color: 'blue' },
        ],
      },
      highlights: { active: [`a-${mid}`] },
    });
    if (val > target) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 8, python: 9, typescript: 8 },
    explanation: `Upper bound index is ${low}.`,
    variables: { result: low },
    visualState: {
      kind: 'array',
      items,
      pointers: low < sorted.length ? [{ name: 'ans', index: low, color: 'emerald' }] : [],
      resultSummary: `Upper Bound = ${low}`,
    },
    highlights: low < sorted.length ? { solutionPath: [`a-${low}`] } : {},
  });

  return { algorithmId: 'upper-bound', approachId: 'half-open', frames, finalResult: String(low) };
}

export const upperBoundAlgorithm: AlgorithmDefinition<UbInput> = {
  id: 'upper-bound',
  slug: 'upper-bound',
  title: 'Upper Bound (First > Target)',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Boundary Search',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search', 'Lower Bound'],
  shortDescription: 'Find the smallest index i in a sorted array where nums[i] > target.',
  problemStatement: 'Given a sorted integer array nums and target, return the smallest index i such that nums[i] > target, or nums.length if no such element exists.',
  inputFormat: 'Sorted integer array nums and integer target.',
  outputFormat: 'Upper-bound index in [0, n].',
  visualExplanation: 'Uses half-open [low, high) and shrinks high = mid only when nums[mid] is strictly greater than target.',
  examples: [
    { input: 'nums = [1, 2, 4, 4, 4, 7, 9], target = 4', output: '5', explanation: 'nums[5] = 7 is the first element strictly > 4.' },
    { input: 'nums = [1, 2, 3], target = 3', output: '3', explanation: 'No element is strictly > 3, so upper bound is n = 3.' },
  ],
  constraints: ['1 <= nums.length <= 14'],
  intuition: ['Only strict inequality nums[mid] > target qualifies mid as a candidate.'],
  keyTakeaways: ['Together with Lower Bound, computes count of target as upperBound - lowerBound.'],
  edgeCases: [{ label: 'Target >= max', input: 'nums=[1,2,3], target=3', expected: '3' }],
  commonMistakes: ['Using >= instead of > (which computes Lower Bound instead of Upper Bound).'],
  interviewFollowUps: ['How do you count occurrences of target in O(log n) time?'],
  defaultInput: { nums: [1, 2, 4, 4, 4, 7, 9], target: 4 },
  rawDefaultInputs: { nums: '1, 2, 4, 4, 4, 7, 9', target: '4' },
  inputFields: [
    { key: 'nums', label: 'Sorted Array', placeholder: '1, 2, 4, 4, 4, 7, 9', type: 'number-array' },
    { key: 'target', label: 'Target', placeholder: '4', type: 'number' },
  ],
  inputSchema: ubSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 14);
    const target = Number(raw.target?.trim());
    if (!nums) return { success: false, error: 'Array must contain 1–14 integers.' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be an integer.' };
    return { success: true, data: { nums, target } };
  },
  approaches: [
    {
      id: 'half-open',
      name: 'Half-Open [low, high) (Optimal)',
      tier: 'optimal',
      description: 'Finds first strictly greater element in O(log n).',
      intuition: 'Shrink right bound when nums[mid] > target.',
      pseudocode: `low = 0, high = n\nwhile low < high:\n  mid = (low + high) / 2\n  if nums[mid] > target: high = mid\n  else: low = mid + 1\nreturn low`,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves interval each step.',
      codeLanguage: 'typescript',
      displayCode: UB_CODE,
      generateTrace: generateUbTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int upperBound(const vector<int>& nums, int target) {
    int low = 0, high = static_cast<int>(nums.size());
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] > target) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    python: `def upper_bound(nums: list[int], target: int) -> int:
    low, high = 0, len(nums)
    while low < high:
        mid = low + (high - low) // 2
        if nums[mid] > target:
            high = mid
        else:
            low = mid + 1
    return low`,
  },
  starterCode: {
    cpp: `int upperBound(vector<int>& nums, int target) {\n    return 0;\n}`,
    python: `def upper_bound(nums: list[int], target: int) -> int:\n    return 0`,
    typescript: `function upperBound(nums: number[], target: number): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Duplicates', inputSummary: 'nums=[1,2,4,4,4,7,9], target=4', expectedOutput: '5' },
    { id: 'tc-2', label: 'Past End', inputSummary: 'nums=[1,2,3], target=3', expectedOutput: '3' },
  ],
};
