import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const minRotSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(12),
});

type MinRotInput = z.infer<typeof minRotSchema>;

const MIN_ROT_CODE = `function findMin(nums: number[]): number {
  let low = 0, high = nums.length - 1, ans = Infinity;
  while (low <= high) {
    if (nums[low] <= nums[high]) { ans = Math.min(ans, nums[low]); break; }
    const mid = Math.floor((low + high) / 2);
    if (nums[low] <= nums[mid]) {
      ans = Math.min(ans, nums[low]);
      low = mid + 1;
    } else {
      ans = Math.min(ans, nums[mid]);
      high = mid - 1;
    }
  }
  return ans;
}`;

function generateMinRotTrace({ nums }: MinRotInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = nums.length - 1;
  let ans = Infinity;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Find minimum in rotated sorted array [${nums.join(', ')}].`,
      variables: { low, high },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    if (nums[low]! <= nums[high]!) {
      ans = Math.min(ans, nums[low]!);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 9, python: 5, typescript: 4 },
        eventType: 'compare',
        explanation: `Range [${low}..${high}] is already sorted: min candidate nums[${low}]=${nums[low]}, ans=${ans}.`,
        variables: { low, high, ans },
        visualState: { kind: 'array', items, pointers: [{ name: 'low', index: low, color: 'emerald' }] },
        highlights: { done: [`a-${low}`] },
      });
      break;
    }
    const mid = Math.floor((low + high) / 2);
    const leftSorted = nums[low]! <= nums[mid]!;
    if (leftSorted) {
      ans = Math.min(ans, nums[low]!);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 7,
        lineNumbers: { cpp: 11, python: 8, typescript: 7 },
        eventType: 'compare',
        explanation: `Left half [${low}..${mid}] sorted (min=${nums[low]}). Update ans=${ans}, search right.`,
        variables: { low, mid, high, ans },
        visualState: { kind: 'array', items, pointers: [{ name: 'mid', index: mid, color: 'cyan' }] },
        highlights: { comparing: [`a-${low}`, `a-${mid}`] },
      });
      low = mid + 1;
    } else {
      ans = Math.min(ans, nums[mid]!);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 10,
        lineNumbers: { cpp: 12, python: 10, typescript: 10 },
        eventType: 'compare',
        explanation: `Right half [${mid}..${high}] sorted (min=${nums[mid]}). Update ans=${ans}, search left.`,
        variables: { low, mid, high, ans },
        visualState: { kind: 'array', items, pointers: [{ name: 'mid', index: mid, color: 'cyan' }] },
        highlights: { comparing: [`a-${mid}`, `a-${high}`] },
      });
      high = mid - 1;
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 14, python: 12, typescript: 14 },
    eventType: 'complete',
    explanation: `Minimum element in rotated sorted array = ${ans}.`,
    variables: { minElement: ans },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min = ${ans}` },
    highlights: { solutionPath: items.filter((x) => x.value === ans).map((x) => x.id) },
  });

  return { algorithmId: 'find-min-rotated-array', approachId: 'binary-search', frames, finalResult: String(ans) };
}

export const findMinRotatedAlgorithm: AlgorithmDefinition<MinRotInput> = {
  id: 'find-min-rotated-array',
  slug: 'find-min-rotated-array',
  title: 'Find Minimum in Rotated Sorted Array',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Rotated Arrays & Peaks',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Search in Rotated Sorted Array I'],
  shortDescription: 'Find the minimum element of a rotated sorted array with unique values in O(log n).',
  problemStatement: 'Suppose a sorted array of unique elements is rotated between 1 and n times. Return the minimum element in O(log n) time.',
  inputFormat: 'Rotated sorted integer array nums.',
  outputFormat: 'Minimum element.',
  visualExplanation: 'At least one half [low..mid] or [mid..high] is always sorted; record its leftmost value and discard it to search the unsorted half.',
  examples: [
    { input: 'nums=[4, 5, 6, 7, 0, 1, 2]', output: '0', explanation: 'Minimum is 0 at index 4.' },
    { input: 'nums=[1, 2, 3, 4]', output: '1', explanation: 'Unrotated sorted array has minimum at index 0.' },
  ],
  constraints: ['1 <= n <= 5000'],
  intuition: ['If nums[low] <= nums[high], the remaining segment is completely sorted so nums[low] is its minimum.'],
  keyTakeaways: ['Index of minimum also gives the array’s rotation count.'],
  edgeCases: [{ label: 'Not rotated', input: 'nums=[1, 2, 3, 4]', expected: '1' }],
  commonMistakes: ['Discarding mid before recording nums[mid] when the right half is sorted.'],
  interviewFollowUps: ['How to handle duplicate elements in Find Minimum II?'],
  defaultInput: { nums: [4, 5, 6, 7, 0, 1, 2] },
  rawDefaultInputs: { nums: '4, 5, 6, 7, 0, 1, 2' },
  inputFields: [{ key: 'nums', label: 'Rotated Array', placeholder: '4, 5, 6, 7, 0, 1, 2', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = minRotSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: minRotSchema,
  approaches: [
    {
      id: 'binary-search',
      name: 'Sorted-Half Elimination',
      tier: 'optimal',
      description: 'Take minimum of sorted half and search the rotated half.',
      intuition: 'Pivot (minimum) always lives in the unsorted half unless segment is fully sorted.',
      pseudocode: 'if a[lo]<=a[hi] min=a[lo]; else take min of sorted half and jump to other',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves search range each step.',
      codeLanguage: 'typescript',
      displayCode: MIN_ROT_CODE,
      generateTrace: generateMinRotTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  int lo = 0, hi = n - 1, ans = 1e9;\n  while (lo <= hi) {\n    if (a[lo] <= a[hi]) { ans = min(ans, a[lo]); break; }\n    int m = lo + (hi - lo) / 2;\n    if (a[lo] <= a[m]) { ans = min(ans, a[lo]); lo = m + 1; }\n    else { ans = min(ans, a[m]); hi = m - 1; }\n  }\n  cout << ans;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nlo, hi, ans = 0, n - 1, float('inf')\nwhile lo <= hi:\n    if a[lo] <= a[hi]:\n        ans = min(ans, a[lo]); break\n    m = (lo + hi) // 2\n    if a[lo] <= a[m]:\n        ans = min(ans, a[lo]); lo = m + 1\n    else:\n        ans = min(ans, a[m]); hi = m - 1\nprint(ans)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint findMin(vector<int>& nums) { return 0; }`,
    python: `def find_min(nums: list[int]) -> int:\n    return 0`,
    typescript: MIN_ROT_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Rotated', inputSummary: '7\n4 5 6 7 0 1 2', expectedOutput: '0' },
    { id: 'tc-2', label: 'Unrotated', inputSummary: '4\n1 2 3 4', expectedOutput: '1' },
  ],
};
