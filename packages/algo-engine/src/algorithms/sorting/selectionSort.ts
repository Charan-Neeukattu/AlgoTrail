import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const sortSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(10),
});

type SortInput = z.infer<typeof sortSchema>;

const SELECTION_CODE = `function selectionSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
  }
  return arr;
}`;

function generateSelectionTrace({ nums }: SortInput): VisualizationTrace {
  const arr = [...nums];
  const n = arr.length;
  const frames: StepFrame[] = [];
  const doneIds: string[] = [];

  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 2,
    lineNumbers: { cpp: 2, python: 2, typescript: 2 },
    explanation: `Start Selection Sort on [${arr.join(', ')}].`,
    variables: { n, i: 0, minIdx: 0 },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: {},
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 6, python: 7, typescript: 6 },
        explanation: `Scan j=${j} (${arr[j]}) vs current min arr[${minIdx}] (${arr[minIdx]}).`,
        variables: { i, j, minIdx, minVal: arr[minIdx]! },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [
            { name: 'i', index: i, color: 'cyan' },
            { name: 'min', index: minIdx, color: 'amber' },
            { name: 'j', index: j, color: 'violet' },
          ],
        },
        highlights: { active: [`a-${minIdx}`], comparing: [`a-${j}`], done: [...doneIds] },
      });

      if (arr[j]! < arr[minIdx]!) {
        minIdx = j;
      }
    }

    if (minIdx !== i) {
      const tmp = arr[i]!;
      arr[i] = arr[minIdx]!;
      arr[minIdx] = tmp;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 9,
        lineNumbers: { cpp: 8, python: 9, typescript: 9 },
        explanation: `Swap minimum ${arr[i]} into position i=${i}.`,
        variables: { i, minIdx, placed: arr[i]! },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [{ name: 'i', index: i, color: 'emerald' }],
        },
        highlights: { updated: [`a-${i}`, `a-${minIdx}`], done: [...doneIds] },
      });
    }
    doneIds.push(`a-${i}`);
  }

  doneIds.push(`a-${n - 1}`);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 10, python: 10, typescript: 12 },
    explanation: `Selection Sort complete: [${arr.join(', ')}].`,
    variables: { sorted: arr.join(', ') },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
    highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'selection-sort', approachId: 'standard', frames, finalResult: `[${arr.join(', ')}]` };
}

export const selectionSortAlgorithm: AlgorithmDefinition<SortInput> = {
  id: 'selection-sort',
  slug: 'selection-sort',
  title: 'Selection Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'In-Place Selection Sort',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays'],
  shortDescription: 'Select the minimum element from the unsorted suffix and swap it into place.',
  problemStatement: 'Sort an integer array in ascending order by repeatedly finding the smallest remaining element and swapping it to the front of the unsorted region.',
  inputFormat: 'Integer array nums of length n.',
  outputFormat: 'Sorted array in ascending order.',
  visualExplanation: 'Pointer i marks the boundary between the sorted prefix and unsorted suffix; min tracks the smallest value found during scan j.',
  examples: [
    { input: 'nums = [64, 25, 12, 22, 11]', output: '[11, 12, 22, 25, 64]', explanation: 'Each pass places the next smallest element.' },
    { input: 'nums = [3, 1, 3, 2]', output: '[1, 2, 3, 3]', explanation: 'Selects minimum from unsorted suffix even with duplicates.' },
  ],
  constraints: ['2 <= nums.length <= 10 (visualization limit)'],
  intuition: ['Maintains a growing sorted prefix at index 0..i-1 using at most O(n) swaps total.'],
  keyTakeaways: ['Minimizes writes/swaps (at most n-1 swaps), but is not stable and always takes O(n²) comparisons.'],
  edgeCases: [{ label: 'Duplicates', input: '[3, 1, 3, 2]', expected: '[1, 2, 3, 3]' }],
  commonMistakes: ['Assuming Selection Sort is stable (long-range swaps can reorder equal elements).'],
  interviewFollowUps: ['Why does Selection Sort make fewer writes than Bubble Sort?'],
  defaultInput: { nums: [64, 25, 12, 22, 11] },
  rawDefaultInputs: { nums: '64, 25, 12, 22, 11' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '64, 25, 12, 22, 11', type: 'number-array' }],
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
      id: 'standard',
      name: 'In-Place Selection Sort',
      tier: 'optimal',
      description: 'Scans the unsorted suffix to find the minimum index and swaps once per pass.',
      intuition: 'Select the global minimum of the remaining elements at each step.',
      pseudocode: `for i from 0 to n-2:\n  minIdx = i\n  for j from i+1 to n-1:\n    if arr[j] < arr[minIdx]: minIdx = j\n  swap(arr[i], arr[minIdx])`,
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Always performs n(n-1)/2 comparisons regardless of initial order.',
      codeLanguage: 'typescript',
      displayCode: SELECTION_CODE,
      generateTrace: generateSelectionTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> selectionSort(vector<int> arr) {
    int n = static_cast<int>(arr.size());
    for (int i = 0; i < n - 1; ++i) {
        int minIdx = i;
        for (int j = i + 1; j < n; ++j) {
            if (arr[j] < arr[minIdx]) minIdx = j;
        }
        swap(arr[i], arr[minIdx]);
    }
    return arr;
}`,
    python: `def selection_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    n = len(a)
    for i in range(n - 1):
        min_idx = i
        for j in range(i + 1, n):
            if a[j] < a[min_idx]:
                min_idx = j
        a[i], a[min_idx] = a[min_idx], a[i]
    return a`,
  },
  starterCode: {
    cpp: `vector<int> selectionSort(vector<int> arr) {\n    return arr;\n}`,
    python: `def selection_sort(arr: list[int]) -> list[int]:\n    return arr`,
    typescript: `function selectionSort(arr: number[]): number[] {\n  return arr;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[64,25,12,22,11]', expectedOutput: '[11,12,22,25,64]' },
    { id: 'tc-2', label: 'Duplicates', inputSummary: '[3,1,3,2]', expectedOutput: '[1,2,3,3]' },
  ],
};
