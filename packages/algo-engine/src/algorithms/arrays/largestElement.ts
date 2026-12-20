import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const largestSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(2).max(12),
});

type LargestInput = z.infer<typeof largestSchema>;

const LARGEST_CODE = `function secondLargest(nums: number[]): [number, number] {
  let first = -Infinity, second = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    const x = nums[i];
    if (x > first) { second = first; first = x; }
    else if (x < first && x > second) { second = x; }
  }
  return [first, second === -Infinity ? -1 : second];
}`;

function generateLargestTrace({ nums }: LargestInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let first = -Infinity;
  let second = -Infinity;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Initialize first = -Infinity, second = -Infinity.`,
      variables: { first: '-Inf', second: '-Inf' },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]!;
    if (x > first) {
      second = first;
      first = x;
    } else if (x < first && x > second) {
      second = x;
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 9, python: 6, typescript: 5 },
      eventType: 'compare',
      explanation: `Inspect nums[${i}] = ${x}: first = ${first}, second = ${second === -Infinity ? '-1' : second}.`,
      variables: { i, x, first, second: second === -Infinity ? -1 : second },
      visualState: { kind: 'array', items, pointers: [{ name: 'i', index: i, color: 'cyan' }] },
      highlights: { active: [`a-${i}`] },
    });
  }

  const sec = second === -Infinity ? -1 : second;
  const res = `${first} ${sec}`;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 12, python: 9, typescript: 8 },
    eventType: 'complete',
    explanation: `Largest = ${first}, Second Distinct Largest = ${sec}.`,
    variables: { largest: first, secondLargest: sec },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `1st=${first}, 2nd=${sec}` },
    highlights: { solutionPath: items.filter((it) => it.value === first || it.value === sec).map((it) => it.id) },
  });

  return { algorithmId: 'largest-element', approachId: 'single-pass', frames, finalResult: res };
}

export const largestElementAlgorithm: AlgorithmDefinition<LargestInput> = {
  id: 'largest-element',
  slug: 'largest-element',
  title: 'Largest & Second Largest Element',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Array Traversal & Basics',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Find the largest and second distinct largest elements in a single O(n) pass.',
  problemStatement: 'Given an integer array nums of length n >= 2, find the largest element and the second largest distinct element (or -1 if all elements are equal).',
  inputFormat: 'Integer array nums.',
  outputFormat: 'Two space-separated integers: largest and secondLargest.',
  visualExplanation: 'Maintain two running candidates (first, second). When a new maximum arrives, demote first into second.',
  examples: [
    { input: 'nums=[12, 35, 1, 10, 34, 1]', output: '35 34', explanation: '35 is largest, 34 is second largest.' },
    { input: 'nums=[5, 5, 5]', output: '5 -1', explanation: 'All elements are equal, so there is no second distinct largest (-1).' },
  ],
  constraints: ['2 <= n <= 10^5'],
  intuition: ['Single pass avoids O(n log n) sorting and handles duplicates cleanly.'],
  keyTakeaways: ['Check x < first && x > second so duplicates of the maximum do not overwrite second.'],
  edgeCases: [{ label: 'All equal', input: 'nums=[5, 5, 5]', expected: '5 -1' }],
  commonMistakes: ['Allowing duplicate maximum values to become secondLargest.'],
  interviewFollowUps: ['How would you find the Kth largest element? (Heap / Quickselect).'],
  defaultInput: { nums: [12, 35, 1, 10, 34, 1] },
  rawDefaultInputs: { nums: '12, 35, 1, 10, 34, 1' },
  inputFields: [{ key: 'nums', label: 'Array nums', placeholder: '12, 35, 1, 10, 34, 1', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 2, 12);
    if (!arr) return { success: false, error: 'Provide 2–12 integers.' };
    const parsed = largestSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: largestSchema,
  approaches: [
    {
      id: 'single-pass',
      name: 'Single Pass (O(n) Time, O(1) Space)',
      tier: 'optimal',
      description: 'Track largest and second largest in one linear scan.',
      intuition: 'Update both variables on-the-fly without sorting.',
      pseudocode: 'if x > first: second=first, first=x; else if x < first && x > second: second=x',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single linear pass.',
      codeLanguage: 'typescript',
      displayCode: LARGEST_CODE,
      generateTrace: generateLargestTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <climits>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  long long first = LLONG_MIN, second = LLONG_MIN;\n  for (int i = 0; i < n; i++) {\n    long long x; cin >> x;\n    if (x > first) { second = first; first = x; }\n    else if (x < first && x > second) second = x;\n  }\n  cout << first << " " << (second == LLONG_MIN ? -1 : second);\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\nfirst = second = float('-inf')\nfor x in data[1:1+n]:\n    if x > first:\n        second, first = first, x\n    elif x < first and x > second:\n        second = x\nprint(f"{first} {-1 if second == float('-inf') else second}")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\npair<int,int> secondLargest(vector<int>& nums) { return {0, -1}; }`,
    python: `def second_largest(nums: list[int]) -> tuple[int, int]:\n    return (0, -1)`,
    typescript: LARGEST_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Distinct Maximums', inputSummary: '6\n12 35 1 10 34 1', expectedOutput: '35 34' },
    { id: 'tc-2', label: 'All Equal', inputSummary: '3\n5 5 5', expectedOutput: '5 -1' },
  ],
};
