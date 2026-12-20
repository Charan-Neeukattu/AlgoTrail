import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const kthSchema = z.object({
  nums1: z.array(z.number().int().min(-1000).max(1000)).min(1).max(8),
  nums2: z.array(z.number().int().min(-1000).max(1000)).min(1).max(8),
  k: z.number().int().min(1).max(16),
});

type KthInput = z.infer<typeof kthSchema>;

const KTH_CODE = `function kthElement(a: number[], b: number[], k: number): number {
  if (a.length > b.length) return kthElement(b, a, k);
  const n1 = a.length, n2 = b.length;
  let low = Math.max(0, k - n2), high = Math.min(k, n1);
  while (low <= high) {
    const cut1 = Math.floor((low + high) / 2);
    const cut2 = k - cut1;
    const l1 = cut1 > 0 ? a[cut1 - 1]! : -Infinity;
    const l2 = cut2 > 0 ? b[cut2 - 1]! : -Infinity;
    const r1 = cut1 < n1 ? a[cut1]! : Infinity;
    const r2 = cut2 < n2 ? b[cut2]! : Infinity;
    if (l1 <= r2 && l2 <= r1) return Math.max(l1, l2);
    if (l1 > r2) high = cut1 - 1;
    else low = cut1 + 1;
  }
  return -1;
}`;

function generateKthTrace({ nums1, nums2, k }: KthInput): VisualizationTrace {
  const s1 = [...nums1].sort((x, y) => x - y);
  const s2 = [...nums2].sort((x, y) => x - y);
  const a = s1.length <= s2.length ? s1 : s2;
  const b = s1.length <= s2.length ? s2 : s1;
  const items = a.map((value, index) => ({ id: `a-${index}`, index, value }));
  const n1 = a.length;
  const n2 = b.length;
  const clampedK = Math.min(k, n1 + n2);
  let low = Math.max(0, clampedK - n2);
  let high = Math.min(clampedK, n1);
  let ans = 0;

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 4,
      lineNumbers: { cpp: 10, python: 8, typescript: 4 },
      eventType: 'init',
      explanation: `Find ${clampedK}-th element across [${a.join(', ')}] and [${b.join(', ')}]. Search cut1 in [${low}..${high}].`,
      variables: { k: clampedK, low, high },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const cut1 = Math.floor((low + high) / 2);
    const cut2 = clampedK - cut1;
    const l1 = cut1 > 0 ? a[cut1 - 1]! : -Infinity;
    const l2 = cut2 > 0 ? b[cut2 - 1]! : -Infinity;
    const r1 = cut1 < n1 ? a[cut1]! : Infinity;
    const r2 = cut2 < n2 ? b[cut2]! : Infinity;
    const valid = l1 <= r2 && l2 <= r1;

    frames.push({
      stepIndex: frames.length,
      lineNumber: valid ? 12 : l1 > r2 ? 13 : 14,
      lineNumbers: valid ? { cpp: 16, python: 16, typescript: 12 } : l1 > r2 ? { cpp: 17, python: 19, typescript: 13 } : { cpp: 17, python: 21, typescript: 14 },
      eventType: 'compare',
      explanation: `cut1=${cut1}, cut2=${cut2}: max(L1=${l1}, L2=${l2}) vs min(R1=${r1}, R2=${r2}) → ${valid ? 'valid!' : l1 > r2 ? 'move left' : 'move right'}.`,
      variables: { cut1, cut2, l1: String(l1), l2: String(l2), r1: String(r1), r2: String(r2) },
      visualState: { kind: 'array', items, pointers: cut1 < n1 ? [{ name: 'cut1', index: cut1, color: 'cyan' }] : [] },
      highlights: valid ? { solutionPath: items.map((x) => x.id) } : {},
    });

    if (valid) {
      ans = Math.max(l1, l2);
      break;
    }
    if (l1 > r2) high = cut1 - 1;
    else low = cut1 + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 16, python: 17, typescript: 12 },
    eventType: 'complete',
    explanation: `${clampedK}-th smallest element is ${ans}.`,
    variables: { kthElement: ans },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `${clampedK}-th = ${ans}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'kth-element-two-sorted', approachId: 'bs-partition', frames, finalResult: String(ans) };
}

export const kthElementTwoSortedAlgorithm: AlgorithmDefinition<KthInput> = {
  id: 'kth-element-two-sorted',
  slug: 'kth-element-two-sorted',
  title: 'Kth Element of Two Sorted Arrays',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Median of Two Sorted Arrays'],
  shortDescription: 'Find the 1-indexed kth smallest element of two sorted arrays in O(log(min(n, m))).',
  problemStatement: 'Given two sorted arrays a and b of sizes n and m, and a 1-based integer k (1 <= k <= n + m), return the kth smallest element in the union of both arrays.',
  inputFormat: 'Sorted arrays a, b and integer k.',
  outputFormat: 'The kth smallest element.',
  visualExplanation: 'Generalizes Median of Two Sorted Arrays by setting left-partition size = k and bounding cut1 to [max(0, k - n2) .. min(k, n1)].',
  examples: [
    { input: 'a=[2, 3, 6, 7, 9], b=[1, 4, 8, 10], k=5', output: '6', explanation: 'Merged [1, 2, 3, 4, 6, 7, 8, 9, 10]; 5th item is 6.' },
    { input: 'a=[5, 9], b=[2, 8], k=1', output: '2', explanation: 'The 1st smallest element is min(5, 2) = 2.' },
  ],
  constraints: ['1 <= n, m <= 10^5', '1 <= k <= n + m'],
  intuition: ['Tight bounds [max(0, k - n2), min(k, n1)] prevent negative or out-of-range cut2.'],
  keyTakeaways: ['Answer is always max(l1, l2) once l1 <= r2 && l2 <= r1.'],
  edgeCases: [{ label: 'k == 1', input: 'a=[5, 9], b=[2, 8], k=1', expected: '2' }],
  commonMistakes: ['Setting low = 0 and high = n1 without clamping to k.'],
  interviewFollowUps: ['What if arrays are unsorted? (Quickselect or merge).'],
  defaultInput: { nums1: [2, 3, 6, 7, 9], nums2: [1, 4, 8, 10], k: 5 },
  rawDefaultInputs: { nums1: '2, 3, 6, 7, 9', nums2: '1, 4, 8, 10', k: '5' },
  inputFields: [
    { key: 'nums1', label: 'Sorted Array 1', placeholder: '2, 3, 6, 7, 9', type: 'number-array' },
    { key: 'nums2', label: 'Sorted Array 2', placeholder: '1, 4, 8, 10', type: 'number-array' },
    { key: 'k', label: '1-based k', placeholder: '5', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const a1 = parseNumberArray(raw.nums1 ?? '', 1, 8);
    if (!a1) return { success: false, error: 'Array 1 must have 1–8 integers.' };
    const a2 = parseNumberArray(raw.nums2 ?? '', 1, 8);
    if (!a2) return { success: false, error: 'Array 2 must have 1–8 integers.' };
    const parsed = kthSchema.safeParse({ nums1: a1, nums2: a2, k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid arrays or k.' };
  },
  inputSchema: kthSchema,
  approaches: [
    {
      id: 'bs-partition',
      name: 'Binary Search on K-Partition',
      tier: 'optimal',
      description: 'Search cut1 in [max(0, k-n2)..min(k, n1)] in O(log(min(n, m))).',
      intuition: 'Left partition of size k has max(l1, l2) as its kth element.',
      pseudocode: 'binary search cut1; check l1<=r2 && l2<=r1 -> return max(l1, l2)',
      timeComplexity: 'O(log(min(n, m)))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves valid cut1 range on the smaller array.',
      codeLanguage: 'typescript',
      displayCode: KTH_CODE,
      generateTrace: generateKthTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <climits>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n1, n2, k; if (!(cin >> n1 >> n2 >> k)) return 0;\n  vector<int> a(n1), b(n2);\n  for (int i = 0; i < n1; i++) cin >> a[i];\n  for (int i = 0; i < n2; i++) cin >> b[i];\n  if (n1 > n2) { swap(a, b); swap(n1, n2); }\n  int lo = max(0, k - n2), hi = min(k, n1);\n  while (lo <= hi) {\n    int c1 = (lo + hi) / 2, c2 = k - c1;\n    int l1 = c1 > 0 ? a[c1 - 1] : INT_MIN, l2 = c2 > 0 ? b[c2 - 1] : INT_MIN;\n    int r1 = c1 < n1 ? a[c1] : INT_MAX, r2 = c2 < n2 ? b[c2] : INT_MAX;\n    if (l1 <= r2 && l2 <= r1) { cout << max(l1, l2); return 0; }\n    if (l1 > r2) hi = c1 - 1; else lo = c1 + 1;\n  }\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn1, n2, k = data[0], data[1], data[2]\na = data[3:3+n1]\nb = data[3+n1:3+n1+n2]\nif n1 > n2:\n    a, b, n1, n2 = b, a, n2, n1\nlo, hi = max(0, k - n2), min(k, n1)\nwhile lo <= hi:\n    c1 = (lo + hi) // 2\n    c2 = k - c1\n    l1 = a[c1 - 1] if c1 > 0 else float('-inf')\n    l2 = b[c2 - 1] if c2 > 0 else float('-inf')\n    r1 = a[c1] if c1 < n1 else float('inf')\n    r2 = b[c2] if c2 < n2 else float('inf')\n    if l1 <= r2 and l2 <= r1:\n        print(max(l1, l2))\n        break\n    elif l1 > r2:\n        hi = c1 - 1\n    else:\n        lo = c1 + 1`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint kthElement(vector<int>& a, vector<int>& b, int k) {\n  // TODO\n  return 0;\n}`,
    python: `def kth_element(a: list[int], b: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    typescript: KTH_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard 5th Element', inputSummary: '5 4 5\n2 3 6 7 9\n1 4 8 10', expectedOutput: '6' },
    { id: 'tc-2', label: 'First Element', inputSummary: '2 2 1\n5 9\n2 8', expectedOutput: '2' },
  ],
};
