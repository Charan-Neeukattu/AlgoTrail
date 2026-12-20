import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const firstLastSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(12),
  target: z.number().int().min(-1000).max(1000),
});

type FirstLastInput = z.infer<typeof firstLastSchema>;

const FIRST_LAST_CODE = `function searchRange(nums: number[], target: number): [number, number] {
  const findBound = (isFirst: boolean) => {
    let low = 0, high = nums.length - 1, ans = -1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (nums[mid] === target) {
        ans = mid;
        if (isFirst) high = mid - 1;
        else low = mid + 1;
      } else if (nums[mid] < target) low = mid + 1;
      else high = mid - 1;
    }
    return ans;
  };
  return [findBound(true), findBound(false)];
}`;

function generateFirstLastTrace({ nums, target }: FirstLastInput): VisualizationTrace {
  const arr = [...nums].sort((a, b) => a - b);
  const items = arr.map((value, index) => ({ id: `a-${index}`, index, value }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 13, python: 13, typescript: 2 },
      eventType: 'init',
      explanation: `Find first and last index of ${target} in [${arr.join(', ')}].`,
      variables: { target },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  const findBound = (isFirst: boolean): number => {
    let low = 0;
    let high = arr.length - 1;
    let ans = -1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (arr[mid] === target) {
        ans = mid;
        frames.push({
          stepIndex: frames.length,
          lineNumber: isFirst ? 8 : 9,
          lineNumbers: isFirst ? { cpp: 8, python: 9, typescript: 8 } : { cpp: 8, python: 10, typescript: 9 },
          eventType: 'compare',
          explanation: `${isFirst ? 'First' : 'Last'} pass: arr[${mid}] == ${target}, record ans=${mid} and move ${isFirst ? 'left' : 'right'}.`,
          variables: { pass: isFirst ? 'first' : 'last', mid, ans },
          visualState: { kind: 'array', items, pointers: [{ name: 'mid', index: mid, color: 'cyan' }] },
          highlights: { done: [`a-${mid}`] },
        });
        if (isFirst) high = mid - 1;
        else low = mid + 1;
      } else if (arr[mid]! < target) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }
    return ans;
  };

  const first = findBound(true);
  const last = first === -1 ? -1 : findBound(false);
  const res = `${first} ${last}`;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 15,
    lineNumbers: { cpp: 16, python: 14, typescript: 15 },
    eventType: 'complete',
    explanation: `First & Last occurrence of ${target}: [${first}, ${last}].`,
    variables: { first, last },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `[${first}, ${last}]` },
    highlights: first >= 0 ? { solutionPath: Array.from({ length: last - first + 1 }, (_, k) => `a-${first + k}`) } : {},
  });

  return { algorithmId: 'first-last-occurrence', approachId: 'two-binary-searches', frames, finalResult: res };
}

export const firstLastOccurrenceAlgorithm: AlgorithmDefinition<FirstLastInput> = {
  id: 'first-last-occurrence',
  slug: 'first-last-occurrence',
  title: 'First & Last Occurrence of Target',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: '1D Binary Search & Bounds',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Lower Bound (First >= Target)', 'Upper Bound (First > Target)'],
  shortDescription: 'Find the starting and ending index of a target in a sorted array in O(log n).',
  problemStatement: 'Given a sorted array of integers nums (possibly containing duplicates) and a target value, find the starting and ending index of target. Return [-1, -1] if not found.',
  inputFormat: 'Sorted integer array nums and integer target.',
  outputFormat: 'Two space-separated indices: first and last.',
  visualExplanation: 'Run two binary searches: when nums[mid] == target, keep moving left (high = mid - 1) for first occurrence, or right (low = mid + 1) for last occurrence.',
  examples: [
    { input: 'nums=[5, 7, 7, 8, 8, 10], target=8', output: '3 4', explanation: '8 appears from index 3 to 4.' },
    { input: 'nums=[1, 2, 3], target=9', output: '-1 -1', explanation: '9 does not appear in the array.' },
  ],
  constraints: ['0 <= n <= 10^5'],
  intuition: ['Early return if first occurrence is -1 skips the second binary search.'],
  keyTakeaways: ['Count of occurrences = last - first + 1.'],
  edgeCases: [{ label: 'Target absent', input: 'nums=[1, 2, 3], target=9', expected: '-1 -1' }],
  commonMistakes: ['Linearly scanning outward from mid, which degrades to O(n) on all-equal arrays.'],
  interviewFollowUps: ['How to find total occurrences of target in O(log n)?'],
  defaultInput: { nums: [5, 7, 7, 8, 8, 10], target: 8 },
  rawDefaultInputs: { nums: '5, 7, 7, 8, 8, 10', target: '8' },
  inputFields: [
    { key: 'nums', label: 'Sorted Array', placeholder: '5, 7, 7, 8, 8, 10', type: 'number-array' },
    { key: 'target', label: 'Target', placeholder: '8', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = firstLastSchema.safeParse({ nums: arr, target: Number(raw.target) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: firstLastSchema,
  approaches: [
    {
      id: 'two-binary-searches',
      name: 'Two Binary Searches',
      tier: 'optimal',
      description: 'Find leftmost and rightmost match independently in O(log n).',
      intuition: 'Do not stop at first hit; continue shrinking toward boundary.',
      pseudocode: 'first = binarySearchLeft(target); last = binarySearchRight(target)',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most 2 * log2(n) iterations.',
      codeLanguage: 'typescript',
      displayCode: FIRST_LAST_CODE,
      generateTrace: generateFirstLastTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint bound(const vector<int>& a, int t, bool first) {\n  int lo = 0, hi = (int)a.size() - 1, ans = -1;\n  while (lo <= hi) {\n    int m = lo + (hi - lo) / 2;\n    if (a[m] == t) { ans = m; if (first) hi = m - 1; else lo = m + 1; }\n    else if (a[m] < t) lo = m + 1;\n    else hi = m - 1;\n  }\n  return ans;\n}\nint main() {\n  int n, t; if (!(cin >> n >> t)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  int f = bound(a, t, true);\n  cout << f << " " << (f == -1 ? -1 : bound(a, t, false));\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, t = data[0], data[1]; a = data[2:2+n]\ndef bound(first):\n    lo, hi, ans = 0, n - 1, -1\n    while lo <= hi:\n        m = (lo + hi) // 2\n        if a[m] == t:\n            ans = m\n            if first: hi = m - 1\n            else: lo = m + 1\n        elif a[m] < t: lo = m + 1\n        else: hi = m - 1\n    return ans\nf = bound(True)\nprint(f"{f} {-1 if f == -1 else bound(False)}")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvector<int> searchRange(vector<int>& nums, int target) { return {-1, -1}; }`,
    python: `def search_range(nums: list[int], target: int) -> list[int]:\n    return [-1, -1]`,
    typescript: FIRST_LAST_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Found Range', inputSummary: '6 8\n5 7 7 8 8 10', expectedOutput: '3 4' },
    { id: 'tc-2', label: 'Not Found', inputSummary: '3 9\n1 2 3', expectedOutput: '-1 -1' },
  ],
};
