import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const peakSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(14),
});

type PeakInput = z.infer<typeof peakSchema>;

const PEAK_CODE = `function findPeakElement(nums: number[]): number {
  let low = 0, high = nums.length - 1;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] > nums[mid + 1]) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}`;

function generatePeakTrace({ nums }: PeakInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = nums.length - 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Search for any peak in [${nums.join(', ')}].`,
      variables: { low, high },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'cyan' },
          { name: 'high', index: high, color: 'violet' },
        ],
      },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const descending = nums[mid]! > nums[mid + 1]!;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 5, typescript: 5 },
      explanation: `Compare nums[${mid}] (${nums[mid]}) vs nums[${mid + 1}] (${nums[mid + 1]}): ${descending ? 'descending slope → peak on left (high=mid)' : 'ascending slope → peak on right (low=mid+1)'}.`,
      variables: { low, high, mid, 'nums[mid]': nums[mid]!, 'nums[mid+1]': nums[mid + 1]! },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'cyan' },
          { name: 'mid', index: mid, color: 'blue' },
          { name: 'high', index: high, color: 'violet' },
        ],
      },
      highlights: { comparing: [`a-${mid}`, `a-${mid + 1}`] },
    });
    if (descending) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 8, python: 9, typescript: 11 },
    explanation: `Peak found at index ${low} (value ${nums[low]}).`,
    variables: { peakIndex: low, peakValue: nums[low]! },
    visualState: {
      kind: 'array',
      items,
      pointers: [{ name: 'peak', index: low, color: 'emerald' }],
      resultSummary: `Peak at index ${low} (${nums[low]})`,
    },
    highlights: { solutionPath: [`a-${low}`] },
  });

  return { algorithmId: 'peak-element', approachId: 'slope-bs', frames, finalResult: String(low) };
}

export const peakElementAlgorithm: AlgorithmDefinition<PeakInput> = {
  id: 'peak-element',
  slug: 'find-peak-element',
  title: 'Find Peak Element',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Unsorted Binary Search',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Locate any local maximum where nums[i] > neighbors in O(log n) time.',
  problemStatement: 'A peak element is strictly greater than its neighbors (assuming -∞ outside array bounds). Given an array where adjacent elements differ, return the index of any peak in O(log n) time.',
  inputFormat: 'Integer array nums.',
  outputFormat: 'Index of a peak element.',
  visualExplanation: 'Even without global sorting, comparing nums[mid] and nums[mid+1] tells us which direction climbs toward a guaranteed peak.',
  examples: [
    { input: 'nums = [1, 2, 1, 3, 5, 6, 4]', output: '5', explanation: 'nums[5] = 6 is greater than both 5 and 4 (index 1 is also a valid peak).' },
    { input: 'nums = [1, 2, 3, 4]', output: '3', explanation: 'Strictly increasing array peaks at the last index 3.' },
  ],
  constraints: ['1 <= nums.length <= 14'],
  intuition: ['Moving uphill from mid guarantees hitting a peak before or at the boundary.'],
  keyTakeaways: ['Binary search works whenever a local predicate halves the search space, even on unsorted arrays.'],
  edgeCases: [{ label: 'Strictly increasing', input: '[1, 2, 3, 4]', expected: '3' }],
  commonMistakes: ['Accessing nums[mid + 1] when low == high (using `while (low < high)` prevents out-of-bounds).'],
  interviewFollowUps: ['How do you find a peak in a 2D matrix in O(n log m)?'],
  defaultInput: { nums: [1, 2, 1, 3, 5, 6, 4] },
  rawDefaultInputs: { nums: '1, 2, 1, 3, 5, 6, 4' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '1, 2, 1, 3, 5, 6, 4', type: 'number-array' }],
  inputSchema: peakSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 14);
    if (!nums) return { success: false, error: 'Array must contain 1–14 integers.' };
    return { success: true, data: { nums } };
  },
  approaches: [
    {
      id: 'slope-bs',
      name: 'Slope Binary Search (Optimal)',
      tier: 'optimal',
      description: 'Follows the ascending slope between mid and mid + 1.',
      intuition: 'If nums[mid] < nums[mid+1], a peak must exist on the right.',
      pseudocode: `low = 0, high = n - 1\nwhile low < high:\n  mid = (low + high) / 2\n  if nums[mid] > nums[mid+1]: high = mid\n  else: low = mid + 1\nreturn low`,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves search range each step.',
      codeLanguage: 'typescript',
      displayCode: PEAK_CODE,
      generateTrace: generatePeakTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int findPeakElement(const vector<int>& nums) {
    int low = 0, high = static_cast<int>(nums.size()) - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] > nums[mid + 1]) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    python: `def find_peak_element(nums: list[int]) -> int:
    low, high = 0, len(nums) - 1
    while low < high:
        mid = low + (high - low) // 2
        if nums[mid] > nums[mid + 1]:
            high = mid
        else:
            low = mid + 1
    return low`,
  },
  starterCode: {
    cpp: `int findPeakElement(vector<int>& nums) {\n    return 0;\n}`,
    python: `def find_peak_element(nums: list[int]) -> int:\n    return 0`,
    typescript: `function findPeakElement(nums: number[]): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Multiple Peaks', inputSummary: '[1,2,1,3,5,6,4]', expectedOutput: '5' },
    { id: 'tc-2', label: 'Increasing', inputSummary: '[1,2,3,4]', expectedOutput: '3' },
  ],
};
