import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const heapSortSchema = z.object({
  nums: z.array(z.number().int().min(-500).max(500)).min(1).max(10),
});

type HeapSortInput = z.infer<typeof heapSortSchema>;

const HEAP_SORT_CODE = `function heapSort(arr: number[]): number[] {
  const n = arr.length;
  function heapify(size: number, i: number) {
    let largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < size && arr[l] > arr[largest]) largest = l;
    if (r < size && arr[r] > arr[largest]) largest = r;
    if (largest !== i) { [arr[i], arr[largest]] = [arr[largest], arr[i]]; heapify(size, largest); }
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    heapify(end, 0);
  }
  return arr;
}`;

function generateHeapSortTrace({ nums }: HeapSortInput): VisualizationTrace {
  const a = [...nums];
  const n = a.length;
  const makeItems = () => a.map((value, index) => ({ id: `a-${index}`, index, value }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 12, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Build max-heap from [${a.join(', ')}] in O(n), then extract max elements.`,
      variables: { n },
      visualState: { kind: 'array', items: makeItems(), pointers: [] },
      highlights: {},
    },
  ];

  function heapify(size: number, i: number) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < size && a[l]! > a[largest]!) largest = l;
    if (r < size && a[r]! > a[largest]!) largest = r;
    if (largest !== i) {
      const tmp = a[i]!;
      a[i] = a[largest]!;
      a[largest] = tmp;
      heapify(size, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) heapify(n, i);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 14, python: 11, typescript: 9 },
    eventType: 'update',
    explanation: `Max-heap built: [${a.join(', ')}] (root a[0]=${a[0]}).`,
    variables: { heapRoot: a[0]! },
    visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'root', index: 0, color: 'cyan' }] },
    highlights: { active: ['a-0'] },
  });

  for (let end = n - 1; end > 0; end--) {
    const tmp = a[0]!;
    a[0] = a[end]!;
    a[end] = tmp;
    heapify(end, 0);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 12,
      lineNumbers: { cpp: 15, python: 13, typescript: 12 },
      eventType: 'swap',
      explanation: `Extracted max ${a[end]} to index ${end} and re-heapified [0..${end - 1}].`,
      variables: { extracted: a[end]!, heapSize: end },
      visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'end', index: end, color: 'emerald' }] },
      highlights: { done: Array.from({ length: n - end }, (_, k) => `a-${end + k}`) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 16, python: 15, typescript: 14 },
    eventType: 'complete',
    explanation: `Heap Sort complete: [${a.join(', ')}].`,
    variables: { sorted: a.join(' ') },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: a.join(' ') },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'heap-sort', approachId: 'max-heap', frames, finalResult: a.join(' ') };
}

export const heapSortAlgorithm: AlgorithmDefinition<HeapSortInput> = {
  id: 'heap-sort',
  slug: 'heap-sort',
  title: 'Heap Sort (In-Place Max Heap)',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Hybrid & Specialized Sorts',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Quick Sort'],
  shortDescription: 'Sort an array in O(n log n) time and O(1) space using an in-place max-heap.',
  problemStatement: 'Given an integer array arr, sort it in ascending order using Heap Sort with O(1) auxiliary space.',
  inputFormat: 'Integer array arr.',
  outputFormat: 'Space-separated sorted array.',
  visualExplanation: 'First build a max-heap bottom-up in O(n). Then repeatedly swap the root (largest element) with the last unsorted position and sift down.',
  examples: [
    { input: 'arr=[4, 10, 3, 5, 1]', output: '1 3 4 5 10', explanation: 'Max-heap extracts 10, 5, 4, 3, 1.' },
    { input: 'arr=[1, 2, 3]', output: '1 2 3', explanation: 'Heapify builds [3, 2, 1], then extracts 3, 2, 1.' },
  ],
  constraints: ['1 <= n <= 10^5'],
  intuition: ['Guaranteed O(n log n) worst-case without Merge Sort’s O(n) buffer.'],
  keyTakeaways: ['Not a stable sort, but strictly O(1) extra space (iterative siftDown).'],
  edgeCases: [{ label: 'Already sorted', input: 'arr=[1, 2, 3]', expected: '1 2 3' }],
  commonMistakes: ['Starting bottom-up build from n-1 instead of floor(n/2)-1.'],
  interviewFollowUps: ['Why is Quick Sort usually faster in practice despite Heap Sort having better worst-case? (Cache locality).'],
  defaultInput: { nums: [4, 10, 3, 5, 1] },
  rawDefaultInputs: { nums: '4, 10, 3, 5, 1' },
  inputFields: [{ key: 'nums', label: 'Array', placeholder: '4, 10, 3, 5, 1', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 10);
    if (!arr) return { success: false, error: 'Provide 1–10 integers.' };
    const parsed = heapSortSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: heapSortSchema,
  approaches: [
    {
      id: 'max-heap',
      name: 'In-Place Max-Heap Sort',
      tier: 'optimal',
      description: 'Bottom-up heapify followed by n-1 extractions.',
      intuition: 'Root always holds maximum of remaining unsorted prefix.',
      pseudocode: 'buildMaxHeap(a); for end=n-1..1: swap(a[0],a[end]); heapify(end,0)',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(n) build + n-1 O(log n) sift-downs.',
      codeLanguage: 'typescript',
      displayCode: HEAP_SORT_CODE,
      generateTrace: generateHeapSortTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nvoid heapify(vector<int>& a, int n, int i) {\n  int lg = i, l = 2*i+1, r = 2*i+2;\n  if (l < n && a[l] > a[lg]) lg = l;\n  if (r < n && a[r] > a[lg]) lg = r;\n  if (lg != i) { swap(a[i], a[lg]); heapify(a, n, lg); }\n}\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  for (int i = n/2 - 1; i >= 0; i--) heapify(a, n, i);\n  for (int e = n - 1; e > 0; e--) { swap(a[0], a[e]); heapify(a, e, 0); }\n  for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\ndef heapify(sz, i):\n    lg, l, r = i, 2*i+1, 2*i+2\n    if l < sz and a[l] > a[lg]: lg = l\n    if r < sz and a[r] > a[lg]: lg = r\n    if lg != i:\n        a[i], a[lg] = a[lg], a[i]\n        heapify(sz, lg)\nfor i in range(n // 2 - 1, -1, -1): heapify(n, i)\nfor e in range(n - 1, 0, -1):\n    a[0], a[e] = a[e], a[0]\n    heapify(e, 0)\nprint(' '.join(map(str, a)))`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvoid heapSort(vector<int>& arr) {}`,
    python: `def heap_sort(arr: list[int]) -> None:\n    pass`,
    typescript: HEAP_SORT_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Unsorted', inputSummary: '5\n4 10 3 5 1', expectedOutput: '1 3 4 5 10' },
    { id: 'tc-2', label: 'Sorted', inputSummary: '3\n1 2 3', expectedOutput: '1 2 3' },
  ],
};
