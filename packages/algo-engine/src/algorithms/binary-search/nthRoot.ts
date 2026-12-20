import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const nthRootSchema = z.object({
  n: z.number().int().min(1).max(10),
  m: z.number().int().min(1).max(100000),
});

type NthRootInput = z.infer<typeof nthRootSchema>;

const NTH_ROOT_CODE = `function nthRoot(n: number, m: number): number {
  let low = 1, high = m;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    let prod = 1;
    for (let i = 0; i < n; i++) {
      prod *= mid;
      if (prod > m) break;
    }
    if (prod === m) return mid;
    if (prod < m) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}`;

function generateNthRootTrace({ n, m }: NthRootInput): VisualizationTrace {
  const cap = Math.min(m, 16);
  const items = Array.from({ length: cap }, (_, i) => ({
    id: `a-${i}`,
    index: i,
    value: i + 1,
  }));

  let low = 1;
  let high = m;
  let found = -1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 5, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Search exact ${n}-th root of ${m} in [1 .. ${m}].`,
      variables: { n, m, low, high },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    let prod = 1;
    let overflow = false;
    for (let i = 0; i < n; i++) {
      prod *= mid;
      if (prod > m) {
        overflow = true;
        break;
      }
    }

    frames.push({
      stepIndex: frames.length,
      lineNumber: prod === m ? 10 : prod < m ? 11 : 12,
      lineNumbers: { cpp: prod === m ? 14 : 15, python: prod === m ? 12 : prod < m ? 15 : 17, typescript: prod === m ? 10 : prod < m ? 11 : 12 },
      eventType: 'compare',
      explanation: `Test mid = ${mid}: ${mid}^${n} ${overflow ? `> ${m}` : `= ${prod}`} ${
        prod === m ? '(exact match!)' : prod < m ? `(too small, low=${mid + 1})` : `(too large, high=${mid - 1})`
      }.`,
      variables: { low, mid, high, powerValue: overflow ? `>${m}` : prod },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: mid <= cap ? (prod === m ? { solutionPath: [`a-${mid - 1}`] } : { comparing: [`a-${mid - 1}`] }) : {},
    });

    if (prod === m) {
      found = mid;
      break;
    }
    if (prod < m) low = mid + 1;
    else high = mid - 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: found === -1 ? 14 : 10,
    lineNumbers: { cpp: found === -1 ? 18 : 14, python: 18, typescript: found === -1 ? 14 : 10 },
    eventType: 'complete',
    explanation: found === -1 ? `No integer x satisfies x^${n} = ${m}. Returning -1.` : `Exact ${n}-th root of ${m} is ${found}.`,
    variables: { result: found },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `${n}-th root = ${found}` },
    highlights: found > 0 && found <= cap ? { solutionPath: [`a-${found - 1}`] } : {},
  });

  return { algorithmId: 'nth-root', approachId: 'binary-search', frames, finalResult: String(found) };
}

export const nthRootAlgorithm: AlgorithmDefinition<NthRootInput> = {
  id: 'nth-root',
  slug: 'nth-root',
  title: 'Nth Root of an Integer',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Square Root of Integer (Floor)'],
  shortDescription: 'Find exact integer x such that x^n = m, or -1 if none exists.',
  problemStatement: 'Given positive integers n and m, find the integer x such that x^n == m. If no such integer exists, return -1.',
  inputFormat: 'Two positive integers n and m.',
  outputFormat: 'Integer x or -1.',
  visualExplanation: 'Because x^n increases monotonically for x >= 1, we binary search [1..m] and short-circuit power multiplication whenever product exceeds m.',
  examples: [
    { input: 'n = 3, m = 27', output: '3', explanation: '3^3 = 27.' },
    { input: 'n = 4, m = 69', output: '-1', explanation: '2^4 = 16 and 3^4 = 81; no integer root exists.' },
  ],
  constraints: ['1 <= n <= 30', '1 <= m <= 10^9'],
  intuition: ['Early-exit multiplication avoids 64-bit overflow when mid^n grows huge.'],
  keyTakeaways: ['Always guard exponentiation against overflow when binary searching roots.'],
  edgeCases: [{ label: 'n = 1', input: 'n=1, m=42', expected: '42' }],
  commonMistakes: ['Computing Math.pow(mid, n) directly and overflowing or losing precision.'],
  interviewFollowUps: ['How does complexity change if n is large? (O(n log m) or O(log n log m) with binary exp).'],
  defaultInput: { n: 3, m: 27 },
  rawDefaultInputs: { n: '3', m: '27' },
  inputFields: [
    { key: 'n', label: 'Root n', placeholder: '3', type: 'number' },
    { key: 'm', label: 'Target m', placeholder: '27', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const parsed = nthRootSchema.safeParse({ n: Number(raw.n), m: Number(raw.m) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'n in [1,10] and m in [1,100000] required.' };
  },
  inputSchema: nthRootSchema,
  approaches: [
    {
      id: 'binary-search',
      name: 'Binary Search with Overflow Guard',
      tier: 'optimal',
      description: 'Binary search [1..m] with early-stop multiplication.',
      intuition: 'Stop multiplying as soon as product exceeds m.',
      pseudocode: 'while low<=high: compute mid^n stopping if > m; compare with m',
      timeComplexity: 'O(n log m)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(log m) binary search steps, each multiplying at most n times.',
      codeLanguage: 'typescript',
      displayCode: NTH_ROOT_CODE,
      generateTrace: generateNthRootTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\nusing namespace std;\nint main() {\n  long long n, m; if (!(cin >> n >> m)) return 0;\n  long long low = 1, high = m;\n  while (low <= high) {\n    long long mid = low + (high - low) / 2;\n    long long prod = 1;\n    int cmp = 0;\n    for (long long i = 0; i < n; i++) {\n      if (prod > m / mid) { cmp = 1; break; }\n      prod *= mid;\n    }\n    if (cmp == 0) cmp = (prod == m ? 0 : (prod < m ? -1 : 1));\n    if (cmp == 0) { cout << mid; return 0; }\n    if (cmp < 0) low = mid + 1;\n    else high = mid - 1;\n  }\n  cout << -1;\n  return 0;\n}`,
    python: `import sys\nparts = sys.stdin.read().strip().split()\nn, m = int(parts[0]), int(parts[1])\nlow, high, ans = 1, m, -1\nwhile low <= high:\n    mid = (low + high) // 2\n    prod = 1\n    for _ in range(n):\n        prod *= mid\n        if prod > m:\n            break\n    if prod == m:\n        ans = mid\n        break\n    if prod < m:\n        low = mid + 1\n    else:\n        high = mid - 1\nprint(ans)`,
  },
  starterCode: {
    cpp: `#include <iostream>\nusing namespace std;\nint nthRoot(int n, int m) {\n  // TODO\n  return -1;\n}`,
    python: `def nth_root(n: int, m: int) -> int:\n    # TODO\n    return -1`,
    typescript: NTH_ROOT_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Cube Root 27', inputSummary: '3 27', expectedOutput: '3' },
    { id: 'tc-2', label: 'Non-Integer Root', inputSummary: '4 69', expectedOutput: '-1' },
    { id: 'tc-3', label: 'First Root', inputSummary: '1 15', expectedOutput: '15' },
  ],
};
