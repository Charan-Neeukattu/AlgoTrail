import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const countingSchema = z.object({
  nums: z.array(z.number().int().min(0).max(12)).min(2).max(10),
});

type CountingInput = z.infer<typeof countingSchema>;

const COUNTING_CODE = `function countingSort(nums: number[]): number[] {
  const maxVal = Math.max(...nums);
  const count = new Array(maxVal + 1).fill(0);
  for (const x of nums) count[x]++;
  const out: number[] = [];
  for (let v = 0; v <= maxVal; v++) {
    while (count[v] > 0) {
      out.push(v);
      count[v]--;
    }
  }
  return out;
}`;

function generateCountingTrace({ nums }: CountingInput): VisualizationTrace {
  const maxVal = Math.max(...nums);
  const count = new Array<number>(maxVal + 1).fill(0);
  const frames: StepFrame[] = [];

  const toCountItems = () => count.map((c, idx) => ({ id: `c-${idx}`, index: idx, value: `${idx}:${c}` }));

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    lineNumbers: { cpp: 4, python: 5, typescript: 3 },
    explanation: `Allocate frequency array of size ${maxVal + 1} (indices 0..${maxVal}).`,
    variables: { maxVal },
    visualState: { kind: 'array', items: toCountItems(), pointers: [] },
    highlights: {},
  });

  for (let i = 0; i < nums.length; i++) {
    const x = nums[i]!;
    count[x] = (count[x] ?? 0) + 1;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 5, python: 7, typescript: 4 },
      explanation: `Count nums[${i}] = ${x} → count[${x}] = ${count[x]}.`,
      variables: { i, x, [`count[${x}]`]: count[x]! },
      visualState: { kind: 'array', items: toCountItems(), pointers: [{ name: 'val', index: x, color: 'cyan' }] },
      highlights: { updated: [`c-${x}`] },
    });
  }

  const out: number[] = [];
  for (let v = 0; v <= maxVal; v++) {
    while ((count[v] ?? 0) > 0) {
      out.push(v);
      count[v] = (count[v] ?? 0) - 1;
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 11, python: 11, typescript: 11 },
    explanation: `Reconstructed sorted output from counts: [${out.join(', ')}].`,
    variables: { sorted: out.join(', ') },
    visualState: {
      kind: 'array',
      items: out.map((val, idx) => ({ id: `o-${idx}`, index: idx, value: val })),
      pointers: [],
      resultSummary: `[${out.join(', ')}]`,
    },
    highlights: { solutionPath: out.map((_, idx) => `o-${idx}`) },
  });

  return { algorithmId: 'counting-sort', approachId: 'frequency-count', frames, finalResult: `[${out.join(', ')}]` };
}

export const countingSortAlgorithm: AlgorithmDefinition<CountingInput> = {
  id: 'counting-sort',
  slug: 'counting-sort',
  title: 'Counting Sort',
  topic: 'sorting',
  topicLabel: 'Sorting',
  subtopic: 'Non-Comparison Sort',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays', 'Frequency Counting'],
  shortDescription: 'Sort non-negative integers in linear O(n + k) time by counting frequencies.',
  problemStatement: 'Given an array of non-negative integers in a bounded range [0..k], sort it in O(n + k) time without element-to-element comparisons.',
  inputFormat: 'Non-negative integer array (values 0..12 for visualization).',
  outputFormat: 'Sorted array.',
  visualExplanation: 'Each bucket `v:count` accumulates occurrences of value v, then emits v `count[v]` times in ascending order.',
  examples: [
    { input: 'nums = [4, 2, 2, 8, 3, 3, 1]', output: '[1, 2, 2, 3, 3, 4, 8]', explanation: 'Frequency buckets reconstruct the sorted sequence.' },
    { input: 'nums = [0, 2, 0, 1]', output: '[0, 0, 1, 2]', explanation: 'Count array [2, 1, 1] emits two 0s, one 1, and one 2.' },
  ],
  constraints: ['2 <= nums.length <= 10', '0 <= nums[i] <= 12'],
  intuition: ['Breaking the Ω(n log n) comparison lower bound requires exploiting integer key ranges.'],
  keyTakeaways: ['O(n + k) time; ideal when k = O(n), and serves as the subroutine for Radix Sort.'],
  edgeCases: [{ label: 'All zeros', input: '[0, 0, 0]', expected: '[0, 0, 0]' }],
  commonMistakes: ['Using Counting Sort when max value k is huge (e.g. 10^9), causing memory blowup.'],
  interviewFollowUps: ['How do you make Counting Sort stable using prefix sums for object sorting?'],
  defaultInput: { nums: [4, 2, 2, 8, 3, 3, 1] },
  rawDefaultInputs: { nums: '4, 2, 2, 8, 3, 3, 1' },
  inputFields: [{ key: 'nums', label: 'Non-negative Array (0–12)', placeholder: '4, 2, 2, 8, 3, 3, 1', type: 'number-array' }],
  inputSchema: countingSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 2, 10);
    if (!nums) return { success: false, error: 'Array must contain 2–10 integers.' };
    const parsed = countingSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: 'Values must be between 0 and 12.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'frequency-count',
      name: 'Frequency Counting (Optimal)',
      tier: 'optimal',
      description: 'Counts occurrences in [0..maxVal] and writes sorted values.',
      intuition: 'Index order of frequency buckets is already sorted.',
      pseudocode: `count = array(max(nums)+1, 0)\nfor x in nums: count[x]++\nfor v from 0 to maxVal: append v count[v] times`,
      timeComplexity: 'O(n + k)',
      spaceComplexity: 'O(k)',
      complexityExplanation: 'k = max(nums) + 1.',
      codeLanguage: 'typescript',
      displayCode: COUNTING_CODE,
      generateTrace: generateCountingTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> countingSort(const vector<int>& nums) {
    if (nums.empty()) return {};
    int maxVal = *max_element(nums.begin(), nums.end());
    vector<int> count(maxVal + 1, 0);
    for (int x : nums) ++count[x];
    vector<int> out;
    out.reserve(nums.size());
    for (int v = 0; v <= maxVal; ++v) {
        while (count[v]-- > 0) out.push_back(v);
    }
    return out;
}`,
    python: `def counting_sort(nums: list[int]) -> list[int]:
    if not nums:
        return []
    max_val = max(nums)
    count = [0] * (max_val + 1)
    for x in nums:
        count[x] += 1
    out: list[int] = []
    for v, c in enumerate(count):
        out.extend([v] * c)
    return out`,
  },
  starterCode: {
    cpp: `vector<int> countingSort(vector<int>& nums) {\n    return {};\n}`,
    python: `def counting_sort(nums: list[int]) -> list[int]:\n    return []`,
    typescript: `function countingSort(nums: number[]): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[4,2,2,8,3,3,1]', expectedOutput: '[1,2,2,3,3,4,8]' },
    { id: 'tc-2', label: 'With Zeros', inputSummary: '[0,2,0,1]', expectedOutput: '[0,0,1,2]' },
  ],
};
