import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const radixSchema = z.object({
  nums: z.array(z.number().int().min(0).max(9999)).min(1).max(10),
});

type RadixInput = z.infer<typeof radixSchema>;

const RADIX_CODE = `function radixSort(arr: number[]): number[] {
  const maxVal = Math.max(...arr);
  let res = [...arr];
  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    const count = new Array(10).fill(0);
    const out = new Array(res.length).fill(0);
    for (const x of res) count[Math.floor(x / exp) % 10]++;
    for (let d = 1; d < 10; d++) count[d] += count[d - 1];
    for (let i = res.length - 1; i >= 0; i--) {
      const digit = Math.floor(res[i] / exp) % 10;
      out[--count[digit]] = res[i];
    }
    res = out;
  }
  return res;
}`;

function generateRadixTrace({ nums }: RadixInput): VisualizationTrace {
  let res = [...nums];
  const maxVal = Math.max(...res);
  const makeItems = () => res.map((value, index) => ({ id: `a-${index}`, index, value }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Radix Sort (LSD) on [${res.join(', ')}], maxVal = ${maxVal}.`,
      variables: { maxVal },
      visualState: { kind: 'array', items: makeItems(), pointers: [] },
      highlights: {},
    },
  ];

  for (let exp = 1; Math.floor(maxVal / exp) > 0; exp *= 10) {
    const count = new Array<number>(10).fill(0);
    const out = new Array<number>(res.length).fill(0);
    for (const x of res) count[Math.floor(x / exp) % 10]!++;
    for (let d = 1; d < 10; d++) count[d] = count[d]! + count[d - 1]!;
    for (let i = res.length - 1; i >= 0; i--) {
      const x = res[i]!;
      const digit = Math.floor(x / exp) % 10;
      count[digit] = count[digit]! - 1;
      out[count[digit]!] = x;
    }
    res = out;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 13,
      lineNumbers: { cpp: 13, python: 13, typescript: 13 },
      eventType: 'update',
      explanation: `Stable counting pass for place exp = ${exp}: [${res.join(', ')}].`,
      variables: { exp, passResult: res.join(' ') },
      visualState: { kind: 'array', items: makeItems(), pointers: [] },
      highlights: { updated: makeItems().map((x) => x.id) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 15,
    lineNumbers: { cpp: 15, python: 14, typescript: 15 },
    eventType: 'complete',
    explanation: `Radix Sort complete: [${res.join(', ')}].`,
    variables: { sorted: res.join(' ') },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: res.join(' ') },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'radix-sort', approachId: 'lsd-counting', frames, finalResult: res.join(' ') };
}

export const radixSortAlgorithm: AlgorithmDefinition<RadixInput> = {
  id: 'radix-sort',
  slug: 'radix-sort',
  title: 'Radix Sort (LSD)',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Non-Comparison Sorts',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Counting Sort'],
  shortDescription: 'Sort non-negative integers digit-by-digit from least significant digit using stable counting sort.',
  problemStatement: 'Given an array of non-negative integers arr, sort it in ascending order in O(d * (n + b)) time using Least Significant Digit Radix Sort.',
  inputFormat: 'Non-negative integer array arr.',
  outputFormat: 'Space-separated sorted array.',
  visualExplanation: 'Each pass stably buckets numbers by their 1s, 10s, 100s... digit, preserving relative order from earlier passes.',
  examples: [
    { input: 'arr=[170, 45, 75, 90, 802, 24, 2, 66]', output: '2 24 45 66 75 90 170 802', explanation: 'Sorted in 3 base-10 passes.' },
    { input: 'arr=[5, 0, 3]', output: '0 3 5', explanation: 'Single-digit values sort in 1 pass.' },
  ],
  constraints: ['1 <= n <= 10^5', '0 <= arr[i] <= 10^9'],
  intuition: ['Stability of each digit pass is essential so higher-precedence ties stay ordered.'],
  keyTakeaways: ['Iterating right-to-left during placement preserves stability.'],
  edgeCases: [{ label: 'All single digits', input: 'arr=[5, 0, 3]', expected: '0 3 5' }],
  commonMistakes: ['Iterating left-to-right in the placement loop, which breaks stability.'],
  interviewFollowUps: ['How can you handle negative numbers in Radix Sort? (Shift or separate sign buckets).'],
  defaultInput: { nums: [170, 45, 75, 90, 802, 24, 2, 66] },
  rawDefaultInputs: { nums: '170, 45, 75, 90, 802, 24, 2, 66' },
  inputFields: [{ key: 'nums', label: 'Non-negative Integers', placeholder: '170, 45, 75, 90, 802, 24, 2, 66', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 10);
    if (!arr) return { success: false, error: 'Provide 1–10 non-negative integers.' };
    const parsed = radixSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be 0..9999.' };
  },
  inputSchema: radixSchema,
  approaches: [
    {
      id: 'lsd-counting',
      name: 'LSD Base-10 Radix Sort',
      tier: 'optimal',
      description: 'Stable counting sort per base-10 digit from LSD to MSD.',
      intuition: 'Linear-time sorting when digit count d is small.',
      pseudocode: 'for exp=1,10,100...: stableCountingSortByDigit(arr, exp)',
      timeComplexity: 'O(d * (n + 10))',
      spaceComplexity: 'O(n + 10)',
      complexityExplanation: 'd passes over n elements and 10 digit buckets.',
      codeLanguage: 'typescript',
      displayCode: RADIX_CODE,
      generateTrace: generateRadixTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); int mx = 0;\n  for (int i = 0; i < n; i++) { cin >> a[i]; mx = max(mx, a[i]); }\n  for (long long exp = 1; mx / exp > 0; exp *= 10) {\n    int cnt[10] = {0}; vector<int> out(n);\n    for (int x : a) cnt[(x / exp) % 10]++;\n    for (int d = 1; d < 10; d++) cnt[d] += cnt[d - 1];\n    for (int i = n - 1; i >= 0; i--) out[--cnt[(a[i] / exp) % 10]] = a[i];\n    a.swap(out);\n  }\n  for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nmx = max(a); exp = 1\nwhile mx // exp > 0:\n    cnt = [0] * 10; out = [0] * n\n    for x in a: cnt[(x // exp) % 10] += 1\n    for d in range(1, 10): cnt[d] += cnt[d - 1]\n    for i in range(n - 1, -1, -1):\n        digit = (a[i] // exp) % 10\n        cnt[digit] -= 1\n        out[cnt[digit]] = a[i]\n    a = out; exp *= 10\nprint(' '.join(map(str, a)))`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvoid radixSort(vector<int>& arr) {}`,
    python: `def radix_sort(arr: list[int]) -> None:\n    pass`,
    typescript: RADIX_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Multi-digit', inputSummary: '8\n170 45 75 90 802 24 2 66', expectedOutput: '2 24 45 66 75 90 170 802' },
    { id: 'tc-2', label: 'Single-digit', inputSummary: '3\n5 0 3', expectedOutput: '0 3 5' },
  ],
};
