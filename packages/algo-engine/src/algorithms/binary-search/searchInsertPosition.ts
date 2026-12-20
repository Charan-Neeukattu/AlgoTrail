import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const insertSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(12),
  target: z.number().int().min(-1000).max(1000),
});

type InsertInput = z.infer<typeof insertSchema>;

const INSERT_CODE = `function searchInsert(nums: number[], target: number): number {
  let low = 0, high = nums.length - 1, ans = nums.length;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (nums[mid] >= target) {
      ans = mid;
      high = mid - 1;
    } else low = mid + 1;
  }
  return ans;
}`;

function generateInsertTrace({ nums, target }: InsertInput): VisualizationTrace {
  const arr = [...nums].sort((a, b) => a - b);
  const items = arr.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = arr.length - 1;
  let ans = arr.length;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Sorted array [${arr.join(', ')}], target=${target}. Default insert index ans=${ans}.`,
      variables: { low, high, ans, target },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const ge = arr[mid]! >= target;
    if (ge) ans = mid;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ge ? 6 : 8,
      lineNumbers: ge ? { cpp: 8, python: 6, typescript: 6 } : { cpp: 8, python: 7, typescript: 8 },
      eventType: 'compare',
      explanation: `mid=${mid} (val=${arr[mid]}): ${ge ? `>= ${target} → candidate ans=${mid}, high=${mid - 1}` : `< ${target} → low=${mid + 1}`}.`,
      variables: { low, mid, high, val: arr[mid]!, ans },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'low', index: low, color: 'blue' },
          { name: 'mid', index: mid, color: 'cyan' },
          { name: 'high', index: high, color: 'violet' },
        ],
      },
      highlights: ge ? { done: [`a-${mid}`] } : { comparing: [`a-${mid}`] },
    });
    if (ge) high = mid - 1;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 9, python: 8, typescript: 10 },
    eventType: 'complete',
    explanation: `Search / insert position for ${target} is index ${ans}.`,
    variables: { insertIndex: ans },
    visualState: {
      kind: 'array',
      items,
      pointers: ans < arr.length ? [{ name: 'ans', index: ans, color: 'emerald' }] : [],
      resultSummary: `Index = ${ans}`,
    },
    highlights: ans < arr.length ? { solutionPath: [`a-${ans}`] } : {},
  });

  return { algorithmId: 'search-insert-position', approachId: 'lower-bound', frames, finalResult: String(ans) };
}

export const searchInsertPositionAlgorithm: AlgorithmDefinition<InsertInput> = {
  id: 'search-insert-position',
  slug: 'search-insert-position',
  title: 'Search Insert Position',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: '1D Binary Search & Bounds',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Lower Bound (First >= Target)'],
  shortDescription: 'Return target index if present, or the sorted index where it would be inserted.',
  problemStatement: 'Given a sorted array of distinct integers and a target value, return the index if the target is found. If not, return the index where it would be inserted in order.',
  inputFormat: 'Sorted integer array nums and integer target.',
  outputFormat: '0-based index.',
  visualExplanation: 'Equivalent to finding the Lower Bound — the first index where nums[idx] >= target.',
  examples: [
    { input: 'nums=[1, 3, 5, 6], target=2', output: '1', explanation: '2 belongs at index 1 between 1 and 3.' },
    { input: 'nums=[1, 3, 5, 6], target=7', output: '4', explanation: '7 is greater than all elements and inserts at index 4.' },
  ],
  constraints: ['1 <= n <= 10^4'],
  intuition: ['Initialize ans = n so targets larger than all elements return n.'],
  keyTakeaways: ['O(log n) time, O(1) space.'],
  edgeCases: [{ label: 'Greater than all', input: 'nums=[1, 3, 5], target=9', expected: '3' }],
  commonMistakes: ['Returning -1 instead of n when target exceeds the last element.'],
  interviewFollowUps: ['How does this behave if duplicates are present?'],
  defaultInput: { nums: [1, 3, 5, 6], target: 2 },
  rawDefaultInputs: { nums: '1, 3, 5, 6', target: '2' },
  inputFields: [
    { key: 'nums', label: 'Sorted Array', placeholder: '1, 3, 5, 6', type: 'number-array' },
    { key: 'target', label: 'Target', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = insertSchema.safeParse({ nums: arr, target: Number(raw.target) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: insertSchema,
  approaches: [
    {
      id: 'lower-bound',
      name: 'Lower Bound Binary Search',
      tier: 'optimal',
      description: 'Find first index with nums[i] >= target.',
      intuition: 'Lower bound directly gives both match index and insertion slot.',
      pseudocode: 'ans=n; while low<=high: if a[mid]>=target: ans=mid, high=mid-1 else low=mid+1',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves search space each iteration.',
      codeLanguage: 'typescript',
      displayCode: INSERT_CODE,
      generateTrace: generateInsertTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n, t; if (!(cin >> n >> t)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  int lo = 0, hi = n - 1, ans = n;\n  while (lo <= hi) { int m = lo + (hi - lo) / 2; if (a[m] >= t) { ans = m; hi = m - 1; } else lo = m + 1; }\n  cout << ans;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, t = data[0], data[1]; a = data[2:2+n]\nlo, hi, ans = 0, n - 1, n\nwhile lo <= hi:\n    m = (lo + hi) // 2\n    if a[m] >= t: ans = m; hi = m - 1\n    else: lo = m + 1\nprint(ans)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint searchInsert(vector<int>& nums, int target) { return 0; }`,
    python: `def search_insert(nums: list[int], target: int) -> int:\n    return 0`,
    typescript: INSERT_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Insert Middle', inputSummary: '4 2\n1 3 5 6', expectedOutput: '1' },
    { id: 'tc-2', label: 'Insert End', inputSummary: '4 7\n1 3 5 6', expectedOutput: '4' },
  ],
};
