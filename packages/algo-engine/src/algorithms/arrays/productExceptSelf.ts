import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const prodSchema = z.object({
  nums: z.array(z.number().int().min(-50).max(50)).min(2).max(10),
});

type ProdInput = z.infer<typeof prodSchema>;

const PROD_CODE = `function productExceptSelf(nums: number[]): number[] {
  const n = nums.length, res = new Array(n).fill(1);
  let prefix = 1;
  for (let i = 0; i < n; i++) { res[i] = prefix; prefix *= nums[i]; }
  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) { res[i] *= suffix; suffix *= nums[i]; }
  return res;
}`;

function generateProdTrace({ nums }: ProdInput): VisualizationTrace {
  const n = nums.length;
  const res = new Array<number>(n).fill(1);
  const makeItems = () => res.map((value, index) => ({ id: `a-${index}`, index, value }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Initialize output array res = [1, ..., 1] for input [${nums.join(', ')}].`,
      variables: { prefix: 1, suffix: 1 },
      visualState: { kind: 'array', items: makeItems(), pointers: [] },
      highlights: {},
    },
  ];

  let prefix = 1;
  for (let i = 0; i < n; i++) {
    res[i] = prefix;
    prefix *= nums[i]!;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 9, python: 7, typescript: 4 },
      eventType: 'update',
      explanation: `Prefix pass i=${i}: res[${i}] = ${res[i]}, next prefix = ${prefix}.`,
      variables: { i, resI: res[i]!, prefix },
      visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'i', index: i, color: 'blue' }] },
      highlights: { updated: [`a-${i}`] },
    });
  }

  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    res[i] = res[i]! * suffix;
    suffix *= nums[i]!;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 11, python: 11, typescript: 6 },
      eventType: 'update',
      explanation: `Suffix pass i=${i}: multiply by suffix -> res[${i}] = ${res[i]}, next suffix = ${suffix}.`,
      variables: { i, resI: res[i]!, suffix },
      visualState: { kind: 'array', items: makeItems(), pointers: [{ name: 'i', index: i, color: 'violet' }] },
      highlights: { done: [`a-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 12, python: 12, typescript: 7 },
    eventType: 'complete',
    explanation: `Product except self = [${res.join(', ')}].`,
    variables: { result: res.join(' ') },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: res.join(' ') },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'product-except-self', approachId: 'prefix-suffix', frames, finalResult: res.join(' ') };
}

export const productExceptSelfAlgorithm: AlgorithmDefinition<ProdInput> = {
  id: 'product-except-self',
  slug: 'product-except-self',
  title: 'Product of Array Except Self',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Prefix & Suffix Products',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Compute product of all elements except nums[i] in O(n) without division.',
  problemStatement: 'Given an integer array nums, return an array answer such that answer[i] equals the product of all elements of nums except nums[i], without using division.',
  inputFormat: 'Integer array nums of length >= 2.',
  outputFormat: 'Space-separated product array.',
  visualExplanation: 'Two passes over the result array: left-to-right stores prefix products, right-to-left multiplies by suffix products.',
  examples: [
    { input: 'nums=[1, 2, 3, 4]', output: '24 12 8 6', explanation: 'For index 1: 1 * 3 * 4 = 12.' },
    { input: 'nums=[-1, 1, 0, -3, 3]', output: '0 0 9 0 0', explanation: 'Only index 2 (0) has non-zero product of all other elements.' },
  ],
  constraints: ['2 <= n <= 10^5'],
  intuition: ['Prefix * Suffix cleanly handles zeros without any division-by-zero bugs.'],
  keyTakeaways: ['O(n) time and O(1) auxiliary space (excluding output array).'],
  edgeCases: [{ label: 'Contains zero', input: 'nums=[-1, 1, 0, -3, 3]', expected: '0 0 9 0 0' }],
  commonMistakes: ['Dividing total product by nums[i], which crashes when nums[i] == 0.'],
  interviewFollowUps: ['Can you do it in a single pass? (Yes, updating prefix and suffix from opposite ends).'],
  defaultInput: { nums: [1, 2, 3, 4] },
  rawDefaultInputs: { nums: '1, 2, 3, 4' },
  inputFields: [{ key: 'nums', label: 'Array nums', placeholder: '1, 2, 3, 4', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 2, 10);
    if (!arr) return { success: false, error: 'Provide 2–10 integers.' };
    const parsed = prodSchema.safeParse({ nums: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be -50..50.' };
  },
  inputSchema: prodSchema,
  approaches: [
    {
      id: 'prefix-suffix',
      name: 'Prefix & Suffix Product Passes',
      tier: 'optimal',
      description: 'Two linear passes accumulating prefix and suffix products.',
      intuition: 'answer[i] = product(0..i-1) * product(i+1..n-1).',
      pseudocode: 'left pass writes prefix; right pass multiplies suffix',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Two passes with 2 scalar accumulators.',
      codeLanguage: 'typescript',
      displayCode: PROD_CODE,
      generateTrace: generateProdTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  vector<long long> res(n, 1);\n  long long p = 1;\n  for (int i = 0; i < n; i++) { res[i] = p; p *= a[i]; }\n  long long s = 1;\n  for (int i = n - 1; i >= 0; i--) { res[i] *= s; s *= a[i]; }\n  for (int i = 0; i < n; i++) cout << (i ? " " : "") << res[i];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nres = [1] * n\np = 1\nfor i in range(n):\n    res[i] = p\n    p *= a[i]\ns = 1\nfor i in range(n - 1, -1, -1):\n    res[i] *= s\n    s *= a[i]\nprint(' '.join(map(str, res)))`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvector<int> productExceptSelf(vector<int>& nums) { return {}; }`,
    python: `def product_except_self(nums: list[int]) -> list[int]:\n    return []`,
    typescript: PROD_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '4\n1 2 3 4', expectedOutput: '24 12 8 6' },
    { id: 'tc-2', label: 'With Zero', inputSummary: '5\n-1 1 0 -3 3', expectedOutput: '0 0 9 0 0' },
  ],
};
