import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const sieveSchema = z.object({
  n: z.number().int().min(2).max(30),
});

type SieveInput = z.infer<typeof sieveSchema>;

const SIEVE_CODE = `function countPrimes(n: number): number[] {
  const isPrime = new Array(n + 1).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      for (let m = p * p; m <= n; m += p) isPrime[m] = false;
    }
  }
  return isPrime.map((ok, i) => (ok ? i : -1)).filter((x) => x > 0);
}`;

function generateSieveTrace({ n }: SieveInput): VisualizationTrace {
  const isPrime = new Array<boolean>(n + 1).fill(true);
  isPrime[0] = false;
  isPrime[1] = false;
  const frames: StepFrame[] = [];
  const toCells = () =>
    isPrime.map((ok, i) => ({ id: `p-${i}`, label: String(i), value: i < 2 ? '×' : ok ? 'P' : '×' }));

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    lineNumbers: { cpp: 3, python: 4, typescript: 3 },
    explanation: `Mark 0 and 1 non-prime; sieve multiples up to √${n}.`,
    variables: { n },
    visualState: { kind: 'grid1d', cells: toCells() },
    highlights: {},
  });

  for (let p = 2; p * p <= n; p++) {
    if (isPrime[p]) {
      const crossed: string[] = [];
      for (let m = p * p; m <= n; m += p) {
        isPrime[m] = false;
        crossed.push(`p-${m}`);
      }
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 7, python: 9, typescript: 6 },
        explanation: `Prime p=${p}: mark multiples starting from ${p * p} as composite.`,
        variables: { p, startAt: p * p },
        visualState: { kind: 'grid1d', cells: toCells() },
        highlights: { active: [`p-${p}`], comparing: crossed },
      });
    }
  }

  const primes = isPrime.map((ok, i) => (ok ? i : -1)).filter((x) => x > 0);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 10, python: 12, typescript: 9 },
    explanation: `Found ${primes.length} primes <= ${n}: [${primes.join(', ')}].`,
    variables: { count: primes.length, primes: primes.join(', ') },
    visualState: { kind: 'grid1d', cells: toCells(), resultSummary: `${primes.length} Primes` },
    highlights: { solutionPath: primes.map((p) => `p-${p}`) },
  });

  return { algorithmId: 'sieve-eratosthenes', approachId: 'sieve', frames, finalResult: String(primes.length) };
}

export const sieveAlgorithm: AlgorithmDefinition<SieveInput> = {
  id: 'sieve-eratosthenes',
  slug: 'sieve-of-eratosthenes',
  title: 'Sieve of Eratosthenes',
  topic: 'math-bits',
  topicLabel: 'Math & Bit Manipulation',
  subtopic: 'Prime Number Sieve',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Arrays', 'Modular Arithmetic'],
  shortDescription: 'Find all prime numbers up to n in O(n log log n) time.',
  problemStatement: 'Given an integer n >= 2, find all prime numbers less than or equal to n using the Sieve of Eratosthenes.',
  inputFormat: 'Integer n (2..30 for visualization).',
  outputFormat: 'Count and list of primes <= n.',
  visualExplanation: 'Starting from p = 2, each unmarked prime crosses out all multiples starting at p².',
  examples: [
    { input: 'n = 20', output: '8 primes [2,3,5,7,11,13,17,19]', explanation: 'Multiples of 2 and 3 up to 20 are eliminated.' },
    { input: 'n = 10', output: '4 primes [2,3,5,7]', explanation: 'Crossing out multiples of 2 and 3 leaves 2, 3, 5, 7.' },
  ],
  constraints: ['2 <= n <= 30 (visualization limit)'],
  intuition: ['Any composite <= n has a prime factor <= √n, and smaller multiples < p² were already crossed out.'],
  keyTakeaways: ['O(n log log n) time and O(n) space.'],
  edgeCases: [{ label: 'n = 2', input: 'n = 2', expected: '1 prime [2]' }],
  commonMistakes: ['Starting inner loop at `2 * p` instead of `p * p` (or overflowing `p * p` for large n).'],
  interviewFollowUps: ['How does a Segmented Sieve handle ranges up to 10^12?'],
  defaultInput: { n: 20 },
  rawDefaultInputs: { n: '20' },
  inputFields: [{ key: 'n', label: 'Upper Bound (n: 2–30)', placeholder: '20', type: 'number' }],
  inputSchema: sieveSchema,
  parseRawInputs: (raw) => {
    const n = Number(raw.n?.trim());
    const parsed = sieveSchema.safeParse({ n });
    if (!parsed.success) return { success: false, error: 'n must be an integer between 2 and 30.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'sieve',
      name: 'Classic Sieve (Optimal)',
      tier: 'optimal',
      description: 'Marks multiples from p² up to n.',
      intuition: 'Eliminate composite multiples once.',
      pseudocode: `isPrime = [true]*(n+1)\nfor p from 2 to sqrt(n):\n  if isPrime[p]:\n    for m from p*p to n step p: isPrime[m] = false`,
      timeComplexity: 'O(n log log n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Harmonic prime sum.',
      codeLanguage: 'typescript',
      displayCode: SIEVE_CODE,
      generateTrace: generateSieveTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int countPrimesUpTo(int n) {
    if (n < 2) return 0;
    vector<bool> isPrime(n + 1, true);
    isPrime[0] = isPrime[1] = false;
    for (int p = 2; p * p <= n; ++p) {
        if (isPrime[p]) {
            for (int m = p * p; m <= n; m += p) isPrime[m] = false;
        }
    }
    return static_cast<int>(count(isPrime.begin(), isPrime.end(), true));
}`,
    python: `def count_primes_up_to(n: int) -> int:
    if n < 2:
        return 0
    is_prime = [True] * (n + 1)
    is_prime[0] = is_prime[1] = False
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for m in range(p * p, n + 1, p):
                is_prime[m] = False
        p += 1
    return sum(is_prime)`,
  },
  starterCode: {
    cpp: `int countPrimesUpTo(int n) {\n    return 0;\n}`,
    python: `def count_primes_up_to(n: int) -> int:\n    return 0`,
    typescript: `function countPrimes(n: number): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Up to 20', inputSummary: 'n=20', expectedOutput: '8' },
    { id: 'tc-2', label: 'Up to 10', inputSummary: 'n=10', expectedOutput: '4' },
  ],
};
