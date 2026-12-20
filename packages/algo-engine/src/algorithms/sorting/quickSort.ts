import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const sortSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(10),
});

type SortInput = z.infer<typeof sortSchema>;

const QUICK_SORT_CODE = `function quickSort(arr: number[], low: number, high: number): void {
  if (low >= high) return;
  const p = partition(arr, low, high);
  quickSort(arr, low, p - 1);
  quickSort(arr, p + 1, high);
}

function partition(arr: number[], low: number, high: number): number {
  const pivot = arr[high];
  let i = low - 1;
  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}`;

function generateQuickSortTrace({ nums }: SortInput): VisualizationTrace {
  const arr = [...nums];
  const frames: StepFrame[] = [];
  const doneIds = new Set<string>();
  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 1,
    lineNumbers: { cpp: 15, python: 2, typescript: 1 },
    explanation: `Start Quick Sort (Lomuto partition) on [${arr.join(', ')}].`,
    variables: { length: arr.length },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: {},
  });

  function partition(low: number, high: number): number {
    const pivot = arr[high]!;
    let i = low - 1;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 2, python: 6, typescript: 9 },
      explanation: `Partition [${low}..${high}] using pivot arr[${high}] = ${pivot}.`,
      variables: { low, high, pivot, i },
      visualState: {
        kind: 'array',
        items: toItems(),
        pointers: [{ name: 'pivot', index: high, color: 'amber' }],
        range: { start: low, end: high, label: `Pivot = ${pivot}` },
      },
      highlights: { active: [`a-${high}`], done: Array.from(doneIds) },
    });

    for (let j = low; j < high; j++) {
      if (arr[j]! <= pivot) {
        i++;
        const tmp = arr[i]!;
        arr[i] = arr[j]!;
        arr[j] = tmp;
        frames.push({
          stepIndex: frames.length,
          lineNumber: 14,
          lineNumbers: { cpp: 4, python: 11, typescript: 14 },
          explanation: `arr[${j}] (${arr[i]}) <= pivot (${pivot}): increment i to ${i} and swap.`,
          variables: { low, high, pivot, i, j },
          visualState: {
            kind: 'array',
            items: toItems(),
            pointers: [
              { name: 'i', index: i, color: 'cyan' },
              { name: 'j', index: j, color: 'violet' },
              { name: 'pivot', index: high, color: 'amber' },
            ],
            range: { start: low, end: high, label: `Pivot = ${pivot}` },
          },
          highlights: { updated: [`a-${i}`, `a-${j}`], active: [`a-${high}`], done: Array.from(doneIds) },
        });
      }
    }

    const tmp = arr[i + 1]!;
    arr[i + 1] = arr[high]!;
    arr[high] = tmp;
    const pIdx = i + 1;
    doneIds.add(`a-${pIdx}`);

    frames.push({
      stepIndex: frames.length,
      lineNumber: 17,
      lineNumbers: { cpp: 6, python: 12, typescript: 17 },
      explanation: `Placed pivot ${pivot} at final sorted index ${pIdx}.`,
      variables: { pivotIndex: pIdx, pivot },
      visualState: {
        kind: 'array',
        items: toItems(),
        pointers: [{ name: 'p', index: pIdx, color: 'emerald' }],
      },
      highlights: { updated: [`a-${pIdx}`], done: Array.from(doneIds) },
    });

    return pIdx;
  }

  function sort(low: number, high: number) {
    if (low >= high) {
      if (low === high) doneIds.add(`a-${low}`);
      return;
    }
    const p = partition(low, high);
    sort(low, p - 1);
    sort(p + 1, high);
  }

  sort(0, arr.length - 1);

  frames.push({
    stepIndex: frames.length,
    lineNumber: 5,
    lineNumbers: { cpp: 16, python: 17, typescript: 5 },
    explanation: `Quick Sort complete: [${arr.join(', ')}].`,
    variables: { sorted: arr.join(', ') },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
    highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'quick-sort', approachId: 'lomuto', frames, finalResult: `[${arr.join(', ')}]` };
}

export const quickSortAlgorithm: AlgorithmDefinition<SortInput> = {
  id: 'quick-sort',
  slug: 'quick-sort',
  title: 'Quick Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Divide & Conquer Partitioning',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Recursion', 'Two Pointers'],
  shortDescription: 'Partition elements around a pivot so smaller values move left and larger values move right.',
  problemStatement: 'Sort an integer array in ascending order using Quick Sort with Lomuto partitioning.',
  inputFormat: 'Integer array nums of length n.',
  outputFormat: 'Sorted array in ascending order.',
  visualExplanation: 'Each partition places the chosen pivot at its exact final index, then recurses on the left and right subarrays.',
  examples: [
    { input: 'nums = [10, 7, 8, 9, 1, 5]', output: '[1, 5, 7, 8, 9, 10]', explanation: 'Pivots partition the array recursively.' },
    { input: 'nums = [4, 2, 6, 1]', output: '[1, 2, 4, 6]', explanation: 'Partitioning around 1 places it at index 0.' },
  ],
  constraints: ['2 <= nums.length <= 10 (visualization limit)'],
  intuition: ['Once a pivot is partitioned, it never moves again; average depth is O(log n).'],
  keyTakeaways: ['O(n log n) average time, O(1) auxiliary array space (O(log n) stack), unstable.'],
  edgeCases: [{ label: 'Already sorted', input: '[1, 2, 3, 4, 5]', expected: '[1, 2, 3, 4, 5]' }],
  commonMistakes: ['Picking the last element on already-sorted input without randomization leads to O(n²) worst case.'],
  interviewFollowUps: ['How does randomized pivot selection or Hoare partition improve Quick Sort?'],
  defaultInput: { nums: [10, 7, 8, 9, 1, 5] },
  rawDefaultInputs: { nums: '10, 7, 8, 9, 1, 5' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '10, 7, 8, 9, 1, 5', type: 'number-array' }],
  inputSchema: sortSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 2, 10);
    if (!nums) return { success: false, error: 'Array must contain 2–10 comma-separated integers.' };
    const parsed = sortSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'lomuto',
      name: 'Lomuto Partition Quick Sort',
      tier: 'optimal',
      description: 'Partitions [low..high] around arr[high] and recurses on both sides.',
      intuition: 'Maintain boundary i where all elements <= pivot sit in [low..i].',
      pseudocode: `partition(arr, low, high):\n  pivot = arr[high]; i = low - 1\n  for j from low to high-1:\n    if arr[j] <= pivot: i++; swap(arr[i], arr[j])\n  swap(arr[i+1], arr[high]); return i+1`,
      timeComplexity: 'O(n log n) avg',
      spaceComplexity: 'O(log n)',
      complexityExplanation: 'O(n log n) expected time; O(n²) worst case on adversarial pivot choices.',
      codeLanguage: 'typescript',
      displayCode: QUICK_SORT_CODE,
      generateTrace: generateQuickSortTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int partitionArr(vector<int>& arr, int low, int high) {
    int pivot = arr[high], i = low - 1;
    for (int j = low; j < high; ++j) {
        if (arr[j] <= pivot) swap(arr[++i], arr[j]);
    }
    swap(arr[i + 1], arr[high]);
    return i + 1;
}
void quickSortHelper(vector<int>& arr, int low, int high) {
    if (low >= high) return;
    int p = partitionArr(arr, low, high);
    quickSortHelper(arr, low, p - 1);
    quickSortHelper(arr, p + 1, high);
}
vector<int> quickSort(vector<int> arr) {
    if (!arr.empty()) quickSortHelper(arr, 0, static_cast<int>(arr.size()) - 1);
    return arr;
}`,
    python: `def quick_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    def sort(low: int, high: int) -> None:
        if low >= high:
            return
        pivot = a[high]
        i = low - 1
        for j in range(low, high):
            if a[j] <= pivot:
                i += 1
                a[i], a[j] = a[j], a[i]
        a[i + 1], a[high] = a[high], a[i + 1]
        p = i + 1
        sort(low, p - 1)
        sort(p + 1, high)
    sort(0, len(a) - 1)
    return a`,
  },
  starterCode: {
    cpp: `vector<int> quickSort(vector<int> arr) {\n    return arr;\n}`,
    python: `def quick_sort(arr: list[int]) -> list[int]:\n    return arr`,
    typescript: `function quickSort(arr: number[]): number[] {\n  return arr;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[10,7,8,9,1,5]', expectedOutput: '[1,5,7,8,9,10]' },
    { id: 'tc-2', label: 'Small', inputSummary: '[4,2,6,1]', expectedOutput: '[1,2,4,6]' },
  ],
};
