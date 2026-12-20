import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const ngeSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(12),
});

type NgeInput = z.infer<typeof ngeSchema>;

const NGE_CODE = `function nextGreaterElements(nums: number[]): number[] {
  const res = new Array(nums.length).fill(-1);
  const stack: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    while (stack.length && nums[stack[stack.length - 1]] < nums[i]) {
      res[stack.pop()!] = nums[i];
    }
    stack.push(i);
  }
  return res;
}`;

function generateNgeTrace({ nums }: NgeInput): VisualizationTrace {
  const res = new Array<number>(nums.length).fill(-1);
  const stack: number[] = [];
  const frames: StepFrame[] = [];
  const toItems = () => res.map((v, idx) => ({ id: `a-${idx}`, index: idx, value: `${nums[idx]}→${v}` }));

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
      lineNumbers: { cpp: 3, python: 3, typescript: 3 },
    explanation: 'Initialize result array with -1 and an empty monotonic decreasing index stack.',
    variables: { stack: '[]' },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: {},
  });

  for (let i = 0; i < nums.length; i++) {
    while (stack.length > 0 && nums[stack[stack.length - 1]!]! < nums[i]!) {
      const idx = stack.pop()!;
      res[idx] = nums[i]!;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
      lineNumbers: { cpp: 6, python: 6, typescript: 6 },
        explanation: `${nums[i]} > ${nums[idx]}: pop index ${idx} and set next greater = ${nums[i]}.`,
        variables: { i, poppedIdx: idx, nextGreater: nums[i]!, stack: `[${stack.join(',')}]` },
        visualState: { kind: 'array', items: toItems(), pointers: [{ name: 'i', index: i, color: 'cyan' }] },
        highlights: { updated: [`a-${idx}`] },
      });
    }
    stack.push(i);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 9, python: 7, typescript: 8 },
      explanation: `Push index ${i} (${nums[i]}) onto monotonic stack.`,
      variables: { i, stack: `[${stack.join(',')}]` },
      visualState: { kind: 'array', items: toItems(), pointers: [{ name: 'i', index: i, color: 'blue' }] },
      highlights: { active: [`a-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
      lineNumbers: { cpp: 11, python: 8, typescript: 10 },
    explanation: `Next Greater Elements: [${res.join(', ')}].`,
    variables: { result: `[${res.join(', ')}]` },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${res.join(', ')}]` },
    highlights: { solutionPath: res.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'next-greater-element', approachId: 'monotonic-stack', frames, finalResult: `[${res.join(', ')}]` };
}

export const nextGreaterElementAlgorithm: AlgorithmDefinition<NgeInput> = {
  id: 'next-greater-element',
  slug: 'next-greater-element',
  title: 'Next Greater Element',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Monotonic Stack',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Stacks'],
  shortDescription: 'Find the first greater element to the right for every item in O(n) time.',
  problemStatement: 'Given an integer array nums, for each element nums[i] find the first element to its right that is strictly greater than nums[i], or -1 if none exists.',
  inputFormat: 'Integer array nums.',
  outputFormat: 'Array of next greater values.',
  visualExplanation: 'Each element is pushed and popped from the monotonic decreasing stack at most once, resolving waiting indices whenever a larger value arrives.',
  examples: [
    { input: 'nums = [2, 1, 2, 4, 3]', output: '[4, 2, 4, -1, -1]', explanation: '4 is the next greater for 2 and 2; 2 is next greater for 1.' },
    { input: 'nums = [5, 4, 3, 2]', output: '[-1, -1, -1, -1]', explanation: 'Strictly decreasing array has no greater element to the right.' },
  ],
  constraints: ['1 <= nums.length <= 12'],
  intuition: ['Maintain a decreasing stack of unresolved indices; any larger incoming element resolves all smaller tops.'],
  keyTakeaways: ['Amortized O(n) time and O(n) space.'],
  edgeCases: [{ label: 'Strictly decreasing', input: '[5, 4, 3, 2]', expected: '[-1, -1, -1, -1]' }],
  commonMistakes: ['Storing values instead of indices on the stack when positions are needed.'],
  interviewFollowUps: ['How do you solve Next Greater Element II on a circular array?'],
  defaultInput: { nums: [2, 1, 2, 4, 3] },
  rawDefaultInputs: { nums: '2, 1, 2, 4, 3' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '2, 1, 2, 4, 3', type: 'number-array' }],
  inputSchema: ngeSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!nums) return { success: false, error: 'Provide 1–12 integers.' };
    return { success: true, data: { nums } };
  },
  approaches: [
    {
      id: 'monotonic-stack',
      name: 'Monotonic Decreasing Stack (Optimal)',
      tier: 'optimal',
      description: 'Resolves waiting indices in O(n) amortized time.',
      intuition: 'Each index enters and leaves the stack at most once.',
      pseudocode: `res = [-1]*n; st = []\nfor i in 0..n-1:\n  while st and nums[st.top()] < nums[i]:\n    res[st.pop()] = nums[i]\n  st.push(i)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'At most 2n stack operations.',
      codeLanguage: 'typescript',
      displayCode: NGE_CODE,
      generateTrace: generateNgeTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> nextGreaterElements(const vector<int>& nums) {
    vector<int> res(nums.size(), -1);
    vector<int> st;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        while (!st.empty() && nums[st.back()] < nums[i]) {
            res[st.back()] = nums[i];
            st.pop_back();
        }
        st.push_back(i);
    }
    return res;
}`,
    python: `def next_greater_elements(nums: list[int]) -> list[int]:
    res = [-1] * len(nums)
    st: list[int] = []
    for i, x in enumerate(nums):
        while st and nums[st[-1]] < x:
            res[st.pop()] = x
        st.append(i)
    return res`,
  },
  starterCode: {
    cpp: `vector<int> nextGreaterElements(vector<int>& nums) {\n    return {};\n}`,
    python: `def next_greater_elements(nums: list[int]) -> list[int]:\n    return []`,
    typescript: `function nextGreaterElements(nums: number[]): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[2,1,2,4,3]', expectedOutput: '[4, 2, 4, -1, -1]' },
    { id: 'tc-2', label: 'Decreasing', inputSummary: '[5,4,3,2]', expectedOutput: '[-1, -1, -1, -1]' },
  ],
};
