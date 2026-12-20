import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const powSchema = z.object({
  base: z.number().int().min(1).max(20),
  exp: z.number().int().min(0).max(20),
});

type PowInput = z.infer<typeof powSchema>;

const POW_CODE = `function binPow(base: number, exp: number): number {
  let res = 1;
  while (exp > 0) {
    if (exp & 1) res *= base;
    base *= base;
    exp >>= 1;
  }
  return res;
}`;

function generatePowTrace({ base, exp }: PowInput): VisualizationTrace {
  let b = base;
  let e = exp;
  let res = 1;
  const frames: StepFrame[] = [];
  const history: Array<{ id: string; label: string; value: string | number }> = [];

  while (e > 0) {
    const odd = (e & 1) === 1;
    if (odd) res *= b;
    history.push({ id: `s-${history.length}`, label: `exp=${e} (${odd ? 'odd' : 'even'})`, value: res });
    frames.push({
      stepIndex: frames.length,
      lineNumber: odd ? 4 : 5,
      lineNumbers: { cpp: odd ? 4 : 5, python: odd ? 4 : 6, typescript: odd ? 4 : 5 },
      explanation: `exp=${e} (${odd ? `odd → res *= ${b} = ${res}` : 'even → skip multiply'}), square base → ${b * b}.`,
      variables: { base: b, exp: e, oddBit: odd ? 1 : 0, res },
      visualState: { kind: 'grid1d', cells: [...history] },
      highlights: { updated: [`s-${history.length - 1}`] },
    });
    b *= b;
    e >>= 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 7, python: 8, typescript: 8 },
    explanation: `${base}^${exp} = ${res}.`,
    variables: { result: res },
    visualState: {
      kind: 'grid1d',
      cells: history.length ? history : [{ id: 's-0', label: `${base}^0`, value: 1 }],
      resultSummary: `${base}^${exp} = ${res}`,
    },
    highlights: {},
  });

  return { algorithmId: 'binary-exponentiation', approachId: 'bit-pow', frames, finalResult: String(res) };
}

export const binaryExpAlgorithm: AlgorithmDefinition<PowInput> = {
  id: 'binary-exponentiation',
  slug: 'binary-exponentiation',
  title: 'Binary Exponentiation (Fast Power)',
  topic: 'math-bits',
  topicLabel: 'Math & Bit Manipulation',
  subtopic: 'Bitwise Exponentiation',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Bit Manipulation'],
  shortDescription: 'Compute a^b in O(log b) multiplications using binary decomposition of the exponent.',
  problemStatement: 'Given base and non-negative exponent exp, compute base^exp in O(log exp) time.',
  inputFormat: 'Integers base (1..20) and exp (0..20).',
  outputFormat: 'Computed power base^exp.',
  visualExplanation: 'Inspects the least significant bit of exp: multiplies result by base when bit is 1, squares base, and shifts exp right by 1.',
  examples: [
    { input: 'base = 3, exp = 5', output: '243', explanation: '5 = 101₂ → 3^1 · 3^4 = 243.' },
    { input: 'base = 2, exp = 10', output: '1024', explanation: 'Squaring 4 times computes 2^10 = 1024.' },
  ],
  constraints: ['1 <= base <= 20', '0 <= exp <= 20'],
  intuition: ['Repeated squaring halves the exponent every iteration.'],
  keyTakeaways: ['O(log exp) time and O(1) space; essential for modular inverse & matrix exponentiation.'],
  edgeCases: [{ label: 'exp = 0', input: 'base=5, exp=0', expected: '1' }],
  commonMistakes: ['Forgetting to take `% mod` after every multiplication in modular exponentiation.'],
  interviewFollowUps: ['How do you compute a^b mod m when m is prime and b is huge? (Fermat’s Little Theorem).'],
  defaultInput: { base: 3, exp: 5 },
  rawDefaultInputs: { base: '3', exp: '5' },
  inputFields: [
    { key: 'base', label: 'Base (1–20)', placeholder: '3', type: 'number' },
    { key: 'exp', label: 'Exponent (0–20)', placeholder: '5', type: 'number' },
  ],
  inputSchema: powSchema,
  parseRawInputs: (raw) => {
    const base = Number(raw.base?.trim());
    const exp = Number(raw.exp?.trim());
    const parsed = powSchema.safeParse({ base, exp });
    if (!parsed.success) return { success: false, error: 'Base must be 1–20 and exp 0–20.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'bit-pow',
      name: 'Iterative Bitwise Squaring (Optimal)',
      tier: 'optimal',
      description: 'Processes exponent bits right-to-left.',
      intuition: 'Square base and multiply on set bits.',
      pseudocode: `res = 1\nwhile exp > 0:\n  if exp & 1: res *= base\n  base *= base; exp >>= 1\nreturn res`,
      timeComplexity: 'O(log exp)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most log2(exp) + 1 iterations.',
      codeLanguage: 'typescript',
      displayCode: POW_CODE,
      generateTrace: generatePowTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `long long binPow(long long base, long long exp) {
    long long res = 1;
    while (exp > 0) {
        if (exp & 1LL) res *= base;
        base *= base;
        exp >>= 1;
    }
    return res;
}`,
    python: `def bin_pow(base: int, exp: int) -> int:
    res = 1
    while exp > 0:
        if exp & 1:
            res *= base
        base *= base
        exp >>= 1
    return res`,
  },
  starterCode: {
    cpp: `long long binPow(long long base, long long exp) {\n    return 1;\n}`,
    python: `def bin_pow(base: int, exp: int) -> int:\n    return 1`,
    typescript: `function binPow(base: number, exp: number): number {\n  return 1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'base=3, exp=5', expectedOutput: '243' },
    { id: 'tc-2', label: 'Power of 2', inputSummary: 'base=2, exp=10', expectedOutput: '1024' },
  ],
};
