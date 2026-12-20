import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const missingSchema = z.object({
  nums: z.array(z.number().int().min(0).max(20)).min(1).max(12),
});

type MissingInput = z.infer<typeof missingSchema>;

const MISSING_CODE = `function missingNumber(nums: number[]): number {
  let xorAll = nums.length;
  for (let i = 0; i < nums.length; i++) {
    xorAll ^= i ^ nums[i];
  }
  return xorAll;
}`;

function generateMissingTrace({ nums }: MissingInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let xorAll = nums.length;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 5, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Initialize xorAll = n = ${nums.length}. Every value present cancels its matching index.`,
      variables: { n: nums.length, xorAll },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < nums.length; i++) {
    xorAll ^= i ^ nums[i]!;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 6, python: 5, typescript: 4 },
      eventType: 'update',
      explanation: `XOR with index ${i} and nums[${i}]=${nums[i]} → xorAll = ${xorAll}.`,
      variables: { i, val: nums[i]!, xorAll },
      visualState: { kind: 'array', items, pointers: [{ name: 'i', index: i, color: 'cyan' }] },
      highlights: { active: [`a-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 6,
    lineNumbers: { cpp: 7, python: 6, typescript: 6 },
    eventType: 'complete',
    explanation: `Remaining uncancelled value is the missing number: ${xorAll}.`,
    variables: { missing: xorAll },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Missing = ${xorAll}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'missing-number-array', approachId: 'xor', frames, finalResult: String(xorAll) };
}

export const missingNumberAlgorithm: AlgorithmDefinition<MissingInput> = {
  id: 'missing-number-array',
  slug: 'missing-number-array',
  title: 'Find Missing Number in [0..n]',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Array Traversal & Basics',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Find the single missing number from [0..n] using XOR without overflow.',
  problemStatement: 'Given an array nums containing n distinct numbers in the range [0, n], return the only number in the range that is missing from the array.',
  inputFormat: 'Integer array nums of length n.',
  outputFormat: 'Missing integer in [0..n].',
  visualExplanation: 'Since x ^ x = 0, XORing all indices 0..n with all array values cancels every present number, leaving only the missing one.',
  examples: [
    { input: 'nums=[3, 0, 1]', output: '2', explanation: 'n=3, values 0,1,3 present; 2 is missing.' },
    { input: 'nums=[1, 2]', output: '0', explanation: 'n=2, values 1,2 present; 0 is missing.' },
  ],
  constraints: ['1 <= n <= 10^4'],
  intuition: ['XOR avoids integer overflow that n*(n+1)/2 can hit in 32-bit languages.'],
  keyTakeaways: ['O(n) time, O(1) space.'],
  edgeCases: [{ label: 'Missing 0', input: 'nums=[1, 2]', expected: '0' }],
  commonMistakes: ['Forgetting to include n itself in the XOR accumulator.'],
  interviewFollowUps: ['What if two numbers are missing from [1..n]?'],
  defaultInput: { nums: [3, 0, 1, 4, 2, 6] },
  rawDefaultInputs: { nums: '3, 0, 1, 4, 2, 6' },
  inputFields: [{ key: 'nums', label: 'Array nums', placeholder: '3, 0, 1, 4, 2, 6', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 integers.' };
    const parsed = missingSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be 0..20.' };
  },
  inputSchema: missingSchema,
  approaches: [
    {
      id: 'xor',
      name: 'Bitwise XOR Cancellation',
      tier: 'optimal',
      description: 'XOR all indices 0..n and all array values.',
      intuition: 'Duplicate pairs cancel to 0 under XOR.',
      pseudocode: 'ans = n; for i=0..n-1: ans ^= i ^ nums[i]',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single pass with O(1) bitwise XOR.',
      codeLanguage: 'typescript',
      displayCode: MISSING_CODE,
      generateTrace: generateMissingTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  int x = n;\n  for (int i = 0; i < n; i++) { int v; cin >> v; x ^= i ^ v; }\n  cout << x;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\nx = n\nfor i, v in enumerate(data[1:1+n]):\n    x ^= i ^ v\nprint(x)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint missingNumber(vector<int>& nums) { return 0; }`,
    python: `def missing_number(nums: list[int]) -> int:\n    return 0`,
    typescript: MISSING_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Missing Middle', inputSummary: '3\n3 0 1', expectedOutput: '2' },
    { id: 'tc-2', label: 'Missing Zero', inputSummary: '2\n1 2', expectedOutput: '0' },
  ],
};
