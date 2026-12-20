import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const sortSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(10),
});

type SortInput = z.infer<typeof sortSchema>;

const BUBBLE_CODE = `function bubbleSort(arr: number[]): number[] {
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}`;

function generateBubbleTrace({ nums }: SortInput): VisualizationTrace {
  const arr = [...nums];
  const n = arr.length;
  const frames: StepFrame[] = [];
  const doneIds: string[] = [];

  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 2,
    lineNumbers: { cpp: 2, python: 2, typescript: 2 },
    explanation: `Start Bubble Sort on [${arr.join(', ')}].`,
    variables: { n, i: 0, j: 0, swapped: false },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: {},
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 6, python: 6, typescript: 6 },
        explanation: `Compare arr[${j}] (${arr[j]}) and arr[${j + 1}] (${arr[j + 1]}).`,
        variables: { i, j, 'arr[j]': arr[j]!, 'arr[j+1]': arr[j + 1]!, swapped },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [
            { name: 'j', index: j, color: 'cyan' },
            { name: 'j+1', index: j + 1, color: 'violet' },
          ],
        },
        highlights: { comparing: [`a-${j}`, `a-${j + 1}`], done: [...doneIds] },
      });

      if (arr[j]! > arr[j + 1]!) {
        const tmp = arr[j]!;
        arr[j] = arr[j + 1]!;
        arr[j + 1] = tmp;
        swapped = true;
        frames.push({
          stepIndex: frames.length,
          lineNumber: 7,
          lineNumbers: { cpp: 7, python: 7, typescript: 7 },
          explanation: `Swapped ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} > ${arr[j]}.`,
          variables: { i, j, swapped: true },
          visualState: {
            kind: 'array',
            items: toItems(),
            pointers: [
              { name: 'j', index: j, color: 'blue' },
              { name: 'j+1', index: j + 1, color: 'blue' },
            ],
          },
          highlights: { updated: [`a-${j}`, `a-${j + 1}`], done: [...doneIds] },
        });
      }
    }

    doneIds.push(`a-${n - 1 - i}`);
    if (!swapped) {
      for (let k = 0; k < n - 1 - i; k++) doneIds.push(`a-${k}`);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 11,
        lineNumbers: { cpp: 11, python: 10, typescript: 11 },
        explanation: `No swaps in pass ${i + 1} — array is already sorted! Early exit.`,
        variables: { i, swapped: false },
        visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
        highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
      });
      return { algorithmId: 'bubble-sort', approachId: 'early-exit', frames, finalResult: `[${arr.join(', ')}]` };
    }
  }

  doneIds.push('a-0');
  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 13, python: 11, typescript: 13 },
    explanation: `Bubble Sort complete: [${arr.join(', ')}].`,
    variables: { sorted: arr.join(', ') },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
    highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'bubble-sort', approachId: 'early-exit', frames, finalResult: `[${arr.join(', ')}]` };
}

export const bubbleSortAlgorithm: AlgorithmDefinition<SortInput> = {
  id: 'bubble-sort',
  slug: 'bubble-sort',
  title: 'Bubble Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Comparison Exchange Sort',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays', 'Nested Loops'],
  shortDescription: 'Repeatedly swap adjacent out-of-order elements so the largest values bubble to the end.',
  problemStatement: 'Given an integer array nums, sort it in ascending order by repeatedly comparing adjacent pairs and swapping them if they are out of order.',
  inputFormat: 'An integer array nums of length n.',
  outputFormat: 'The sorted array in ascending order.',
  visualExplanation: 'Each pass compares adjacent pairs (j, j+1). After pass i, the largest remaining element settles into its final position at index n - 1 - i.',
  examples: [
    { input: 'nums = [5, 1, 4, 2, 8]', output: '[1, 2, 4, 5, 8]', explanation: 'Adjacent swaps bubble 8, then 5, then 4 into place.' },
    { input: 'nums = [1, 2, 3, 4]', output: '[1, 2, 3, 4]', explanation: 'Early-exit flag stops after 1 pass with 0 swaps.' },
  ],
  constraints: ['2 <= nums.length <= 10 (visualization limit)'],
  intuition: [
    'Comparing adjacent elements pushes the maximum unsorted element to the right boundary each pass.',
    'Tracking a swapped flag enables O(n) best-case exit when the input is already sorted.',
  ],
  keyTakeaways: ['Stable, in-place O(1) space, O(n²) worst/average time, O(n) best time with early exit.'],
  edgeCases: [
    { label: 'Already sorted', input: '[1, 2, 3, 4]', expected: '[1, 2, 3, 4]' },
    { label: 'Reverse sorted', input: '[5, 4, 3, 2, 1]', expected: '[1, 2, 3, 4, 5]' },
  ],
  commonMistakes: ['Forgetting `- i` in the inner loop bound, re-checking already sorted tail elements.'],
  interviewFollowUps: ['Why is Bubble Sort stable?', 'When does early-exit optimization turn O(n²) into O(n)?'],
  defaultInput: { nums: [5, 1, 4, 2, 8] },
  rawDefaultInputs: { nums: '5, 1, 4, 2, 8' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '5, 1, 4, 2, 8', type: 'number-array' }],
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
      id: 'early-exit',
      name: 'Early-Exit Bubble Sort',
      tier: 'optimal',
      description: 'Stops immediately if a full pass performs zero swaps.',
      intuition: 'If no adjacent inversions exist in a pass, the entire array is sorted.',
      pseudocode: `for i from 0 to n-2:\n  swapped = false\n  for j from 0 to n-2-i:\n    if arr[j] > arr[j+1]: swap; swapped = true\n  if not swapped: break`,
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(n²) worst/average, O(n) best case on sorted input; sorts in-place.',
      codeLanguage: 'typescript',
      displayCode: BUBBLE_CODE,
      generateTrace: generateBubbleTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> bubbleSort(vector<int> arr) {
    int n = static_cast<int>(arr.size());
    for (int i = 0; i < n - 1; ++i) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; ++j) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
    return arr;
}`,
    python: `def bubble_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a`,
  },
  starterCode: {
    cpp: `vector<int> bubbleSort(vector<int> arr) {\n    return arr;\n}`,
    python: `def bubble_sort(arr: list[int]) -> list[int]:\n    return arr`,
    typescript: `function bubbleSort(arr: number[]): number[] {\n  return arr;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Mixed', inputSummary: '[5,1,4,2,8]', expectedOutput: '[1,2,4,5,8]' },
    { id: 'tc-2', label: 'Already Sorted', inputSummary: '[1,2,3]', expectedOutput: '[1,2,3]' },
  ],
};
