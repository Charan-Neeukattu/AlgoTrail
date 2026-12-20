import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const zerosSchema = z.object({
  nums: z.array(z.number().int().min(-1000).max(1000)).min(1).max(12),
});

type ZerosInput = z.infer<typeof zerosSchema>;

const ZEROS_CODE = `function moveZeroes(nums: number[]): number[] {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
  return nums;
}`;

function generateZerosTrace({ nums }: ZerosInput): VisualizationTrace {
  const arr = [...nums];
  const makeItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));
  let write = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 8, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Start with write=0. Non-zero elements swap forward preserving relative order.`,
      variables: { write },
      visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'write', index: 0, color: 'blue' }] },
      highlights: {},
    },
  ];

  for (let read = 0; read < arr.length; read++) {
    const val = arr[read]!;
    if (val !== 0) {
      const tmp = arr[write]!;
      arr[write] = val;
      arr[read] = tmp;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 5,
        lineNumbers: { cpp: 9, python: 6, typescript: 5 },
        eventType: 'swap',
        explanation: `arr[${read}] = ${val} != 0: swap with write=${write}, advance write=${write + 1}.`,
        variables: { read, write: write + 1 },
        swaps: [[write, read]],
        visualState: {
          kind: 'array',
          items: makeItems(),
          pointers: [
            { name: 'write', index: write, color: 'blue' },
            { name: 'read', index: read, color: 'cyan' },
          ],
        },
        highlights: { updated: [`a-${write}`, `a-${read}`] },
      });
      write++;
    } else {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 9, python: 5, typescript: 4 },
        eventType: 'compare',
        explanation: `arr[${read}] == 0: leave write=${write} in place.`,
        variables: { read, write },
        visualState: {
          kind: 'array',
          items: makeItems(),
          pointers: [
            { name: 'write', index: write, color: 'blue' },
            { name: 'read', index: read, color: 'cyan' },
          ],
        },
        highlights: { comparing: [`a-${read}`] },
      });
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 10, python: 8, typescript: 9 },
    eventType: 'complete',
    explanation: `All zeros moved to end: [${arr.join(', ')}].`,
    variables: { result: arr.join(' ') },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: arr.join(' ') },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'move-zeros-end', approachId: 'two-pointers', frames, finalResult: arr.join(' ') };
}

export const moveZerosEndAlgorithm: AlgorithmDefinition<ZerosInput> = {
  id: 'move-zeros-end',
  slug: 'move-zeros-end',
  title: 'Move Zeros to End',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Array Traversal & Basics',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Remove Duplicates from Sorted Array'],
  shortDescription: 'Shift all zeros to the end while keeping the relative order of non-zero elements.',
  problemStatement: 'Given an integer array nums, move all 0s to the end in-place while maintaining the relative order of the non-zero elements.',
  inputFormat: 'Integer array nums.',
  outputFormat: 'Space-separated array after moving zeros.',
  visualExplanation: 'Pointer write tracks the next slot for a non-zero element; swapping non-zero elements with write naturally pushes zeros rightward.',
  examples: [
    { input: 'nums=[0, 1, 0, 3, 12]', output: '1 3 12 0 0', explanation: 'Non-zeros 1, 3, 12 stay in order.' },
    { input: 'nums=[1, 2, 3]', output: '1 2 3', explanation: 'No zeros present, order unchanged.' },
  ],
  constraints: ['1 <= n <= 10^4'],
  intuition: ['Single-pass swap avoids a second zero-filling loop.'],
  keyTakeaways: ['Minimizes writes when array has few non-zeros.'],
  edgeCases: [{ label: 'No zeros', input: 'nums=[1, 2, 3]', expected: '1 2 3' }],
  commonMistakes: ['Sorting the array, which breaks relative order of negatives/positives.'],
  interviewFollowUps: ['Can you minimize total array writes?'],
  defaultInput: { nums: [0, 1, 0, 3, 12] },
  rawDefaultInputs: { nums: '0, 1, 0, 3, 12' },
  inputFields: [{ key: 'nums', label: 'Array nums', placeholder: '0, 1, 0, 3, 12', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = zerosSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: zerosSchema,
  approaches: [
    {
      id: 'two-pointers',
      name: 'In-Place Swap Two Pointers',
      tier: 'optimal',
      description: 'Swap non-zeros forward in O(n) time and O(1) space.',
      intuition: 'Write pointer trails read pointer across zeros.',
      pseudocode: 'for r=0..n-1: if a[r]!=0 swap(a[w++], a[r])',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single pass with constant extra variables.',
      codeLanguage: 'typescript',
      displayCode: ZEROS_CODE,
      generateTrace: generateZerosTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  int w = 0;\n  for (int r = 0; r < n; r++) if (a[r] != 0) swap(a[w++], a[r]);\n  for (int i = 0; i < n; i++) cout << (i ? " " : "") << a[i];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nw = 0\nfor r in range(n):\n    if a[r] != 0:\n        a[w], a[r] = a[r], a[w]\n        w += 1\nprint(' '.join(map(str, a)))`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvoid moveZeroes(vector<int>& nums) {}`,
    python: `def move_zeroes(nums: list[int]) -> None:\n    pass`,
    typescript: ZEROS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Mixed Zeros', inputSummary: '5\n0 1 0 3 12', expectedOutput: '1 3 12 0 0' },
    { id: 'tc-2', label: 'No Zeros', inputSummary: '3\n1 2 3', expectedOutput: '1 2 3' },
  ],
};
