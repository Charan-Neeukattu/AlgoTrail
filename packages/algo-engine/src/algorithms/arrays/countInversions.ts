import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const invSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(10),
});

type InvInput = z.infer<typeof invSchema>;

const INV_CODE = `function countInversions(arr: number[]): number {
  const a = [...arr];
  function mergeSort(l: number, r: number): number {
    if (l >= r) return 0;
    const mid = Math.floor((l + r) / 2);
    let cnt = mergeSort(l, mid) + mergeSort(mid + 1, r);
    const temp: number[] = [];
    let i = l, j = mid + 1;
    while (i <= mid && j <= r) {
      if (a[i] <= a[j]) temp.push(a[i++]);
      else { cnt += (mid - i + 1); temp.push(a[j++]); }
    }
    while (i <= mid) temp.push(a[i++]);
    while (j <= r) temp.push(a[j++]);
    for (let k = 0; k < temp.length; k++) a[l + k] = temp[k];
    return cnt;
  }
  return mergeSort(0, a.length - 1);
}`;

function generateInvTrace({ nums }: InvInput): VisualizationTrace {
  const a = [...nums];
  const makeItems = () => a.map((value, index) => ({ id: `a-${index}`, index, value }));
  let totalInv = 0;

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 16, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Count pairs (i < j) with arr[i] > arr[j] in [${a.join(', ')}] using Merge Sort.`,
      variables: { totalInversions: 0 },
      visualState: { kind: 'array', items: makeItems(), pointers: [] },
      highlights: {},
    },
  ];

  function mergeSort(l: number, r: number): number {
    if (l >= r) return 0;
    const mid = Math.floor((l + r) / 2);
    let cnt = mergeSort(l, mid) + mergeSort(mid + 1, r);
    const temp: number[] = [];
    let i = l;
    let j = mid + 1;
    let cross = 0;

    while (i <= mid && j <= r) {
      if (a[i]! <= a[j]!) {
        temp.push(a[i++]!);
      } else {
        const added = mid - i + 1;
        cross += added;
        totalInv += added;
        temp.push(a[j++]!);
      }
    }
    while (i <= mid) temp.push(a[i++]!);
    while (j <= r) temp.push(a[j++]!);
    for (let k = 0; k < temp.length; k++) a[l + k] = temp[k]!;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 11,
      lineNumbers: { cpp: 10, python: 15, typescript: 11 },
      eventType: 'update',
      explanation: `Merged [${l}..${mid}] & [${mid + 1}..${r}]: added ${cross} cross inversions (running total=${totalInv}).`,
      variables: { left: l, mid, right: r, crossInversions: cross, totalInversions: totalInv },
      visualState: {
        kind: 'array',
        items: makeItems(),
        pointers: [],
        range: { start: l, end: r, label: `Merged [${l}..${r}]` },
      },
      highlights: { updated: Array.from({ length: r - l + 1 }, (_, idx) => `a-${l + idx}`) },
    });

    return cnt + cross;
  }

  const result = mergeSort(0, a.length - 1);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 18,
    lineNumbers: { cpp: 19, python: 19, typescript: 18 },
    eventType: 'complete',
    explanation: `Total inversion count = ${result}.`,
    variables: { totalInversions: result },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: `Inversions = ${result}` },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'count-inversions', approachId: 'merge-sort', frames, finalResult: String(result) };
}

export const countInversionsAlgorithm: AlgorithmDefinition<InvInput> = {
  id: 'count-inversions',
  slug: 'count-inversions',
  title: 'Count Inversions in Array',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Divide & Conquer Arrays',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Merge Sort'],
  shortDescription: 'Count pairs (i < j) where arr[i] > arr[j] in O(n log n) via Merge Sort.',
  problemStatement: 'Given an integer array arr, count the number of inversion pairs (i, j) such that i < j and arr[i] > arr[j].',
  inputFormat: 'Integer array arr.',
  outputFormat: 'Total number of inversions.',
  visualExplanation: 'During the merge of two sorted halves [l..mid] and [mid+1..r], whenever right[j] < left[i], right[j] forms an inversion with all remaining elements left[i..mid] — adding (mid - i + 1) inversions at once.',
  examples: [
    { input: 'arr=[5, 3, 2, 4, 1]', output: '8', explanation: 'Inversions: (5,3),(5,2),(5,4),(5,1),(3,2),(3,1),(2,1),(4,1).' },
    { input: 'arr=[1, 2, 3, 4]', output: '0', explanation: 'Sorted array has zero inversions.' },
  ],
  constraints: ['1 <= arr.length <= 10^5'],
  intuition: ['Sorting both halves allows counting all cross-half inversions in O(n) per level.'],
  keyTakeaways: ['When a[i] == a[j], advance i without counting to preserve stability.'],
  edgeCases: [{ label: 'Already sorted', input: 'arr=[1, 2, 3, 4]', expected: '0' }],
  commonMistakes: ['Using 32-bit int for inversion count when n = 10^5 (max inversions ~ 5*10^9).'],
  interviewFollowUps: ['How does Reverse Pairs (a[i] > 2*a[j]) differ from Count Inversions?'],
  defaultInput: { nums: [5, 3, 2, 4, 1] },
  rawDefaultInputs: { nums: '5, 3, 2, 4, 1' },
  inputFields: [{ key: 'nums', label: 'Array', placeholder: '5, 3, 2, 4, 1', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 10);
    if (!arr) return { success: false, error: 'Provide 1..10 integers.' };
    const parsed = invSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Provide 1..10 integers.' };
  },
  inputSchema: invSchema,
  approaches: [
    {
      id: 'merge-sort',
      name: 'Merge Sort Divide & Conquer',
      tier: 'optimal',
      description: 'Accumulate (mid - i + 1) cross inversions during merge.',
      intuition: 'Sorted halves let us count multiple inversions in O(1).',
      pseudocode: 'if a[i] > a[j]: count += mid - i + 1',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Standard merge sort recursion and temporary merge buffer.',
      codeLanguage: 'typescript',
      displayCode: INV_CODE,
      generateTrace: generateInvTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nlong long mergeCount(vector<int>& a, int l, int r) {\n  if (l >= r) return 0;\n  int m = l + (r - l) / 2;\n  long long cnt = mergeCount(a, l, m) + mergeCount(a, m + 1, r);\n  vector<int> tmp; int i = l, j = m + 1;\n  while (i <= m && j <= r) {\n    if (a[i] <= a[j]) tmp.push_back(a[i++]);\n    else { cnt += (m - i + 1); tmp.push_back(a[j++]); }\n  }\n  while (i <= m) tmp.push_back(a[i++]);\n  while (j <= r) tmp.push_back(a[j++]);\n  for (int k = 0; k < (int)tmp.size(); k++) a[l + k] = tmp[k];\n  return cnt;\n}\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  cout << mergeCount(a, 0, n - 1);\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\na = data[1:1+n]\ndef merge_count(l, r):\n    if l >= r:\n        return 0\n    m = (l + r) // 2\n    cnt = merge_count(l, m) + merge_count(m + 1, r)\n    tmp = []\n    i, j = l, m + 1\n    while i <= m and j <= r:\n        if a[i] <= a[j]:\n            tmp.append(a[i]); i += 1\n        else:\n            cnt += (m - i + 1)\n            tmp.append(a[j]); j += 1\n    tmp.extend(a[i:m+1]); tmp.extend(a[j:r+1])\n    a[l:r+1] = tmp\n    return cnt\nprint(merge_count(0, n - 1))`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nlong long countInversions(vector<int>& arr) {\n  // TODO\n  return 0;\n}`,
    python: `def count_inversions(arr: list[int]) -> int:\n    # TODO\n    return 0`,
    typescript: INV_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Reverse-heavy Array', inputSummary: '5\n5 3 2 4 1', expectedOutput: '8' },
    { id: 'tc-2', label: 'Already Sorted', inputSummary: '4\n1 2 3 4', expectedOutput: '0' },
  ],
};
