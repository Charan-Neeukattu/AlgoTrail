import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const majSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(12),
});

type MajInput = z.infer<typeof majSchema>;

const MAJ_CODE = `function majorityElement(nums: number[]): number {
  let candidate = 0, count = 0;
  for (const x of nums) {
    if (count === 0) candidate = x;
    count += (x === candidate) ? 1 : -1;
  }
  return candidate;
}`;

function generateMajTrace({ nums }: MajInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let candidate = 0;
  let count = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: 'Initialize candidate = 0, count = 0.',
      variables: { candidate, count },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]!;
    if (count === 0) candidate = x;
    count += x === candidate ? 1 : -1;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 6, typescript: 5 },
      explanation: `Index ${i} (x=${x}): candidate=${candidate}, count=${count}.`,
      variables: { i, x, candidate, count },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'i', index: i, color: 'blue' }],
      },
      highlights: {
        active: [`a-${i}`],
        done: nums.slice(0, i + 1).map((v, idx) => (v === candidate ? `a-${idx}` : '')).filter(Boolean),
      },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 7, python: 7, typescript: 7 },
    explanation: `Majority candidate is ${candidate}.`,
    variables: { result: candidate },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Majority = ${candidate}` },
    highlights: {
      solutionPath: nums.map((v, idx) => (v === candidate ? `a-${idx}` : '')).filter(Boolean),
    },
  });

  return { algorithmId: 'majority-element', approachId: 'boyer-moore', frames, finalResult: String(candidate) };
}

export const majorityElementAlgorithm: AlgorithmDefinition<MajInput> = {
  id: 'majority-element',
  slug: 'majority-element',
  title: 'Majority Element (Boyer-Moore)',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Voting Algorithm',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays'],
  shortDescription: 'Find the element appearing more than n/2 times in O(n) time and O(1) space.',
  problemStatement: 'Given an array nums of size n where a majority element (> floor(n/2) occurrences) exists, return that majority element.',
  inputFormat: 'Integer array nums.',
  outputFormat: 'The majority integer.',
  visualExplanation: 'Boyer-Moore pairs each occurrence of the candidate with a different element to cancel them out; the true majority survives.',
  examples: [
    { input: 'nums = [2, 2, 1, 1, 1, 2, 2]', output: '2', explanation: '2 appears 4 times out of 7.' },
    { input: 'nums = [3, 2, 3]', output: '3', explanation: '3 appears twice out of 3 elements.' },
  ],
  constraints: ['1 <= nums.length <= 12'],
  intuition: ['Canceling distinct pairs never eliminates an element with strictly > n/2 occurrences.'],
  keyTakeaways: ['O(n) time and O(1) space without hash maps or sorting.'],
  edgeCases: [{ label: 'Single element', input: '[9]', expected: '9' }],
  commonMistakes: ['Forgetting a verification pass when a majority element is NOT guaranteed to exist.'],
  interviewFollowUps: ['How do you extend Boyer-Moore to find all elements appearing > n/3 times?'],
  defaultInput: { nums: [2, 2, 1, 1, 1, 2, 2] },
  rawDefaultInputs: { nums: '2, 2, 1, 1, 1, 2, 2' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '2, 2, 1, 1, 1, 2, 2', type: 'number-array' }],
  inputSchema: majSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!nums) return { success: false, error: 'Array must contain 1–12 comma-separated integers.' };
    const parsed = majSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'boyer-moore',
      name: 'Boyer-Moore Voting (Optimal)',
      tier: 'optimal',
      description: 'Maintains a running candidate and balance counter.',
      intuition: 'Equal counts of candidate and non-candidates cancel out.',
      pseudocode: `candidate = 0, count = 0\nfor x in nums:\n  if count == 0: candidate = x\n  count += (1 if x == candidate else -1)\nreturn candidate`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single pass with two integer variables.',
      codeLanguage: 'typescript',
      displayCode: MAJ_CODE,
      generateTrace: generateMajTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int majorityElement(const vector<int>& nums) {
    int candidate = 0, count = 0;
    for (int x : nums) {
        if (count == 0) candidate = x;
        count += (x == candidate) ? 1 : -1;
    }
    return candidate;
}`,
    python: `def majority_element(nums: list[int]) -> int:
    candidate, count = 0, 0
    for x in nums:
        if count == 0:
            candidate = x
        count += 1 if x == candidate else -1
    return candidate`,
  },
  starterCode: {
    cpp: `int majorityElement(vector<int>& nums) {\n    return 0;\n}`,
    python: `def majority_element(nums: list[int]) -> int:\n    return 0`,
    typescript: `function majorityElement(nums: number[]): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[2,2,1,1,1,2,2]', expectedOutput: '2' },
    { id: 'tc-2', label: 'Three Elements', inputSummary: '[3,2,3]', expectedOutput: '3' },
  ],
};
