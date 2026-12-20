import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const remDupSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(12),
});

type RemDupInput = z.infer<typeof remDupSchema>;

const REM_DUP_CODE = `function removeDuplicates(nums: number[]): number {
  let slow = 0;
  for (let fast = 1; fast < nums.length; fast++) {
    if (nums[fast] !== nums[slow]) {
      slow++;
      nums[slow] = nums[fast];
    }
  }
  return slow + 1;
}`;

function generateRemDupTrace({ nums }: RemDupInput): VisualizationTrace {
  const arr = [...nums].sort((a, b) => a - b);
  const makeItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));
  let slow = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Sorted array [${arr.join(', ')}]. Place slow=0 at first unique element.`,
      variables: { slow, uniqueCount: 1 },
      visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'slow', index: 0, color: 'blue' }] },
      highlights: { done: ['a-0'] },
    },
  ];

  for (let fast = 1; fast < arr.length; fast++) {
    const isNew = arr[fast]! !== arr[slow]!;
    if (isNew) {
      slow++;
      arr[slow] = arr[fast]!;
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: isNew ? 5 : 3,
      lineNumbers: isNew ? { cpp: 8, python: 6, typescript: 5 } : { cpp: 8, python: 4, typescript: 3 },
      eventType: isNew ? 'update' : 'compare',
      explanation: isNew
        ? `arr[${fast}] = ${arr[fast]} != arr[${slow - 1}]: advance slow=${slow} and write ${arr[slow]}.`
        : `arr[${fast}] == arr[${slow}] (${arr[slow]}): skip duplicate.`,
      variables: { slow, fast, uniqueCount: slow + 1 },
      visualState: {
        kind: 'array',
        items: makeItems(),
        pointers: [
          { name: 'slow', index: slow, color: 'blue' },
          { name: 'fast', index: fast, color: 'cyan' },
        ],
      },
      highlights: isNew ? { updated: [`a-${slow}`] } : { comparing: [`a-${fast}`] },
    });
  }

  const k = slow + 1;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
      lineNumbers: { cpp: 9, python: 8, typescript: 9 },
    eventType: 'complete',
    explanation: `Unique prefix length = ${k}: [${arr.slice(0, k).join(', ')}].`,
    variables: { uniqueCount: k },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: `k = ${k}` },
    highlights: { solutionPath: Array.from({ length: k }, (_, i) => `a-${i}`) },
  });

  return { algorithmId: 'remove-duplicates-sorted', approachId: 'two-pointers', frames, finalResult: String(k) };
}

export const removeDuplicatesSortedAlgorithm: AlgorithmDefinition<RemDupInput> = {
  id: 'remove-duplicates-sorted',
  slug: 'remove-duplicates-sorted',
  title: 'Remove Duplicates from Sorted Array',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Array Traversal & Basics',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Compact unique elements of a sorted array in-place returning new length k.',
  problemStatement: 'Given a non-decreasing integer array nums, remove duplicates in-place so each unique element appears once and return the number of unique elements k.',
  inputFormat: 'Sorted integer array nums.',
  outputFormat: 'Integer k (unique count).',
  visualExplanation: 'Slow pointer marks the end of the compacted unique prefix while fast scans ahead for the next distinct value.',
  examples: [
    { input: 'nums=[1, 1, 2, 2, 3]', output: '3', explanation: 'First 3 elements become [1, 2, 3].' },
    { input: 'nums=[7]', output: '1', explanation: 'Single element array has 1 unique element.' },
  ],
  constraints: ['1 <= n <= 3*10^4'],
  intuition: ['Since duplicates are contiguous in sorted arrays, comparing with nums[slow] suffices.'],
  keyTakeaways: ['O(n) time, O(1) extra space in-place compaction pattern.'],
  edgeCases: [{ label: 'Single element', input: 'nums=[7]', expected: '1' }],
  commonMistakes: ['Returning slow instead of slow + 1.'],
  interviewFollowUps: ['How to allow at most 2 occurrences per element? (Compare against nums[slow - 2]).'],
  defaultInput: { nums: [1, 1, 2, 2, 2, 3, 4, 4] },
  rawDefaultInputs: { nums: '1, 1, 2, 2, 2, 3, 4, 4' },
  inputFields: [{ key: 'nums', label: 'Sorted Array', placeholder: '1, 1, 2, 2, 2, 3, 4, 4', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = remDupSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: remDupSchema,
  approaches: [
    {
      id: 'two-pointers',
      name: 'Slow & Fast Two Pointers',
      tier: 'optimal',
      description: 'Overwrite duplicates in-place in a single scan.',
      intuition: 'Write only when nums[fast] differs from last unique nums[slow].',
      pseudocode: 'slow=0; for fast=1..n-1: if a[fast]!=a[slow]: a[++slow]=a[fast]',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single linear pass with two index pointers.',
      codeLanguage: 'typescript',
      displayCode: REM_DUP_CODE,
      generateTrace: generateRemDupTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  int s = 0;\n  for (int f = 1; f < n; f++) if (a[f] != a[s]) a[++s] = a[f];\n  cout << s + 1;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\ns = 0\nfor f in range(1, n):\n    if a[f] != a[s]:\n        s += 1\n        a[s] = a[f]\nprint(s + 1)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint removeDuplicates(vector<int>& nums) { return 0; }`,
    python: `def remove_duplicates(nums: list[int]) -> int:\n    return 0`,
    typescript: REM_DUP_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'With Duplicates', inputSummary: '8\n1 1 2 2 2 3 4 4', expectedOutput: '4' },
    { id: 'tc-2', label: 'Single Element', inputSummary: '1\n7', expectedOutput: '1' },
  ],
};
