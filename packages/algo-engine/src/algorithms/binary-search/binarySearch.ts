import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const bsSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(14),
  target: z.number().int().min(-999).max(999),
});

type BsInput = z.infer<typeof bsSchema>;

const BS_CODE = `function binarySearch(nums: number[], target: number): number {
  let low = 0, high = nums.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }

  return -1;
}`;

function generateBsTrace({ nums, target }: BsInput): VisualizationTrace {
  const sorted = [...nums].sort((a, b) => a - b);
  const items = sorted.map((value, index) => ({ id: `a-${index}`, index, value }));
  const frames: StepFrame[] = [];
  let low = 0;
  let high = sorted.length - 1;

  frames.push({
    stepIndex: 0,
    lineNumber: 2,
    lineNumbers: { cpp: 2, python: 2, typescript: 2 },
    explanation: `Initialize search bounds: low = 0, high = ${high}. Target = ${target}.`,
    variables: { low, high, mid: null, target },
    visualState: {
      kind: 'array',
      items,
      pointers: [
        { name: 'low', index: low, color: 'cyan' },
        { name: 'high', index: high, color: 'violet' },
      ],
      range: { start: low, end: high, label: 'Search Space' },
    },
    highlights: {},
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = sorted[mid]!;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 4, python: 4, typescript: 5 },
      explanation: `Compute mid = ${mid} (nums[${mid}] = ${midVal}). Compare with target ${target}.`,
      variables: { low, high, mid, 'nums[mid]': midVal, target },
      calculation: `(${low} + ${high}) / 2 = ${mid}`,
      condition: { expression: `nums[${mid}] == ${target}`, result: midVal === target },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'cyan' },
          { name: 'mid', index: mid, color: 'blue' },
          { name: 'high', index: high, color: 'violet' },
        ],
        range: { start: low, end: high, label: 'Search Space' },
      },
      highlights: { active: [`a-${mid}`] },
    });

    if (midVal === target) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 5, python: 6, typescript: 6 },
        explanation: `Found target ${target} at index ${mid}!`,
        variables: { low, high, mid, result: mid },
        visualState: {
          kind: 'array',
          items,
          pointers: [{ name: 'found', index: mid, color: 'emerald' }],
          resultSummary: `Found at index ${mid}`,
        },
        highlights: { solutionPath: [`a-${mid}`] },
      });
      return { algorithmId: 'binary-search', approachId: 'iterative', frames, finalResult: String(mid) };
    }

    if (midVal < target) {
      low = mid + 1;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 7,
        lineNumbers: { cpp: 6, python: 8, typescript: 7 },
        explanation: `${midVal} < ${target}: discard left half, move low to ${low}.`,
        variables: { low, high, mid, target },
        condition: { expression: `${midVal} < ${target}`, result: true },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            ...(low <= high ? [{ name: 'low', index: low, color: 'cyan' as const }] : []),
            ...(low <= high ? [{ name: 'high', index: high, color: 'violet' as const }] : []),
          ],
          ...(low <= high ? { range: { start: low, end: high, label: 'Search Space' } } : {}),
        },
        highlights: { comparing: [`a-${mid}`] },
      });
    } else {
      high = mid - 1;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 8,
        lineNumbers: { cpp: 7, python: 10, typescript: 8 },
        explanation: `${midVal} > ${target}: discard right half, move high to ${high}.`,
        variables: { low, high, mid, target },
        condition: { expression: `${midVal} < ${target}`, result: false },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            ...(low <= high ? [{ name: 'low', index: low, color: 'cyan' as const }] : []),
            ...(low <= high ? [{ name: 'high', index: high, color: 'violet' as const }] : []),
          ],
          ...(low <= high ? { range: { start: low, end: high, label: 'Search Space' } } : {}),
        },
        highlights: { comparing: [`a-${mid}`] },
      });
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 9, python: 11, typescript: 11 },
    explanation: `Search space exhausted (low > high). Target ${target} not found (-1).`,
    variables: { low, high, result: -1 },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'Not Found (-1)' },
    highlights: {},
  });

  return { algorithmId: 'binary-search', approachId: 'iterative', frames, finalResult: '-1' };
}

export const binarySearchAlgorithm: AlgorithmDefinition<BsInput> = {
  id: 'binary-search',
  slug: 'binary-search',
  title: 'Binary Search',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Classic Search',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Sorted Arrays'],
  shortDescription: 'Locate a target value in a sorted array by halving the search interval each step.',
  problemStatement:
    'Given a sorted array of integers nums and an integer target, return the index of target if it exists in nums, or -1 otherwise. Your solution must run in O(log n) time.',
  inputFormat: 'Sorted integer array nums and integer target.',
  outputFormat: '0-based index of target or -1.',
  visualExplanation: 'Pointers low, mid, and high bracket the active search interval, which shrinks by half on every comparison.',
  examples: [
    { input: 'nums = [2, 5, 8, 12, 16, 23, 38, 56], target = 23', output: '5', explanation: 'nums[5] === 23.' },
    { input: 'nums = [1, 3, 5, 7, 9], target = 6', output: '-1', explanation: 'Search space narrows until low > high, returning -1.' },
  ],
  constraints: ['1 <= nums.length <= 14 (visualization limit)', 'Input array is automatically sorted'],
  intuition: [
    'Comparing the middle element against the target eliminates half of the remaining elements at every step.',
  ],
  keyTakeaways: ['Halving the search space yields logarithmic O(log n) steps.'],
  edgeCases: [
    { label: 'Single element found', input: 'nums=[7], target=7', expected: '0' },
    { label: 'Missing target', input: 'nums=[1,3,5], target=4', expected: '-1' },
  ],
  commonMistakes: ['Writing `(low + high) / 2` in C++/Java without overflow guard `low + (high - low) / 2`.'],
  interviewFollowUps: ['What happens if the array has duplicates and you need the first occurrence?'],
  defaultInput: { nums: [2, 5, 8, 12, 16, 23, 38, 56], target: 23 },
  rawDefaultInputs: { nums: '2, 5, 8, 12, 16, 23, 38, 56', target: '23' },
  inputFields: [
    { key: 'nums', label: 'Sorted Array (comma-separated)', placeholder: '2, 5, 8, 12, 16, 23, 38, 56', type: 'number-array' },
    { key: 'target', label: 'Target Value', placeholder: '23', type: 'number' },
  ],
  inputSchema: bsSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 14);
    const target = Number(raw.target?.trim());
    if (!nums) return { success: false, error: 'Array must contain 1–14 comma-separated integers.' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be a valid integer.' };
    const parsed = bsSchema.safeParse({ nums, target });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'iterative',
      name: 'Iterative Binary Search (Optimal)',
      tier: 'optimal',
      description: 'Maintains low and high bounds without recursion stack overhead.',
      intuition: 'Discard the half that cannot contain target.',
      pseudocode: `low = 0, high = n - 1\nwhile low <= high:\n  mid = low + (high - low) / 2\n  if nums[mid] == target: return mid\n  elif nums[mid] < target: low = mid + 1\n  else: high = mid - 1\nreturn -1`,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Search interval halves on each iteration.',
      codeLanguage: 'typescript',
      displayCode: BS_CODE,
      generateTrace: generateBsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int binarySearch(const vector<int>& nums, int target) {
    int low = 0, high = static_cast<int>(nums.size()) - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    python: `def binary_search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
  },
  starterCode: {
    cpp: `int binarySearch(vector<int>& nums, int target) {\n    return -1;\n}`,
    python: `def binary_search(nums: list[int], target: int) -> int:\n    return -1`,
    typescript: `function binarySearch(nums: number[], target: number): number {\n  return -1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Found', inputSummary: 'nums=[2,5,8,12,16,23,38,56], target=23', expectedOutput: '5' },
    { id: 'tc-2', label: 'Missing', inputSummary: 'nums=[1,3,5], target=4', expectedOutput: '-1' },
  ],
};
