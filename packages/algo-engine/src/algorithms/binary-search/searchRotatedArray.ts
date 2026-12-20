import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const rotatedSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(14),
  target: z.number().int().min(-999).max(999),
});

type RotatedInput = z.infer<typeof rotatedSchema>;

const ROTATED_CODE = `function searchRotated(nums: number[], target: number): number {
  let low = 0, high = nums.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] === target) return mid;
    if (nums[low] <= nums[mid]) {
      if (nums[low] <= target && target < nums[mid]) high = mid - 1;
      else low = mid + 1;
    } else {
      if (nums[mid] < target && target <= nums[high]) low = mid + 1;
      else high = mid - 1;
    }
  }
  return -1;
}`;

function generateRotatedTrace({ nums, target }: RotatedInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = nums.length - 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Search rotated array [${nums.join(', ')}] for target ${target}.`,
      variables: { low, high, target },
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
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = nums[mid]!;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 4, typescript: 4 },
      explanation: `Check mid=${mid} (nums[${mid}]=${midVal}).`,
      variables: { low, high, mid, 'nums[mid]': midVal, target },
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
        lineNumber: 5,
        lineNumbers: { cpp: 5, python: 6, typescript: 5 },
        explanation: `Found target ${target} at index ${mid}!`,
        variables: { result: mid },
        visualState: {
          kind: 'array',
          items,
          pointers: [{ name: 'found', index: mid, color: 'emerald' }],
          resultSummary: `Found at index ${mid}`,
        },
        highlights: { solutionPath: [`a-${mid}`] },
      });
      return { algorithmId: 'search-rotated-array', approachId: 'modified-bs', frames, finalResult: String(mid) };
    }

    if (nums[low]! <= midVal) {
      if (nums[low]! <= target && target < midVal) {
        high = mid - 1;
      } else {
        low = mid + 1;
      }
    } else {
      if (midVal < target && target <= nums[high]!) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 14, python: 17, typescript: 14 },
    explanation: `Target ${target} not found (-1).`,
    variables: { result: -1 },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'Not Found (-1)' },
    highlights: {},
  });

  return { algorithmId: 'search-rotated-array', approachId: 'modified-bs', frames, finalResult: '-1' };
}

export const searchRotatedAlgorithm: AlgorithmDefinition<RotatedInput> = {
  id: 'search-rotated-array',
  slug: 'search-rotated-sorted-array',
  title: 'Search in Rotated Sorted Array',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Modified Binary Search',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Find a target in a sorted array that has been rotated at an unknown pivot.',
  problemStatement: 'Given a distinct-element sorted array rotated at some pivot and an integer target, return its index in O(log n) time or -1 if absent.',
  inputFormat: 'Rotated sorted integer array nums and integer target.',
  outputFormat: '0-based index of target or -1.',
  visualExplanation: 'At least one half ([low..mid] or [mid..high]) is guaranteed to be strictly sorted; check if target falls within the sorted half.',
  examples: [
    { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4', explanation: '0 is at index 4.' },
    { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 3', output: '-1', explanation: '3 is not in the array.' },
  ],
  constraints: ['1 <= nums.length <= 14', 'Distinct elements'],
  intuition: ['Even after rotation, splitting at mid leaves at least one sorted half where range membership is O(1) to test.'],
  keyTakeaways: ['Single-pass O(log n) search without finding the pivot first.'],
  edgeCases: [{ label: 'Unrotated array', input: 'nums=[1,2,3,4], target=3', expected: '2' }],
  commonMistakes: ['Using `<` instead of `<=` in `nums[low] <= nums[mid]` (breaks when low == mid).'],
  interviewFollowUps: ['What changes if the array can contain duplicate values?'],
  defaultInput: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 },
  rawDefaultInputs: { nums: '4, 5, 6, 7, 0, 1, 2', target: '0' },
  inputFields: [
    { key: 'nums', label: 'Rotated Array (comma-separated)', placeholder: '4, 5, 6, 7, 0, 1, 2', type: 'number-array' },
    { key: 'target', label: 'Target', placeholder: '0', type: 'number' },
  ],
  inputSchema: rotatedSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 14);
    const target = Number(raw.target?.trim());
    if (!nums) return { success: false, error: 'Array must contain 1–14 comma-separated integers.' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be a valid integer.' };
    const parsed = rotatedSchema.safeParse({ nums, target });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'modified-bs',
      name: 'Single-Pass Sorted-Half Check (Optimal)',
      tier: 'optimal',
      description: 'Identifies which half is sorted at mid and narrows search bounds accordingly.',
      intuition: 'Check nums[low] <= nums[mid] to determine the sorted half.',
      pseudocode: `while low <= high:\n  mid = (low + high) / 2\n  if nums[mid] == target: return mid\n  if nums[low] <= nums[mid]:\n    if nums[low] <= target < nums[mid]: high = mid - 1\n    else: low = mid + 1\n  else:\n    if nums[mid] < target <= nums[high]: low = mid + 1\n    else: high = mid - 1`,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves search space every iteration.',
      codeLanguage: 'typescript',
      displayCode: ROTATED_CODE,
      generateTrace: generateRotatedTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int searchRotated(const vector<int>& nums, int target) {
    int low = 0, high = static_cast<int>(nums.size()) - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[low] <= nums[mid]) {
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
    python: `def search_rotated(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1`,
  },
  starterCode: {
    cpp: `int searchRotated(vector<int>& nums, int target) {\n    return -1;\n}`,
    python: `def search_rotated(nums: list[int], target: int) -> int:\n    return -1`,
    typescript: `function searchRotated(nums: number[], target: number): number {\n  return -1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Pivot Present', inputSummary: 'nums=[4,5,6,7,0,1,2], target=0', expectedOutput: '4' },
    { id: 'tc-2', label: 'Missing', inputSummary: 'nums=[4,5,6,7,0,1,2], target=3', expectedOutput: '-1' },
  ],
};
