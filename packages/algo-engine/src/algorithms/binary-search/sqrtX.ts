import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const sqrtSchema = z.object({
  n: z.number().int().min(0).max(10000),
});

type SqrtInput = z.infer<typeof sqrtSchema>;

const SQRT_CODE = `function floorSqrt(n: number): number {
  if (n < 2) return n;
  let low = 1, high = Math.floor(n / 2), ans = 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (mid * mid <= n) {
      ans = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  return ans;
}`;

function generateSqrtTrace({ n }: SqrtInput): VisualizationTrace {
  const cap = Math.min(Math.max(n, 4), 16);
  const candidates = Array.from({ length: cap + 1 }, (_, i) => ({
    id: `a-${i}`,
    index: i,
    value: i,
  }));

  if (n < 2) {
    return {
      algorithmId: 'sqrt-x',
      approachId: 'binary-search',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 2,
          lineNumbers: { cpp: 5, python: 4, typescript: 2 },
          eventType: 'complete',
          explanation: `Base case n = ${n}: floor(sqrt(${n})) = ${n}.`,
          variables: { n, ans: n },
          visualState: { kind: 'array', items: candidates, pointers: [], resultSummary: `sqrt(${n}) = ${n}` },
          highlights: { solutionPath: [`a-${n}`] },
        },
      ],
      finalResult: String(n),
    };
  }

  let low = 1;
  let high = Math.floor(n / 2);
  let ans = 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 6, python: 6, typescript: 3 },
      eventType: 'init',
      explanation: `Search floor(sqrt(${n})) in [1 .. ${high}].`,
      variables: { n, low, high, ans },
      visualState: { kind: 'array', items: candidates, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const sq = mid * mid;
    const valid = sq <= n;
    if (valid) ans = mid;

    const pointers = [
      ...(low <= cap ? [{ name: 'low', index: low, color: 'blue' as const }] : []),
      ...(mid <= cap ? [{ name: 'mid', index: mid, color: 'cyan' as const }] : []),
      ...(high <= cap ? [{ name: 'high', index: high, color: 'violet' as const }] : []),
    ];

    frames.push({
      stepIndex: frames.length,
      lineNumber: valid ? 7 : 9,
      lineNumbers: { cpp: valid ? 9 : 10, python: valid ? 9 : 13, typescript: valid ? 7 : 9 },
      eventType: 'compare',
      explanation: `Check mid = ${mid}: ${mid}^2 = ${sq} ${valid ? `<= ${n} (valid, ans=${mid}, low=mid+1)` : `> ${n} (too large, high=mid-1)`}.`,
      variables: { low, mid, high, square: sq, ans },
      visualState: { kind: 'array', items: candidates, pointers },
      highlights: mid <= cap ? (valid ? { done: [`a-${mid}`] } : { comparing: [`a-${mid}`] }) : {},
    });

    if (valid) low = mid + 1;
    else high = mid - 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 12, python: 14, typescript: 11 },
    eventType: 'complete',
    explanation: `Largest integer whose square <= ${n} is ${ans}.`,
    variables: { ans },
    visualState: {
      kind: 'array',
      items: candidates,
      pointers: ans <= cap ? [{ name: 'ans', index: ans, color: 'emerald' }] : [],
      resultSummary: `floor(sqrt(${n})) = ${ans}`,
    },
    highlights: ans <= cap ? { solutionPath: [`a-${ans}`] } : {},
  });

  return { algorithmId: 'sqrt-x', approachId: 'binary-search', frames, finalResult: String(ans) };
}

export const sqrtXAlgorithm: AlgorithmDefinition<SqrtInput> = {
  id: 'sqrt-x',
  slug: 'sqrt-x',
  title: 'Square Root of Integer (Floor)',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search'],
  shortDescription: 'Compute floor(sqrt(n)) in O(log n) without floating-point sqrt.',
  problemStatement: 'Given a non-negative integer n, return the floor of its square root — the largest integer x such that x * x <= n.',
  inputFormat: 'Single non-negative integer n.',
  outputFormat: 'Integer floor(sqrt(n)).',
  visualExplanation: 'Since f(x) = x^2 is strictly increasing for x >= 0, binary search on [1 .. n/2] finds the boundary where mid^2 <= n.',
  examples: [
    { input: 'n = 28', output: '5', explanation: '5^2 = 25 <= 28 while 6^2 = 36 > 28.' },
    { input: 'n = 16', output: '4', explanation: '4^2 = 16.' },
  ],
  constraints: ['0 <= n <= 10^9'],
  intuition: ['Any x > n/2 (for n >= 2) has x^2 > n, so [1..n/2] is a tight search space.'],
  keyTakeaways: ['Use division n / mid >= mid or 64-bit integers in C++ to avoid mid * mid overflow.'],
  edgeCases: [{ label: 'n = 0 or 1', input: 'n = 0', expected: '0' }],
  commonMistakes: ['Signed 32-bit overflow when computing mid * mid for large n.'],
  interviewFollowUps: ['How would you compute sqrt(n) to 6 decimal places?'],
  defaultInput: { n: 28 },
  rawDefaultInputs: { n: '28' },
  inputFields: [{ key: 'n', label: 'Integer n', placeholder: '28', type: 'number' }],
  parseRawInputs: (raw) => {
    const n = Number(raw.n);
    const parsed = sqrtSchema.safeParse({ n });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'n must be an integer in [0, 10000].' };
  },
  inputSchema: sqrtSchema,
  approaches: [
    {
      id: 'binary-search',
      name: 'Binary Search on Answer',
      tier: 'optimal',
      description: 'Search [1..n/2] comparing mid^2 against n.',
      intuition: 'Monotonicity of x^2 lets us discard half the candidate roots every step.',
      pseudocode: 'while low <= high: if mid*mid <= n -> ans=mid, low=mid+1 else high=mid-1',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Halves the [1..n/2] range each iteration.',
      codeLanguage: 'typescript',
      displayCode: SQRT_CODE,
      generateTrace: generateSqrtTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  long long n; if (!(cin >> n)) return 0;\n  if (n < 2) { cout << n; return 0; }\n  long long low = 1, high = n / 2, ans = 1;\n  while (low <= high) {\n    long long mid = low + (high - low) / 2;\n    if (mid <= n / mid) { ans = mid; low = mid + 1; }\n    else high = mid - 1;\n  }\n  cout << ans;\n  return 0;\n}`,
    python: `import sys\nn = int(sys.stdin.read().strip().split()[-1])\nif n < 2:\n    print(n)\nelse:\n    low, high, ans = 1, n // 2, 1\n    while low <= high:\n        mid = (low + high) // 2\n        if mid * mid <= n:\n            ans = mid\n            low = mid + 1\n        else:\n            high = mid - 1\n    print(ans)`,
  },
  starterCode: {
    cpp: `#include <iostream>\nusing namespace std;\nlong long floorSqrt(long long n) {\n  // TODO\n  return 0;\n}\nint main() { long long n; cin >> n; cout << floorSqrt(n); }`,
    python: `def floor_sqrt(n: int) -> int:\n    # TODO\n    return 0`,
    typescript: SQRT_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Perfect Square', inputSummary: '16', expectedOutput: '4' },
    { id: 'tc-2', label: 'Non-Perfect Square', inputSummary: '28', expectedOutput: '5' },
    { id: 'tc-3', label: 'Zero Base Case', inputSummary: '0', expectedOutput: '0' },
  ],
};
