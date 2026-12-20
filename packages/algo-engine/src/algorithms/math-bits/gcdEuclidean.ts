import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

export interface GcdInput {
  a: number;
  b: number;
}

const gcdSchema = z.object({
  a: z.number().int().min(-1_000_000_000).max(1_000_000_000),
  b: z.number().int().min(-1_000_000_000).max(1_000_000_000),
});

const CPP_CODE = `long long computeGcd(long long a, long long b) {
    a = llabs(a);
    b = llabs(b);
    while (b != 0) {
        long long rem = a % b;
        a = b;
        b = rem;
    }
    return a;
}`;

const PYTHON_CODE = `def compute_gcd(a: int, b: int) -> int:
    a, b = abs(a), abs(b)
    while b != 0:
        a, b = b, a % b
    return a`;

const TS_CODE = `function computeGcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const rem = a % b;
    a = b;
    b = rem;
  }
  return a;
}`;

function gcdVisual(a: number, b: number, rem?: number, summary?: string) {
  const items = [
    { id: 'val-a', index: 0, value: a },
    { id: 'val-b', index: 1, value: b },
  ];
  if (rem !== undefined) {
    items.push({ id: 'val-rem', index: 2, value: rem });
  }
  return {
    kind: 'array' as const,
    items,
    pointers: [
      { name: 'a', index: 0, color: 'cyan' as const },
      { name: 'b', index: 1, color: 'amber' as const },
    ],
    ...(summary ? { resultSummary: summary } : {}),
  };
}

function generateGcdTrace({ a: rawA, b: rawB }: GcdInput): VisualizationTrace {
  const frames: StepFrame[] = [];
  let step = 0;
  let a = Math.abs(rawA);
  let b = Math.abs(rawB);

  frames.push({
    stepIndex: step++,
    operationId: 'init-abs',
    lineNumber: 2,
    lineNumbers: { cpp: 2, python: 2, typescript: 2 },
    eventType: 'init',
    explanation: `Normalize both inputs to non-negative integers: a = ${a}, b = ${b}.`,
    variables: { a, b },
    visualState: gcdVisual(a, b),
    highlights: {},
  });

  let iter = 0;
  while (b !== 0) {
    iter++;
    frames.push({
      stepIndex: step++,
      operationId: 'check-while',
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 3, typescript: 4 },
      eventType: 'compare',
      loopIteration: iter,
      explanation: `Iteration ${iter}: Check while condition b != 0 (${b} != 0 is true).`,
      variables: { a, b },
      condition: { expression: `${b} != 0`, result: true },
      visualState: gcdVisual(a, b),
      highlights: { comparing: ['val-a', 'val-b'] },
    });

    const rem = a % b;
    frames.push({
      stepIndex: step++,
      operationId: 'compute-rem',
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 4, typescript: 5 },
      eventType: 'update',
      loopIteration: iter,
      explanation: `Compute remainder rem = a % b = ${a} % ${b} = ${rem}.`,
      variables: { a, b, rem },
      calculation: `${a} % ${b} = ${rem}`,
      visualState: gcdVisual(a, b, rem),
      highlights: { active: ['val-rem'] },
    });

    a = b;
    b = rem;
    frames.push({
      stepIndex: step++,
      operationId: 'shift-pair',
      lineNumber: 6,
      lineNumbers: { cpp: 6, python: 4, typescript: 6 },
      eventType: 'pointer-move',
      loopIteration: iter,
      explanation: `Shift pair: a becomes ${a} (previous b), b becomes ${b} (remainder).`,
      variables: { a, b },
      visualState: gcdVisual(a, b),
      highlights: { updated: ['val-a', 'val-b'] },
    });
  }

  frames.push({
    stepIndex: step++,
    operationId: 'exit-while',
    lineNumber: 4,
    lineNumbers: { cpp: 4, python: 3, typescript: 4 },
    eventType: 'compare',
    explanation: 'Check while condition b != 0 (0 != 0 is false). Exit loop.',
    variables: { a, b: 0 },
    condition: { expression: '0 != 0', result: false },
    visualState: gcdVisual(a, 0),
    highlights: {},
  });

  frames.push({
    stepIndex: step++,
    operationId: 'return-gcd',
    lineNumber: 9,
    lineNumbers: { cpp: 9, python: 5, typescript: 9 },
    eventType: 'complete',
    explanation: `Since b is 0, return a = ${a} as the Greatest Common Divisor.`,
    variables: { a, b: 0, gcd: a },
    visualState: gcdVisual(a, 0, undefined, `GCD = ${a}`),
    highlights: { solutionPath: ['val-a'] },
  });

  return {
    algorithmId: 'gcd-euclidean',
    approachId: 'euclidean',
    frames,
    finalResult: String(a),
  };
}

export const gcdEuclideanAlgorithm: AlgorithmDefinition<GcdInput> = {
  id: 'gcd-euclidean',
  slug: 'gcd-euclidean',
  title: 'GCD via Euclidean Algorithm',
  topic: 'math-bits',
  topicLabel: 'Math & Bit Manipulation',
  subtopic: 'Beginner: Number Properties & Hashing',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  publicationStatus: 'Published',
  capabilities: {
    referenceCode: true,
    visualization: true,
    educationalContent: true,
    executionTested: true,
  },
  visualizerKind: 'array',
  prerequisites: ['Modulo Arithmetic', 'Loops'],
  shortDescription: 'Find the greatest common divisor of two integers using repeated modulo reduction.',
  problemStatement:
    'Given two integers a and b (not both zero), compute their Greatest Common Divisor (GCD), the largest positive integer that divides both a and b.',
  inputFormat: 'Two integers a and b.',
  outputFormat: 'A single integer: gcd(a, b).',
  visualExplanation:
    'The Euclidean identity gcd(a, b) = gcd(b, a % b) shrinks the numbers rapidly until the remainder becomes 0.',
  examples: [
    { input: 'a = 48, b = 18', output: '6', explanation: 'gcd(48, 18) -> gcd(18, 12) -> gcd(12, 6) -> gcd(6, 0) = 6.' },
    { input: 'a = 48, b = 19', output: '1', explanation: '48 and 19 are coprime, so their GCD is 1.' },
  ],
  constraints: ['0 <= |a|, |b| <= 10^9', '|a| + |b| > 0'],
  intuition: [
    'Any divisor of both a and b also divides a - k*b, and therefore divides a % b.',
    'Replacing (a, b) with (b, a % b) reduces b by at least half every two steps.',
  ],
  keyTakeaways: ['O(log(min(a, b))) time and O(1) space.'],
  edgeCases: [
    { label: 'One zero input', input: 'a = 0, b = 25', expected: '25' },
    { label: 'Coprime pair', input: 'a = 48, b = 19', expected: '1' },
  ],
  commonMistakes: ['Forgetting to handle b == 0 before taking a % b.'],
  interviewFollowUps: ['How does the Extended Euclidean Algorithm also find x, y in ax + by = gcd(a, b)?'],
  defaultInput: { a: 48, b: 18 },
  rawDefaultInputs: { a: '48', b: '18' },
  inputFields: [
    { key: 'a', label: 'First Integer (a)', placeholder: '48', type: 'number' },
    { key: 'b', label: 'Second Integer (b)', placeholder: '18', type: 'number' },
  ],
  inputSchema: gcdSchema,
  parseRawInputs: (raw) => {
    const a = Number((raw.a ?? '').trim());
    const b = Number((raw.b ?? '').trim());
    if (Number.isNaN(a) || Number.isNaN(b) || !Number.isInteger(a) || !Number.isInteger(b)) {
      return { success: false, error: 'Both a and b must be integers.' };
    }
    const parsed = gcdSchema.safeParse({ a, b });
    if (!parsed.success) return { success: false, error: 'Inputs must be in [-10^9, 10^9].' };
    if (a === 0 && b === 0) return { success: false, error: 'a and b cannot both be 0.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'euclidean',
      name: 'Euclidean Algorithm (Optimal)',
      tier: 'optimal',
      description: 'Reduces (a, b) to (b, a % b) until b == 0.',
      intuition: 'gcd(a, b) = gcd(b, a % b).',
      pseudocode: `while b != 0:\n  rem = a % b\n  a = b; b = rem\nreturn a`,
      timeComplexity: 'O(log(min(a, b)))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Fibonacci numbers form the worst case, giving logarithmic steps.',
      codeLanguage: 'typescript',
      displayCode: TS_CODE,
      generateTrace: generateGcdTrace,
    },
  ],
  verifiedSolutions: {
    cpp: CPP_CODE,
    python: PYTHON_CODE,
  },
  starterCode: {
    cpp: `long long computeGcd(long long a, long long b) {\n    return 1;\n}`,
    python: `def compute_gcd(a: int, b: int) -> int:\n    return 1`,
    typescript: `function computeGcd(a: number, b: number): number {\n  return 1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '48 18', expectedOutput: '6' },
    { id: 'tc-2', label: 'Coprime', inputSummary: '48 19', expectedOutput: '1' },
    { id: 'tc-3', label: 'Zero Input', inputSummary: '0 25', expectedOutput: '25' },
  ],
};
