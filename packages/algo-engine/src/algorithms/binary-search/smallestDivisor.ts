import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const divisorSchema = z.object({
  nums: z.array(z.number().int().min(1).max(1000)).min(1).max(12),
  threshold: z.number().int().min(1).max(10000),
});

type DivisorInput = z.infer<typeof divisorSchema>;

const DIVISOR_CODE = `function smallestDivisor(nums: number[], threshold: number): number {
  let low = 1, high = Math.max(...nums);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let sum = 0;
    for (const x of nums) sum += Math.ceil(x / mid);
    if (sum <= threshold) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateDivisorTrace({ nums, threshold }: DivisorInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 1;
  let high = Math.max(...nums);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 8, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Search smallest divisor d in [1 .. ${high}] with sum(ceil(x/d)) <= ${threshold}.`,
      variables: { low, high, threshold },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const sum = nums.reduce((acc, x) => acc + Math.ceil(x / mid), 0);
    const ok = sum <= threshold;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 7 : 8,
      lineNumbers: ok ? { cpp: 13, python: 8, typescript: 7 } : { cpp: 13, python: 10, typescript: 8 },
      eventType: 'compare',
      explanation: `Divisor mid = ${mid}: ceiling sum = ${sum} (threshold ${threshold}) → ${ok ? 'valid, try smaller (high=mid)' : 'sum too large, increase divisor (low=mid+1)'}.`,
      variables: { low, high, divisorMid: mid, ceilingSum: sum, threshold, valid: ok },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: items.map((x) => x.id) } : { comparing: items.map((x) => x.id) },
    });
    if (ok) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 15, python: 11, typescript: 10 },
    eventType: 'complete',
    explanation: `Smallest valid divisor is ${low}.`,
    variables: { smallestDivisor: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Divisor = ${low}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'smallest-divisor', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const smallestDivisorAlgorithm: AlgorithmDefinition<DivisorInput> = {
  id: 'smallest-divisor',
  slug: 'smallest-divisor',
  title: 'Smallest Divisor Given a Threshold',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Koko Eating Bananas'],
  shortDescription: 'Find the smallest positive divisor such that sum of ceil(nums[i]/d) <= threshold.',
  problemStatement: 'Given an array of positive integers nums and an integer threshold >= nums.length, find the smallest positive integer divisor d such that sum(ceil(nums[i] / d)) <= threshold.',
  inputFormat: 'Positive integer array nums and integer threshold.',
  outputFormat: 'Smallest integer divisor d.',
  visualExplanation: 'Larger divisors produce smaller quotients. Binary search [1..max(nums)] for the leftmost divisor keeping the ceiling sum <= threshold.',
  examples: [
    { input: 'nums=[1, 2, 5, 9], threshold=6', output: '5', explanation: 'At d=5: ceil(1/5)+ceil(2/5)+ceil(5/5)+ceil(9/5) = 1+1+1+2 = 5 <= 6.' },
    { input: 'nums=[2, 4, 9], threshold=3', output: '9', explanation: 'When threshold equals length, divisor must be max(nums) = 9.' },
  ],
  constraints: ['1 <= nums.length <= 5*10^4', 'nums.length <= threshold'],
  intuition: ['Identical monotonic structure to Koko Eating Bananas, where threshold acts as max hours.'],
  keyTakeaways: ['Integer ceiling in C++/Python is (x + d - 1) // d.'],
  edgeCases: [{ label: 'threshold == nums.length', input: 'nums=[2,4,9], threshold=3', expected: '9' }],
  commonMistakes: ['Starting low at 0 (causes division by zero).'],
  interviewFollowUps: ['What if threshold < nums.length? (No divisor can make each ceil < 1).'],
  defaultInput: { nums: [1, 2, 5, 9], threshold: 6 },
  rawDefaultInputs: { nums: '1, 2, 5, 9', threshold: '6' },
  inputFields: [
    { key: 'nums', label: 'Array nums', placeholder: '1, 2, 5, 9', type: 'number-array' },
    { key: 'threshold', label: 'Threshold', placeholder: '6', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!arr) return { success: false, error: 'nums must be 1–12 integers.' };
    const parsed = divisorSchema.safeParse({ nums: arr, threshold: Number(raw.threshold) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid nums or threshold.' };
  },
  inputSchema: divisorSchema,
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Divisor',
      tier: 'optimal',
      description: 'Binary search [1..max(nums)] checking ceiling sum <= threshold.',
      intuition: 'Quotient sum decreases monotonically as divisor grows.',
      pseudocode: 'binary search d in [1..max]; check sum((x+d-1)//d) <= threshold',
      timeComplexity: 'O(n log(max(nums)))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(log M) binary search steps with O(n) summation.',
      codeLanguage: 'typescript',
      displayCode: DIVISOR_CODE,
      generateTrace: generateDivisorTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, t; if (!(cin >> n >> t)) return 0;\n  vector<int> a(n); int hi = 1;\n  for (int i = 0; i < n; i++) { cin >> a[i]; hi = max(hi, a[i]); }\n  int lo = 1;\n  while (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    long long s = 0;\n    for (int x : a) s += (x + mid - 1) / mid;\n    if (s <= t) hi = mid; else lo = mid + 1;\n  }\n  cout << lo;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, t = data[0], data[1]\na = data[2:2+n]\nlo, hi = 1, max(a)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if sum((x + mid - 1) // mid for x in a) <= t:\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint smallestDivisor(vector<int>& nums, int threshold) {\n  // TODO\n  return 1;\n}`,
    python: `def smallest_divisor(nums: list[int], threshold: int) -> int:\n    # TODO\n    return 1`,
    typescript: DIVISOR_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard Case', inputSummary: '4 6\n1 2 5 9', expectedOutput: '5' },
    { id: 'tc-2', label: 'Tight Threshold', inputSummary: '3 3\n2 4 9', expectedOutput: '9' },
  ],
};
