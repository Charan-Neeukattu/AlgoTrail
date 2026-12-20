import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const sortSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(10),
});

type SortInput = z.infer<typeof sortSchema>;

const INSERTION_CODE = `function insertionSort(arr: number[]): number[] {
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}`;

function generateInsertionTrace({ nums }: SortInput): VisualizationTrace {
  const arr = [...nums];
  const n = arr.length;
  const frames: StepFrame[] = [];
  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 1,
    lineNumbers: { cpp: 2, python: 2, typescript: 1 },
    explanation: `Start Insertion Sort on [${arr.join(', ')}]. Element at index 0 is trivially sorted.`,
    variables: { n, i: 1 },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: { done: ['a-0'] },
  });

  for (let i = 1; i < n; i++) {
    const key = arr[i]!;
    let j = i - 1;
    const sortedPrefix = Array.from({ length: i }, (_, k) => `a-${k}`);

    frames.push({
      stepIndex: frames.length,
      lineNumber: 3,
      lineNumbers: { cpp: 4, python: 4, typescript: 3 },
      explanation: `Pick key = arr[${i}] = ${key} to insert into sorted prefix [0..${i - 1}].`,
      variables: { i, key, j },
      visualState: {
        kind: 'array',
        items: toItems(),
        pointers: [
          { name: 'i', index: i, color: 'amber' },
          { name: 'j', index: j, color: 'cyan' },
        ],
      },
      highlights: { active: [`a-${i}`], done: sortedPrefix },
    });

    while (j >= 0 && arr[j]! > key) {
      arr[j + 1] = arr[j]!;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 7, python: 7, typescript: 6 },
        explanation: `arr[${j}] (${arr[j]}) > ${key}: shift ${arr[j]} right to index ${j + 1}.`,
        variables: { i, key, j, shifted: arr[j]! },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [{ name: 'j', index: j, color: 'violet' }],
        },
        highlights: { updated: [`a-${j + 1}`], done: sortedPrefix },
      });
      j--;
    }

    arr[j + 1] = key;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 10, python: 9, typescript: 9 },
      explanation: `Inserted key ${key} at index ${j + 1}.`,
      variables: { i, key, insertedAt: j + 1 },
      visualState: {
        kind: 'array',
        items: toItems(),
        pointers: [{ name: 'placed', index: j + 1, color: 'emerald' }],
      },
      highlights: { updated: [`a-${j + 1}`], done: Array.from({ length: i + 1 }, (_, k) => `a-${k}`) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 12, python: 10, typescript: 11 },
    explanation: `Insertion Sort complete: [${arr.join(', ')}].`,
    variables: { sorted: arr.join(', ') },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
    highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'insertion-sort', approachId: 'standard', frames, finalResult: `[${arr.join(', ')}]` };
}

export const insertionSortAlgorithm: AlgorithmDefinition<SortInput> = {
  id: 'insertion-sort',
  slug: 'insertion-sort',
  title: 'Insertion Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Incremental Sort',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays'],
  shortDescription: 'Build a sorted prefix one element at a time by shifting larger items right.',
  problemStatement: 'Sort an integer array in ascending order by inserting each element arr[i] into its proper position within the already-sorted prefix arr[0..i-1].',
  inputFormat: 'Integer array nums of length n.',
  outputFormat: 'Sorted array in ascending order.',
  visualExplanation: 'Key arr[i] is extracted while elements larger than key in the sorted prefix shift right until the insertion slot opens.',
  examples: [
    { input: 'nums = [12, 11, 13, 5, 6]', output: '[5, 6, 11, 12, 13]', explanation: 'Each card is inserted into the sorted left hand.' },
    { input: 'nums = [1, 2, 3, 4]', output: '[1, 2, 3, 4]', explanation: 'No shifts occur when the array is already sorted.' },
  ],
  constraints: ['2 <= nums.length <= 10 (visualization limit)'],
  intuition: ['Works like sorting playing cards in your hand; fast on nearly-sorted or small arrays.'],
  keyTakeaways: ['Stable, in-place, O(n) best-case on sorted input; used inside Timsort and Introsort for small partitions.'],
  edgeCases: [{ label: 'Already sorted', input: '[1, 2, 3, 4]', expected: '[1, 2, 3, 4]' }],
  commonMistakes: ['Overwriting arr[i] during shifts without saving key first.'],
  interviewFollowUps: ['Why do hybrid sorts like Timsort switch to Insertion Sort for small subarrays?'],
  defaultInput: { nums: [12, 11, 13, 5, 6] },
  rawDefaultInputs: { nums: '12, 11, 13, 5, 6' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '12, 11, 13, 5, 6', type: 'number-array' }],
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
      name: 'Shift-Based Insertion Sort',
      tier: 'optimal',
      description: 'Shifts larger elements right rather than swapping repeatedly.',
      intuition: 'Maintain sorted invariant on arr[0..i-1] at each step.',
      pseudocode: `for i from 1 to n-1:\n  key = arr[i]; j = i - 1\n  while j >= 0 and arr[j] > key:\n    arr[j+1] = arr[j]; j--\n  arr[j+1] = key`,
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(n) on nearly-sorted arrays, O(n²) worst case on reverse-sorted arrays.',
      codeLanguage: 'typescript',
      displayCode: INSERTION_CODE,
      generateTrace: generateInsertionTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> insertionSort(vector<int> arr) {
    int n = static_cast<int>(arr.size());
    for (int i = 1; i < n; ++i) {
        int key = arr[i];
        int j = i - 1;
        while (j >= 0 && arr[j] > key) {
            arr[j + 1] = arr[j];
            --j;
        }
        arr[j + 1] = key;
    }
    return arr;
}`,
    python: `def insertion_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a`,
  },
  starterCode: {
    cpp: `vector<int> insertionSort(vector<int> arr) {\n    return arr;\n}`,
    python: `def insertion_sort(arr: list[int]) -> list[int]:\n    return arr`,
    typescript: `function insertionSort(arr: number[]): number[] {\n  return arr;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[12,11,13,5,6]', expectedOutput: '[5,6,11,12,13]' },
    { id: 'tc-2', label: 'Sorted', inputSummary: '[1,2,3,4]', expectedOutput: '[1,2,3,4]' },
  ],
};
