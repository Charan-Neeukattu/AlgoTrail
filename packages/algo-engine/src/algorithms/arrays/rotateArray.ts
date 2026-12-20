import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const rotateSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(12),
  k: z.number().int().min(0).max(50),
});

type RotateInput = z.infer<typeof rotateSchema>;

const ROTATE_CODE = `function rotate(nums: number[], k: number): number[] {
  const n = nums.length;
  k = k % n;
  reverse(nums, 0, n - 1);
  reverse(nums, 0, k - 1);
  reverse(nums, k, n - 1);
  return nums;
}`;

function generateRotateTrace({ nums, k }: RotateInput): VisualizationTrace {
  const arr = [...nums];
  const n = arr.length;
  const effK = k % n;
  const frames: StepFrame[] = [];
  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    lineNumbers: { cpp: 4, python: 6, typescript: 3 },
    explanation: `Array length n=${n}, effective rotation k = ${k} % ${n} = ${effK}.`,
    variables: { n, k, effectiveK: effK },
    visualState: { kind: 'array', items: toItems(), pointers: [] },
    highlights: {},
  });

  function rev(l: number, r: number, label: string, line: number) {
    let left = l;
    let right = r;
    while (left < right) {
      const tmp = arr[left]!;
      arr[left] = arr[right]!;
      arr[right] = tmp;
      frames.push({
        stepIndex: frames.length,
        lineNumber: line,
        lineNumbers: line === 4 ? { cpp: 5, python: 7, typescript: 4 } : line === 5 ? { cpp: 6, python: 8, typescript: 5 } : { cpp: 7, python: 9, typescript: 6 },
        explanation: `${label}: swap index ${left} and ${right}.`,
        variables: { left, right },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [
            { name: 'L', index: left, color: 'cyan' },
            { name: 'R', index: right, color: 'violet' },
          ],
          range: { start: l, end: r, label },
        },
        highlights: { updated: [`a-${left}`, `a-${right}`] },
      });
      left++;
      right--;
    }
  }

  if (effK > 0) {
    rev(0, n - 1, 'Reverse All', 4);
    rev(0, effK - 1, `Reverse [0..${effK - 1}]`, 5);
    rev(effK, n - 1, `Reverse [${effK}..${n - 1}]`, 6);
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 8, python: 10, typescript: 7 },
    explanation: `Rotated right by ${effK}: [${arr.join(', ')}].`,
    variables: { result: `[${arr.join(', ')}]` },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
    highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'rotate-array', approachId: 'reversal', frames, finalResult: `[${arr.join(', ')}]` };
}

export const rotateArrayAlgorithm: AlgorithmDefinition<RotateInput> = {
  id: 'rotate-array',
  slug: 'rotate-array',
  title: 'Rotate Array by K Steps',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'In-Place Reversal',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays', 'Two Pointers'],
  shortDescription: 'Rotate an array to the right by k steps in-place using three reversals.',
  problemStatement: 'Given an integer array nums and a non-negative integer k, rotate the array to the right by k positions in O(n) time and O(1) extra space.',
  inputFormat: 'Integer array nums and non-negative integer k.',
  outputFormat: 'Rotated array.',
  visualExplanation: 'Three in-place reversals (whole array, first k elements, remaining n-k elements) shift every element into its rotated position.',
  examples: [
    { input: 'nums = [1, 2, 3, 4, 5, 6, 7], k = 3', output: '[5, 6, 7, 1, 2, 3, 4]', explanation: 'Last 3 elements wrap to the front.' },
    { input: 'nums = [1, 2, 3], k = 5', output: '[2, 3, 1]', explanation: 'k % 3 = 2, rotating right by 2 positions.' },
  ],
  constraints: ['2 <= nums.length <= 12', '0 <= k <= 50'],
  intuition: ['Reversing the whole array puts the last k elements at the front in reverse order; reversing each segment restores their relative order.'],
  keyTakeaways: ['O(n) time and O(1) space without an auxiliary array.'],
  edgeCases: [{ label: 'k >= n', input: 'nums=[1,2,3], k=5', expected: '[2,3,1]' }],
  commonMistakes: ['Forgetting k = k % n when k exceeds array length.'],
  interviewFollowUps: ['How would you rotate left by k instead of right?'],
  defaultInput: { nums: [1, 2, 3, 4, 5, 6, 7], k: 3 },
  rawDefaultInputs: { nums: '1, 2, 3, 4, 5, 6, 7', k: '3' },
  inputFields: [
    { key: 'nums', label: 'Array (comma-separated)', placeholder: '1, 2, 3, 4, 5, 6, 7', type: 'number-array' },
    { key: 'k', label: 'Steps (k)', placeholder: '3', type: 'number' },
  ],
  inputSchema: rotateSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 2, 12);
    const k = Number(raw.k?.trim());
    if (!nums) return { success: false, error: 'Array must contain 2–12 comma-separated integers.' };
    if (Number.isNaN(k)) return { success: false, error: 'k must be a valid integer.' };
    const parsed = rotateSchema.safeParse({ nums, k });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'reversal',
      name: 'Three-Reversal Algorithm (Optimal)',
      tier: 'optimal',
      description: 'Reverses [0..n-1], [0..k-1], and [k..n-1] in-place.',
      intuition: 'Two reversals on a segment restore internal order while moving it across the boundary.',
      pseudocode: `k = k % n\nreverse(0, n-1)\nreverse(0, k-1)\nreverse(k, n-1)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Each element is swapped at most twice.',
      codeLanguage: 'typescript',
      displayCode: ROTATE_CODE,
      generateTrace: generateRotateTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> rotateArray(vector<int> nums, int k) {
    int n = static_cast<int>(nums.size());
    if (n == 0) return nums;
    k %= n;
    reverse(nums.begin(), nums.end());
    reverse(nums.begin(), nums.begin() + k);
    reverse(nums.begin() + k, nums.end());
    return nums;
}`,
    python: `def rotate_array(nums: list[int], k: int) -> list[int]:
    a = list(nums)
    n = len(a)
    if n == 0:
        return a
    k %= n
    a.reverse()
    a[:k] = reversed(a[:k])
    a[k:] = reversed(a[k:])
    return a`,
  },
  starterCode: {
    cpp: `vector<int> rotateArray(vector<int> nums, int k) {\n    return nums;\n}`,
    python: `def rotate_array(nums: list[int], k: int) -> list[int]:\n    return nums`,
    typescript: `function rotate(nums: number[], k: number): number[] {\n  return nums;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'nums=[1,2,3,4,5,6,7], k=3', expectedOutput: '[5,6,7,1,2,3,4]' },
    { id: 'tc-2', label: 'Wrap k > n', inputSummary: 'nums=[1,2,3], k=5', expectedOutput: '[2,3,1]' },
  ],
};
