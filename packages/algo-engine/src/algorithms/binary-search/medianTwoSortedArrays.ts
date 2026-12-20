import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const medianSchema = z.object({
  nums1: z.array(z.number().int().min(-1000).max(1000)).min(0).max(8),
  nums2: z.array(z.number().int().min(-1000).max(1000)).min(0).max(8),
}).refine((v) => v.nums1.length + v.nums2.length >= 1, 'At least one array must be non-empty');

type MedianInput = z.infer<typeof medianSchema>;

const MEDIAN_CODE = `function findMedianSortedArrays(a: number[], b: number[]): number {
  if (a.length > b.length) return findMedianSortedArrays(b, a);
  const n1 = a.length, n2 = b.length, leftHalf = Math.floor((n1 + n2 + 1) / 2);
  let low = 0, high = n1;
  while (low <= high) {
    const cut1 = Math.floor((low + high) / 2);
    const cut2 = leftHalf - cut1;
    const l1 = cut1 > 0 ? a[cut1 - 1]! : -Infinity;
    const l2 = cut2 > 0 ? b[cut2 - 1]! : -Infinity;
    const r1 = cut1 < n1 ? a[cut1]! : Infinity;
    const r2 = cut2 < n2 ? b[cut2]! : Infinity;
    if (l1 <= r2 && l2 <= r1) {
      if ((n1 + n2) % 2 === 1) return Math.max(l1, l2);
      return (Math.max(l1, l2) + Math.min(r1, r2)) / 2;
    }
    if (l1 > r2) high = cut1 - 1;
    else low = cut1 + 1;
  }
  return 0;
}`;

function generateMedianTrace({ nums1, nums2 }: MedianInput): VisualizationTrace {
  const s1 = [...nums1].sort((x, y) => x - y);
  const s2 = [...nums2].sort((x, y) => x - y);
  const a = s1.length <= s2.length ? s1 : s2;
  const b = s1.length <= s2.length ? s2 : s1;
  const items = a.map((value, index) => ({ id: `a-${index}`, index, value }));
  const n1 = a.length;
  const n2 = b.length;
  const leftHalf = Math.floor((n1 + n2 + 1) / 2);
  let low = 0;
  let high = n1;
  let median = 0;

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 9, python: 8, typescript: 3 },
      eventType: 'init',
      explanation: `Partition smaller array [${a.join(', ')}] (cut1 in [0..${n1}]) and larger [${b.join(', ')}] so left half has ${leftHalf} items.`,
      variables: { n1, n2, leftHalf, low, high },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const cut1 = Math.floor((low + high) / 2);
    const cut2 = leftHalf - cut1;
    const l1 = cut1 > 0 ? a[cut1 - 1]! : -Infinity;
    const l2 = cut2 > 0 ? b[cut2 - 1]! : -Infinity;
    const r1 = cut1 < n1 ? a[cut1]! : Infinity;
    const r2 = cut2 < n2 ? b[cut2]! : Infinity;

    const valid = l1 <= r2 && l2 <= r1;
    frames.push({
      stepIndex: frames.length,
      lineNumber: valid ? 12 : l1 > r2 ? 16 : 17,
      lineNumbers: valid ? { cpp: 14, python: 16, typescript: 12 } : l1 > r2 ? { cpp: 18, python: 22, typescript: 16 } : { cpp: 18, python: 24, typescript: 17 },
      eventType: 'compare',
      explanation: `cut1=${cut1}, cut2=${cut2}: L1=${l1}, R2=${r2}, L2=${l2}, R1=${r1} → ${
        valid ? 'valid partition!' : l1 > r2 ? 'L1 > R2, move cut1 left' : 'L2 > R1, move cut1 right'
      }.`,
      variables: { cut1, cut2, l1: String(l1), l2: String(l2), r1: String(r1), r2: String(r2) },
      visualState: { kind: 'array', items, pointers: cut1 < n1 ? [{ name: 'cut1', index: cut1, color: 'cyan' }] : [] },
      highlights: valid ? { solutionPath: items.map((x) => x.id) } : {},
    });

    if (valid) {
      median = (n1 + n2) % 2 === 1 ? Math.max(l1, l2) : (Math.max(l1, l2) + Math.min(r1, r2)) / 2;
      break;
    }
    if (l1 > r2) high = cut1 - 1;
    else low = cut1 + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 15, python: 18, typescript: 13 },
    eventType: 'complete',
    explanation: `Median of the two sorted arrays is ${median}.`,
    variables: { median },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Median = ${median}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'median-two-sorted-arrays', approachId: 'bs-partition', frames, finalResult: String(median) };
}

export const medianTwoSortedArraysAlgorithm: AlgorithmDefinition<MedianInput> = {
  id: 'median-two-sorted-arrays',
  slug: 'median-two-sorted-arrays',
  title: 'Median of Two Sorted Arrays',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Find the median of two sorted arrays in O(log(min(n, m))) time.',
  problemStatement: 'Given two sorted arrays nums1 and nums2 of sizes n and m, return the median of the combined sorted array in O(log(min(n, m))) time.',
  inputFormat: 'Two sorted integer arrays nums1 and nums2.',
  outputFormat: 'Median value (float/number).',
  visualExplanation: 'Binary search how many elements cut1 to take from the smaller array so that left-half max <= right-half min across both arrays.',
  examples: [
    { input: 'nums1=[1, 3], nums2=[2]', output: '2', explanation: 'Combined [1, 2, 3] has median 2.' },
    { input: 'nums1=[], nums2=[2, 4]', output: '3', explanation: 'Combined [2, 4] has median (2+4)/2 = 3.' },
  ],
  constraints: ['0 <= n, m <= 1000', 'n + m >= 1'],
  intuition: ['Always binary search on the shorter array so cut2 never goes out of bounds.'],
  keyTakeaways: ['Cross-boundary check: l1 <= r2 && l2 <= r1 guarantees a valid sorted partition.'],
  edgeCases: [{ label: 'Empty first array', input: 'nums1=[], nums2=[2, 4]', expected: '3' }],
  commonMistakes: ['Forgetting -Infinity / +Infinity sentinels when cut is at 0 or n.'],
  interviewFollowUps: ['Generalize this exact partition idea to find the Kth element of two sorted arrays.'],
  defaultInput: { nums1: [1, 3, 8], nums2: [7, 9, 10, 11] },
  rawDefaultInputs: { nums1: '1, 3, 8', nums2: '7, 9, 10, 11' },
  inputFields: [
    { key: 'nums1', label: 'Sorted Array 1', placeholder: '1, 3, 8', type: 'number-array' },
    { key: 'nums2', label: 'Sorted Array 2', placeholder: '7, 9, 10, 11', type: 'number-array' },
  ],
  parseRawInputs: (raw) => {
    const a1 = (raw.nums1 ?? '').trim() === '' ? [] : parseNumberArray(raw.nums1 ?? '', 0, 8);
    if (!a1) return { success: false, error: 'Array 1 must have at most 8 integers.' };
    const a2 = (raw.nums2 ?? '').trim() === '' ? [] : parseNumberArray(raw.nums2 ?? '', 0, 8);
    if (!a2) return { success: false, error: 'Array 2 must have at most 8 integers.' };
    const parsed = medianSchema.safeParse({ nums1: a1, nums2: a2 });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Provide at least one non-empty array.' };
  },
  inputSchema: medianSchema,
  approaches: [
    {
      id: 'bs-partition',
      name: 'Binary Search on Partition',
      tier: 'optimal',
      description: 'Partition smaller array in O(log(min(n, m))).',
      intuition: 'Once cut1 is fixed, cut2 is uniquely determined by half-size.',
      pseudocode: 'binary search cut1 in [0..n1]; check l1<=r2 && l2<=r1',
      timeComplexity: 'O(log(min(n, m)))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Binary search operates strictly on the shorter array.',
      codeLanguage: 'typescript',
      displayCode: MEDIAN_CODE,
      generateTrace: generateMedianTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <climits>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n1, n2; if (!(cin >> n1 >> n2)) return 0;\n  vector<int> a(n1), b(n2);\n  for (int i = 0; i < n1; i++) cin >> a[i];\n  for (int i = 0; i < n2; i++) cin >> b[i];\n  if (n1 > n2) { swap(a, b); swap(n1, n2); }\n  int lo = 0, hi = n1, left = (n1 + n2 + 1) / 2;\n  while (lo <= hi) {\n    int c1 = (lo + hi) / 2, c2 = left - c1;\n    int l1 = c1 > 0 ? a[c1 - 1] : INT_MIN, l2 = c2 > 0 ? b[c2 - 1] : INT_MIN;\n    int r1 = c1 < n1 ? a[c1] : INT_MAX, r2 = c2 < n2 ? b[c2] : INT_MAX;\n    if (l1 <= r2 && l2 <= r1) {\n      if ((n1 + n2) % 2 == 1) cout << max(l1, l2);\n      else cout << (max(l1, l2) + min(r1, r2)) / 2.0;\n      return 0;\n    }\n    if (l1 > r2) hi = c1 - 1; else lo = c1 + 1;\n  }\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn1, n2 = data[0], data[1]\na = data[2:2+n1]\nb = data[2+n1:2+n1+n2]\nif n1 > n2:\n    a, b, n1, n2 = b, a, n2, n1\nlo, hi, left = 0, n1, (n1 + n2 + 1) // 2\nwhile lo <= hi:\n    c1 = (lo + hi) // 2\n    c2 = left - c1\n    l1 = a[c1 - 1] if c1 > 0 else float('-inf')\n    l2 = b[c2 - 1] if c2 > 0 else float('-inf')\n    r1 = a[c1] if c1 < n1 else float('inf')\n    r2 = b[c2] if c2 < n2 else float('inf')\n    if l1 <= r2 and l2 <= r1:\n        if (n1 + n2) % 2 == 1:\n            print(max(l1, l2))\n        else:\n            ans = (max(l1, l2) + min(r1, r2)) / 2\n            print(int(ans) if ans.is_integer() else ans)\n        break\n    elif l1 > r2:\n        hi = c1 - 1\n    else:\n        lo = c1 + 1`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\ndouble findMedianSortedArrays(vector<int>& nums1, vector<int>& nums2) {\n  // TODO\n  return 0.0;\n}`,
    python: `def find_median_sorted_arrays(nums1: list[int], nums2: list[int]) -> float:\n    # TODO\n    return 0.0`,
    typescript: MEDIAN_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Odd Total Length', inputSummary: '2 1\n1 3\n2', expectedOutput: '2' },
    { id: 'tc-2', label: 'Even Total Length', inputSummary: '2 2\n1 2\n3 4', expectedOutput: '2.5' },
  ],
};
