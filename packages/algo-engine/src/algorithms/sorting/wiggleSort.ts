import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const wiggleSchema = z.object({
  nums: z.array(z.number().int().min(-500).max(500)).min(1).max(12),
});

type WiggleInput = z.infer<typeof wiggleSchema>;

const WIGGLE_CODE = `function wiggleSort(nums: number[]): number[] {
  for (let i = 0; i < nums.length - 1; i++) {
    const needSwap = i % 2 === 0 ? nums[i] > nums[i + 1] : nums[i] < nums[i + 1];
    if (needSwap) [nums[i], nums[i + 1]] = [nums[i + 1], nums[i]];
  }
  return nums;
}`;

function generateWiggleTrace({ nums }: WiggleInput): VisualizationTrace {
  const a = [...nums];
  const makeItems = () => a.map((value, index) => ({ id: `a-${index}`, index, value }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Enforce wave property a[0] <= a[1] >= a[2] <= a[3]... on [${a.join(', ')}].`,
      variables: { n: a.length },
      visualState: { kind: 'array', items: makeItems(), pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < a.length - 1; i++) {
    const even = i % 2 === 0;
    const needSwap = even ? a[i]! > a[i + 1]! : a[i]! < a[i + 1]!;
    if (needSwap) {
      const tmp = a[i]!;
      a[i] = a[i + 1]!;
      a[i + 1] = tmp;
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 9, python: 5, typescript: 4 },
      eventType: needSwap ? 'swap' : 'compare',
      explanation: `i=${i} (${even ? 'valley <= next' : 'peak >= next'}): ${needSwap ? `swapped (${a[i]}, ${a[i + 1]})` : 'already valid'}.`,
      variables: { i, left: a[i]!, right: a[i + 1]!, swapped: needSwap },
      visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'i', index: i, color: 'cyan' }] },
      highlights: needSwap ? { updated: [`a-${i}`, `a-${i + 1}`] } : { comparing: [`a-${i}`, `a-${i + 1}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 6,
    lineNumbers: { cpp: 11, python: 7, typescript: 6 },
    eventType: 'complete',
    explanation: `Valid wave arrangement: [${a.join(', ')}].`,
    variables: { result: a.join(' ') },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: a.join(' ') },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'wiggle-sort', approachId: 'greedy-swap', frames, finalResult: a.join(' ') };
}

export const wiggleSortAlgorithm: AlgorithmDefinition<WiggleInput> = {
  id: 'wiggle-sort',
  slug: 'wiggle-sort',
  title: 'Wiggle / Wave Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Hybrid & Specialized Sorts',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Quick Sort'],
  shortDescription: 'Reorder array in O(n) so a[0] <= a[1] >= a[2] <= a[3]...',
  problemStatement: 'Given an integer array nums, reorder it in-place such that nums[0] <= nums[1] >= nums[2] <= nums[3]...',
  inputFormat: 'Integer array nums.',
  outputFormat: 'Space-separated wave-sorted array.',
  visualExplanation: 'At even indices ensure nums[i] <= nums[i+1]; at odd indices ensure nums[i] >= nums[i+1]. Local adjacent swaps preserve earlier inequalities.',
  examples: [
    { input: 'nums=[3, 5, 2, 1, 6, 4]', output: '3 5 1 6 2 4', explanation: '3 <= 5 >= 1 <= 6 >= 2 <= 4.' },
    { input: 'nums=[1, 2, 3, 4]', output: '1 3 2 4', explanation: 'Swaps (2,3) at i=1 to satisfy peak invariant.' },
  ],
  constraints: ['1 <= n <= 5*10^4'],
  intuition: ['Swapping nums[i] and nums[i+1] when out-of-order only makes the earlier satisfied constraint stronger.'],
  keyTakeaways: ['O(n) single pass, O(1) space.'],
  edgeCases: [{ label: 'Sorted ascending', input: 'nums=[1, 2, 3, 4]', expected: '1 3 2 4' }],
  commonMistakes: ['Using O(n log n) sort when O(n) greedy swap works for <=/>.'],
  interviewFollowUps: ['What if strict inequalities (< and >) are required? (Wiggle Sort II).'],
  defaultInput: { nums: [3, 5, 2, 1, 6, 4] },
  rawDefaultInputs: { nums: '3, 5, 2, 1, 6, 4' },
  inputFields: [{ key: 'nums', label: 'Array nums', placeholder: '3, 5, 2, 1, 6, 4', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = wiggleSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: wiggleSchema,
  approaches: [
    {
      id: 'greedy-swap',
      name: 'Single-Pass Adjacent Swap',
      tier: 'optimal',
      description: 'Fix even/odd inequalities locally in one scan.',
      intuition: 'Swapping adjacent elements never breaks the previous index invariant.',
      pseudocode: 'for i=0..n-2: if (i%2==0 && a[i]>a[i+1]) || (i%2==1 && a[i]<a[i+1]) swap',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single linear pass.',
      codeLanguage: 'typescript',
      displayCode: WIGGLE_CODE,
      generateTrace: generateWiggleTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  for (int i = 0; i < n - 1; i++) {\n    if ((i % 2 == 0 && a[i] > a[i + 1]) || (i % 2 == 1 && a[i] < a[i + 1])) swap(a[i], a[i + 1]);\n  }\n  for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nfor i in range(n - 1):\n    if (i % 2 == 0 and a[i] > a[i + 1]) or (i % 2 == 1 and a[i] < a[i + 1]):\n        a[i], a[i + 1] = a[i + 1], a[i]\nprint(' '.join(map(str, a)))`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvoid wiggleSort(vector<int>& nums) {}`,
    python: `def wiggle_sort(nums: list[int]) -> None:\n    pass`,
    typescript: WIGGLE_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Mixed', inputSummary: '6\n3 5 2 1 6 4', expectedOutput: '3 5 1 6 2 4' },
    { id: 'tc-2', label: 'Ascending', inputSummary: '4\n1 2 3 4', expectedOutput: '1 3 2 4' },
  ],
};
