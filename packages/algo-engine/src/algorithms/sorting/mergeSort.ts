import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const mergeSortSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(10),
});

type MergeSortInput = z.infer<typeof mergeSortSchema>;

const MERGE_SORT_CODE = `function mergeSort(arr: number[], l: number, r: number): void {
  if (l >= r) return;
  const mid = Math.floor((l + r) / 2);
  mergeSort(arr, l, mid);
  mergeSort(arr, mid + 1, r);
  merge(arr, l, mid, r);
}`;

function generateMergeSortTrace({ nums }: MergeSortInput): VisualizationTrace {
  const arr = [...nums];
  const frames: StepFrame[] = [];
  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 1,
    lineNumbers: { cpp: 19, python: 1, typescript: 1 },
    explanation: `Start Merge Sort on [${arr.join(', ')}].`,
    variables: { length: arr.length },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: {},
  });

  function merge(l: number, mid: number, r: number) {
    const left = arr.slice(l, mid + 1);
    const right = arr.slice(mid + 1, r + 1);
    let i = 0;
    let j = 0;
    let k = l;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 1, python: 6, typescript: 6 },
      explanation: `Merging sorted halves [${left.join(', ')}] and [${right.join(', ')}] into indices ${l}..${r}.`,
      variables: { l, mid, r },
      visualState: {
        kind: 'array',
        items: toItems(),
        pointers: [
          { name: 'l', index: l, color: 'cyan' },
          { name: 'r', index: r, color: 'violet' },
        ],
        range: { start: l, end: r, label: 'Merging' },
      },
      highlights: { comparing: Array.from({ length: r - l + 1 }, (_, idx) => `a-${l + idx}`) },
    });

    while (i < left.length && j < right.length) {
      if (left[i]! <= right[j]!) {
        arr[k] = left[i]!;
        i++;
      } else {
        arr[k] = right[j]!;
        j++;
      }
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 7, python: 9, typescript: 6 },
        explanation: `Placed ${arr[k]} at index ${k}.`,
        variables: { l, mid, r, k, placed: arr[k]! },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [{ name: 'k', index: k, color: 'blue' }],
          range: { start: l, end: r, label: 'Merging' },
        },
        highlights: { updated: [`a-${k}`] },
      });
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i]!;
      i++;
      k++;
    }
    while (j < right.length) {
      arr[k] = right[j]!;
      j++;
      k++;
    }

    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 16, python: 14, typescript: 6 },
      explanation: `Subarray [${l}..${r}] is now sorted: [${arr.slice(l, r + 1).join(', ')}].`,
      variables: { l, r },
      visualState: {
        kind: 'array',
        items: toItems(),
        pointers: [],
        range: { start: l, end: r, label: 'Sorted Segment' },
      },
      highlights: { done: Array.from({ length: r - l + 1 }, (_, idx) => `a-${l + idx}`) },
    });
  }

  function sort(l: number, r: number) {
    if (l >= r) return;
    const mid = Math.floor((l + r) / 2);
    sort(l, mid);
    sort(mid + 1, r);
    merge(l, mid, r);
  }

  sort(0, arr.length - 1);

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 20, python: 15, typescript: 7 },
    explanation: `Sorted array: [${arr.join(', ')}].`,
    variables: { sorted: arr.join(', ') },
    visualState: {
      kind: 'array',
      items: toItems(),
      pointers: [],
      resultSummary: `[${arr.join(', ')}]`,
    },
    highlights: { solutionPath: arr.map((_, i) => `a-${i}`) },
  });

  return { algorithmId: 'merge-sort', approachId: 'divide-conquer', frames, finalResult: `[${arr.join(', ')}]` };
}

export const mergeSortAlgorithm: AlgorithmDefinition<MergeSortInput> = {
  id: 'merge-sort',
  slug: 'merge-sort',
  title: 'Merge Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Divide & Conquer',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Recursion', 'Two Pointers'],
  shortDescription: 'Stable divide-and-conquer sort that recursively splits and merges sorted halves.',
  problemStatement: 'Given an unsorted integer array, sort it in ascending order using the Merge Sort algorithm.',
  inputFormat: 'Integer array nums of length n.',
  outputFormat: 'Sorted array in ascending order.',
  visualExplanation: 'The array is recursively halved down to singletons, then adjacent sorted segments [l..mid] and [mid+1..r] are merged in linear time.',
  examples: [
    { input: 'nums = [38, 27, 43, 3, 9, 82, 10]', output: '[3, 9, 10, 27, 38, 43, 82]', explanation: 'Recursively splits into singletons and merges in sorted order.' },
    { input: 'nums = [9, 7, 5, 3, 1]', output: '[1, 3, 5, 7, 9]', explanation: 'Reverse-sorted elements are merged pairwise up to full sorted order.' },
  ],
  constraints: ['2 <= nums.length <= 10 (visualization limit)'],
  intuition: ['Splitting in half creates log(n) recursion levels; each level merges n total elements.'],
  keyTakeaways: ['Guaranteed O(n log n) worst-case time and stable ordering.'],
  edgeCases: [{ label: 'Reverse order', input: '[9, 7, 5, 3, 1]', expected: '[1, 3, 5, 7, 9]' }],
  commonMistakes: ['Using <= vs < during merge (<= preserves stability).'],
  interviewFollowUps: ['How can Merge Sort be used to count array inversions in O(n log n)?'],
  defaultInput: { nums: [38, 27, 43, 3, 9, 82, 10] },
  rawDefaultInputs: { nums: '38, 27, 43, 3, 9, 82, 10' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '38, 27, 43, 3, 9, 82, 10', type: 'number-array' }],
  inputSchema: mergeSortSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 2, 10);
    if (!nums) return { success: false, error: 'Array must contain 2–10 comma-separated integers.' };
    const parsed = mergeSortSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'divide-conquer',
      name: 'Top-Down Divide & Conquer',
      tier: 'optimal',
      description: 'Splits recursively at midpoint and merges two sorted subarrays.',
      intuition: 'Two sorted arrays can be merged in O(n) using two pointers.',
      pseudocode: `mergeSort(arr, l, r):\n  if l >= r: return\n  mid = (l + r) / 2\n  mergeSort(arr, l, mid)\n  mergeSort(arr, mid+1, r)\n  merge(arr, l, mid, r)`,
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'log n recursion depth with linear temporary merge arrays.',
      codeLanguage: 'typescript',
      displayCode: MERGE_SORT_CODE,
      generateTrace: generateMergeSortTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `void mergeRange(vector<int>& arr, int l, int mid, int r) {
    vector<int> left(arr.begin() + l, arr.begin() + mid + 1);
    vector<int> right(arr.begin() + mid + 1, arr.begin() + r + 1);
    size_t i = 0, j = 0;
    int k = l;
    while (i < left.size() && j < right.size()) {
        arr[k++] = (left[i] <= right[j]) ? left[i++] : right[j++];
    }
    while (i < left.size()) arr[k++] = left[i++];
    while (j < right.size()) arr[k++] = right[j++];
}
void mergeSortHelper(vector<int>& arr, int l, int r) {
    if (l >= r) return;
    int mid = l + (r - l) / 2;
    mergeSortHelper(arr, l, mid);
    mergeSortHelper(arr, mid + 1, r);
    mergeRange(arr, l, mid, r);
}
vector<int> mergeSort(vector<int> arr) {
    if (!arr.empty()) mergeSortHelper(arr, 0, static_cast<int>(arr.size()) - 1);
    return arr;
}`,
    python: `def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    res, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    res.extend(left[i:])
    res.extend(right[j:])
    return res`,
  },
  starterCode: {
    cpp: `vector<int> mergeSort(vector<int> arr) {\n    return arr;\n}`,
    python: `def merge_sort(arr: list[int]) -> list[int]:\n    return arr`,
    typescript: `function mergeSort(nums: number[]): number[] {\n  return nums;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Unsorted', inputSummary: '[38,27,43,3,9,82,10]', expectedOutput: '[3,9,10,27,38,43,82]' },
    { id: 'tc-2', label: 'Reverse', inputSummary: '[9,7,5,3,1]', expectedOutput: '[1,3,5,7,9]' },
  ],
};
