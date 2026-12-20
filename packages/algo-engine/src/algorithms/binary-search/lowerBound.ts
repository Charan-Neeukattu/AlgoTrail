import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const lbSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(14),
  target: z.number().int().min(-999).max(999),
});

type LbInput = z.infer<typeof lbSchema>;

const LB_CODE = `function lowerBound(nums: number[], target: number): number {
  let low = 0, high = nums.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] >= target) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}`;

function generateLbTrace({ nums, target }: LbInput): VisualizationTrace {
  const sorted = [...nums].sort((a, b) => a - b);
  const items = sorted.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = sorted.length;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Find first index with nums[i] >= ${target}. Bounds: low=0, high=${high}.`,
      variables: { low, high, target },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'low', index: low, color: 'cyan' }],
        range: { start: 0, end: sorted.length - 1, label: 'Search Space' },
      },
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
      explanation: `mid=${mid} (nums[${mid}]=${val}). ${val >= target ? `${val} >= ${target}: keep mid, set high = ${mid}` : `${val} < ${target}: discard left, set low = ${mid + 1}`}.`,
      variables: { low, high, mid, 'nums[mid]': val, target },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'cyan' },
          { name: 'mid', index: mid, color: 'blue' },
          ...(high < sorted.length ? [{ name: 'high', index: high, color: 'violet' as const }] : []),
        ],
      },
      highlights: { active: [`a-${mid}`] },
    });
    if (val >= target) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 8, python: 9, typescript: 11 },
    explanation: `Lower bound index is ${low}${low === sorted.length ? ' (past end)' : ` (value ${sorted[low]})`}.`,
    variables: { result: low },
    visualState: {
      kind: 'array',
      items,
      pointers: low < sorted.length ? [{ name: 'ans', index: low, color: 'emerald' }] : [],
      resultSummary: `Lower Bound = ${low}`,
    },
    highlights: low < sorted.length ? { solutionPath: [`a-${low}`] } : {},
  });

  return { algorithmId: 'lower-bound', approachId: 'half-open', frames, finalResult: String(low) };
}

export const lowerBoundAlgorithm: AlgorithmDefinition<LbInput> = {
  id: 'lower-bound',
  slug: 'lower-bound',
  title: 'Lower Bound (First >= Target)',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Boundary Search',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Find the smallest index i in a sorted array where nums[i] >= target.',
  problemStatement: 'Given a sorted integer array nums (possibly with duplicates) and target, return the smallest index i such that nums[i] >= target, or nums.length if all elements are smaller than target.',
  inputFormat: 'Sorted integer array nums and integer target.',
  outputFormat: 'Insertion / lower-bound index in [0, n].',
  visualExplanation: 'Using half-open interval [low, high), whenever nums[mid] >= target we shrink high = mid to preserve mid as a candidate.',
  examples: [
    { input: 'nums = [1, 2, 4, 4, 4, 7, 9], target = 4', output: '2', explanation: 'Index 2 is the first occurrence of 4.' },
    { input: 'nums = [1, 2, 3], target = 10', output: '3', explanation: 'All elements are < 10, so lower bound is n = 3.' },
  ],
  constraints: ['1 <= nums.length <= 14'],
  intuition: ['Half-open [low, high) converges to the exact leftmost valid index when low == high.'],
  keyTakeaways: ['Foundation for upper bound, first/last occurrence, and binary search on answer.'],
  edgeCases: [{ label: 'Target larger than all', input: 'nums=[1,2,3], target=10', expected: '3' }],
  commonMistakes: ['Returning -1 instead of n when target exceeds all elements.'],
  interviewFollowUps: ['How do you modify this for Upper Bound (first > target)?'],
  defaultInput: { nums: [1, 2, 4, 4, 4, 7, 9], target: 4 },
  rawDefaultInputs: { nums: '1, 2, 4, 4, 4, 7, 9', target: '4' },
  inputFields: [
    { key: 'nums', label: 'Sorted Array (comma-separated)', placeholder: '1, 2, 4, 4, 4, 7, 9', type: 'number-array' },
    { key: 'target', label: 'Target', placeholder: '4', type: 'number' },
  ],
  inputSchema: lbSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 14);
    const target = Number(raw.target?.trim());
    if (!nums) return { success: false, error: 'Array must contain 1–14 comma-separated integers.' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be a valid integer.' };
    const parsed = lbSchema.safeParse({ nums, target });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'half-open',
      name: 'Half-Open [low, high) Search (Optimal)',
      tier: 'optimal',
      description: 'Maintains invariant that the answer lies in [low, high].',
      intuition: 'If nums[mid] >= target, mid could be the answer so keep high = mid.',
      pseudocode: `low = 0, high = n\nwhile low < high:\n  mid = (low + high) / 2\n  if nums[mid] >= target: high = mid\n  else: low = mid + 1\nreturn low`,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves the [low, high) interval each step.',
      codeLanguage: 'typescript',
      displayCode: LB_CODE,
      generateTrace: generateLbTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int lowerBound(const vector<int>& nums, int target) {
    int low = 0, high = static_cast<int>(nums.size());
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] >= target) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    python: `def lower_bound(nums: list[int], target: int) -> int:
    low, high = 0, len(nums)
    while low < high:
        mid = low + (high - low) // 2
        if nums[mid] >= target:
            high = mid
        else:
            low = mid + 1
    return low`,
  },
  starterCode: {
    cpp: `int lowerBound(vector<int>& nums, int target) {\n    return 0;\n}`,
    python: `def lower_bound(nums: list[int], target: int) -> int:\n    return 0`,
    typescript: `function lowerBound(nums: number[], target: number): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Duplicates', inputSummary: 'nums=[1,2,4,4,4,7,9], target=4', expectedOutput: '2' },
    { id: 'tc-2', label: 'Past End', inputSummary: 'nums=[1,2,3], target=10', expectedOutput: '3' },
  ],
};
