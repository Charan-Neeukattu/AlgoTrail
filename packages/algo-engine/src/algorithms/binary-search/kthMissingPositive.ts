import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const kthSchema = z.object({
  arr: z.array(z.number().int().min(1).max(100)).min(1).max(12),
  k: z.number().int().min(1).max(50),
});

type KthInput = z.infer<typeof kthSchema>;

const KTH_CODE = `function findKthPositive(arr: number[], k: number): number {
  let low = 0, high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const missing = arr[mid] - (mid + 1);
    if (missing < k) low = mid + 1;
    else high = mid - 1;
  }
  return low + k;
}`;

function generateKthTrace({ arr, k }: KthInput): VisualizationTrace {
  const sorted = [...arr].sort((a, b) => a - b);
  const items = sorted.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = sorted.length - 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Find ${k}-th missing positive integer from [${sorted.join(', ')}].`,
      variables: { low, high, k },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const missing = sorted[mid]! - (mid + 1);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 5, typescript: 5 },
      explanation: `At mid=${mid} (val=${sorted[mid]}), missing count = ${sorted[mid]} - ${mid + 1} = ${missing} (target k=${k}).`,
      variables: { low, high, mid, missing, k },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'cyan' },
          { name: 'mid', index: mid, color: 'blue' },
          { name: 'high', index: high, color: 'violet' },
        ],
      },
      highlights: { active: [`a-${mid}`] },
    });
    if (missing < k) low = mid + 1;
    else high = mid - 1;
  }

  const ans = low + k;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 8, python: 9, typescript: 9 },
    explanation: `Answer is low + k = ${low} + ${k} = ${ans}.`,
    variables: { low, k, result: ans },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `${k}-th Missing = ${ans}` },
    highlights: {},
  });

  return { algorithmId: 'kth-missing-positive', approachId: 'index-offset-bs', frames, finalResult: String(ans) };
}

export const kthMissingAlgorithm: AlgorithmDefinition<KthInput> = {
  id: 'kth-missing-positive',
  slug: 'kth-missing-positive-number',
  title: 'Kth Missing Positive Number',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Index-Offset Invariant',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Find the k-th positive integer missing from a strictly increasing array in O(log n).',
  problemStatement: 'Given a strictly increasing array of positive integers arr and an integer k, return the k-th positive integer missing from arr.',
  inputFormat: 'Strictly increasing positive integer array arr and positive integer k.',
  outputFormat: 'The k-th missing positive integer.',
  visualExplanation: 'At index mid, the number of missing positives before arr[mid] is arr[mid] - (mid + 1), which increases monotonically.',
  examples: [
    { input: 'arr = [2, 3, 4, 7, 11], k = 5', output: '9', explanation: 'Missing positives: [1, 5, 6, 8, 9, ...]; 5th is 9.' },
    { input: 'arr = [5, 6, 7], k = 2', output: '2', explanation: 'Missing positives before 5 are [1, 2, ...]; 2nd is 2.' },
  ],
  constraints: ['1 <= arr.length <= 12', '1 <= k <= 50'],
  intuition: ['Since arr[mid] - (mid + 1) is non-decreasing, binary search finds the exact insertion boundary `low`, and the answer is `low + k`.'],
  keyTakeaways: ['Closed-form `low + k` avoids edge cases at index 0 or beyond array end.'],
  edgeCases: [{ label: 'Missing before first', input: 'arr=[5,6,7], k=2', expected: '2' }],
  commonMistakes: ['Writing `arr[high] + ...` which crashes when high == -1.'],
  interviewFollowUps: ['How would you solve this if the array were unsorted?'],
  defaultInput: { arr: [2, 3, 4, 7, 11], k: 5 },
  rawDefaultInputs: { arr: '2, 3, 4, 7, 11', k: '5' },
  inputFields: [
    { key: 'arr', label: 'Sorted Positive Array', placeholder: '2, 3, 4, 7, 11', type: 'number-array' },
    { key: 'k', label: 'k', placeholder: '5', type: 'number' },
  ],
  inputSchema: kthSchema,
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.arr ?? '', 1, 12);
    const k = Number(raw.k?.trim());
    if (!arr) return { success: false, error: 'Array must contain 1–12 integers.' };
    if (Number.isNaN(k)) return { success: false, error: 'k must be an integer.' };
    const parsed = kthSchema.safeParse({ arr, k });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'index-offset-bs',
      name: 'Index-Offset Binary Search (Optimal)',
      tier: 'optimal',
      description: 'Uses missing(mid) = arr[mid] - (mid + 1) to binary search.',
      intuition: 'missing(i) is monotonic in i.',
      pseudocode: `low = 0, high = n - 1\nwhile low <= high:\n  mid = (low + high) / 2\n  if arr[mid] - (mid + 1) < k: low = mid + 1\n  else: high = mid - 1\nreturn low + k`,
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Logarithmic search over array indices.',
      codeLanguage: 'typescript',
      displayCode: KTH_CODE,
      generateTrace: generateKthTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int findKthPositive(const vector<int>& arr, int k) {
    int low = 0, high = static_cast<int>(arr.size()) - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] - (mid + 1) < k) low = mid + 1;
        else high = mid - 1;
    }
    return low + k;
}`,
    python: `def find_kth_positive(arr: list[int], k: int) -> int:
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if arr[mid] - (mid + 1) < k:
            low = mid + 1
        else:
            high = mid - 1
    return low + k`,
  },
  starterCode: {
    cpp: `int findKthPositive(vector<int>& arr, int k) {\n    return 0;\n}`,
    python: `def find_kth_positive(arr: list[int], k: int) -> int:\n    return 0`,
    typescript: `function findKthPositive(arr: number[], k: number): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'arr=[2,3,4,7,11], k=5', expectedOutput: '9' },
    { id: 'tc-2', label: 'Before First', inputSummary: 'arr=[5,6,7], k=2', expectedOutput: '2' },
  ],
};
