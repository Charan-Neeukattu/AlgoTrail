import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const singleSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(13),
});

type SingleInput = z.infer<typeof singleSchema>;

const SINGLE_CODE = `function singleNonDuplicate(nums: number[]): number {
  const n = nums.length;
  if (n === 1) return nums[0];
  if (nums[0] !== nums[1]) return nums[0];
  if (nums[n - 1] !== nums[n - 2]) return nums[n - 1];
  let low = 1, high = n - 2;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] !== nums[mid - 1] && nums[mid] !== nums[mid + 1]) return nums[mid];
    if ((mid % 2 === 1 && nums[mid] === nums[mid - 1]) ||
        (mid % 2 === 0 && nums[mid] === nums[mid + 1])) {
      low = mid + 1;
    } else high = mid - 1;
  }
  return -1;
}`;

function generateSingleTrace({ nums }: SingleInput): VisualizationTrace {
  const arr = [...nums].sort((a, b) => a - b);
  const n = arr.length;
  const items = arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  const finish = (val: number, idx: number, msg: string): VisualizationTrace => ({
    algorithmId: 'single-element-sorted',
    approachId: 'index-parity',
    frames: [
      {
        stepIndex: 0,
        lineNumber: 2,
        lineNumbers: { cpp: 4, python: 3, typescript: 2 },
        eventType: 'init',
        explanation: `Inspect sorted array of length ${n} for the unique element.`,
        variables: { n },
        visualState: { kind: 'array', items, pointers: [] },
        highlights: {},
      },
      {
        stepIndex: 1,
        lineNumber: 9,
        lineNumbers: { cpp: 12, python: 11, typescript: 9 },
        eventType: 'complete',
        explanation: msg,
        variables: { singleElement: val, index: idx },
        visualState: { kind: 'array', items, pointers: [{ name: 'ans', index: idx, color: 'emerald' }], resultSummary: `Single = ${val}` },
        highlights: { solutionPath: [`a-${idx}`] },
      },
    ],
    finalResult: String(val),
  });

  if (n === 1) return finish(arr[0]!, 0, `Only one element: ${arr[0]}.`);
  if (arr[0] !== arr[1]) return finish(arr[0]!, 0, `Boundary check: arr[0]=${arr[0]} != arr[1]=${arr[1]}.`);
  if (arr[n - 1] !== arr[n - 2]) return finish(arr[n - 1]!, n - 1, `Boundary check: arr[${n - 1}]=${arr[n - 1]} is unique.`);

  let low = 1;
  let high = n - 2;
  let found = arr[0]!;
  let foundIdx = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 6,
      lineNumbers: { cpp: 9, python: 8, typescript: 6 },
      eventType: 'init',
      explanation: `Search [1 .. ${n - 2}] using pair parity (before unique: (even, odd); after unique: (odd, even)).`,
      variables: { low, high },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] !== arr[mid - 1] && arr[mid] !== arr[mid + 1]) {
      found = arr[mid]!;
      foundIdx = mid;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 9,
        lineNumbers: { cpp: 12, python: 11, typescript: 9 },
        eventType: 'complete',
        explanation: `arr[${mid}] = ${found} differs from both neighbors — unique element found!`,
        variables: { mid, singleElement: found },
        visualState: { kind: 'array', items, pointers: [{ name: 'ans', index: mid, color: 'emerald' }], resultSummary: `Single = ${found}` },
        highlights: { solutionPath: [`a-${mid}`] },
      });
      break;
    }
    const onLeftSide =
      (mid % 2 === 1 && arr[mid] === arr[mid - 1]) ||
      (mid % 2 === 0 && arr[mid] === arr[mid + 1]);
    frames.push({
      stepIndex: frames.length,
      lineNumber: onLeftSide ? 12 : 13,
      lineNumbers: onLeftSide ? { cpp: 13, python: 13, typescript: 12 } : { cpp: 14, python: 15, typescript: 13 },
      eventType: 'compare',
      explanation: `mid=${mid} (val=${arr[mid]}): pair parity ${onLeftSide ? 'intact -> move right (low=mid+1)' : 'shifted -> move left (high=mid-1)'}.`,
      variables: { low, mid, high, onLeftSide },
      visualState: { kind: 'array', items, pointers: [{ name: 'mid', index: mid, color: 'cyan' }] },
      highlights: { comparing: [`a-${mid}`] },
    });
    if (onLeftSide) low = mid + 1;
    else high = mid - 1;
  }
  if (frames.length === 1) {
    frames.push({
      stepIndex: frames.length,
      lineNumber: 16,
      lineNumbers: { cpp: 16, python: 16, typescript: 16 },
      eventType: 'complete',
      explanation: `No unique element found in even-length array [${arr.join(', ')}].`,
      variables: { singleElement: found },
      visualState: { kind: 'array', items, pointers: [], resultSummary: `Result = ${found}` },
      highlights: {},
    });
  }

  return { algorithmId: 'single-element-sorted', approachId: 'index-parity', frames, finalResult: String(found), ...(foundIdx >= 0 ? {} : {}) };
}

export const singleElementSortedAlgorithm: AlgorithmDefinition<SingleInput> = {
  id: 'single-element-sorted',
  slug: 'single-element-sorted',
  title: 'Single Element in Sorted Array',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Rotated Arrays & Peaks',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Find the single non-duplicate element in a sorted array where all others appear twice, in O(log n).',
  problemStatement: 'Given a sorted array where every element appears exactly twice except for one element which appears once, find that single element in O(log n) time and O(1) space.',
  inputFormat: 'Sorted array with odd length.',
  outputFormat: 'The unique element.',
  visualExplanation: 'Before the single element, pairs sit at (even, odd) indices. After it, pairs shift to (odd, even). Binary search checks mid’s pair parity.',
  examples: [
    { input: 'nums=[1, 1, 2, 3, 3, 4, 4, 8, 8]', output: '2', explanation: 'Every value except 2 appears twice.' },
    { input: 'nums=[42]', output: '42', explanation: 'Single-element array returns 42.' },
  ],
  constraints: ['1 <= n <= 10^5'],
  intuition: ['Checking boundary elements [0] and [n-1] first avoids index-out-of-bounds inside the loop.'],
  keyTakeaways: ['O(log n) beats O(n) XOR scan.'],
  edgeCases: [{ label: 'Single element array', input: 'nums=[42]', expected: '42' }],
  commonMistakes: ['Out-of-bounds access on nums[mid-1] or nums[mid+1] without boundary guards.'],
  interviewFollowUps: ['What if the array is unsorted? (O(n) XOR is optimal).'],
  defaultInput: { nums: [1, 1, 2, 3, 3, 4, 4, 8, 8] },
  rawDefaultInputs: { nums: '1, 1, 2, 3, 3, 4, 4, 8, 8' },
  inputFields: [{ key: 'nums', label: 'Sorted Array', placeholder: '1, 1, 2, 3, 3, 4, 4, 8, 8', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 13);
    if (!arr) return { success: false, error: 'Provide 1–13 integers.' };
    const parsed = singleSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: singleSchema,
  approaches: [
    {
      id: 'index-parity',
      name: 'Index Parity Binary Search',
      tier: 'optimal',
      description: 'Use (even, odd) vs (odd, even) pair alignment to discard half each step.',
      intuition: 'Single element flips pair index parity for everything to its right.',
      pseudocode: 'guard edges; binary search [1..n-2] checking pair parity at mid',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves search range each step.',
      codeLanguage: 'typescript',
      displayCode: SINGLE_CODE,
      generateTrace: generateSingleTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  if (n == 1) { cout << a[0]; return 0; }\n  if (a[0] != a[1]) { cout << a[0]; return 0; }\n  if (a[n-1] != a[n-2]) { cout << a[n-1]; return 0; }\n  int lo = 1, hi = n - 2;\n  while (lo <= hi) {\n    int m = lo + (hi - lo) / 2;\n    if (a[m] != a[m-1] && a[m] != a[m+1]) { cout << a[m]; return 0; }\n    if ((m % 2 == 1 && a[m] == a[m-1]) || (m % 2 == 0 && a[m] == a[m+1])) lo = m + 1;\n    else hi = m - 1;\n  }\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nif n == 1: print(a[0])\nelif a[0] != a[1]: print(a[0])\nelif a[-1] != a[-2]: print(a[-1])\nelse:\n    lo, hi = 1, n - 2\n    while lo <= hi:\n        m = (lo + hi) // 2\n        if a[m] != a[m-1] and a[m] != a[m+1]:\n            print(a[m]); break\n        if (m % 2 == 1 and a[m] == a[m-1]) or (m % 2 == 0 and a[m] == a[m+1]):\n            lo = m + 1\n        else:\n            hi = m - 1`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint singleNonDuplicate(vector<int>& nums) { return 0; }`,
    python: `def single_non_duplicate(nums: list[int]) -> int:\n    return 0`,
    typescript: SINGLE_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Middle Single', inputSummary: '9\n1 1 2 3 3 4 4 8 8', expectedOutput: '2' },
    { id: 'tc-2', label: 'Single Element', inputSummary: '1\n42', expectedOutput: '42' },
  ],
};
