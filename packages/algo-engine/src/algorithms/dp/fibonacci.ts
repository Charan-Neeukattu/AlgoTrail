import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const fibSchema = z.object({
  n: z.number().int().min(0, 'n must be at least 0').max(15, 'n must be <= 15 for clear visualization'),
});

type FibInput = z.infer<typeof fibSchema>;

const TABULATION_CODE = `function fibonacci(n: number): number {
  const dp = new Array(n + 1).fill(0);
  if (n > 0) dp[1] = 1;

  for (let i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
  }

  return dp[n];
}`;

const SPACE_OPT_CODE = `function fibonacciOptimized(n: number): number {
  if (n <= 1) return n;
  let prev2 = 0, prev1 = 1;

  for (let i = 2; i <= n; i++) {
    const curr = prev1 + prev2;
    prev2 = prev1;
    prev1 = curr;
  }

  return prev1;
}`;

function makeCells(dp: number[]) {
  return dp.map((v, idx) => ({
    id: `c-${idx}`,
    label: `dp[${idx}]`,
    value: v,
  }));
}

function generateTabulationTrace({ n }: FibInput): VisualizationTrace {
  const frames: StepFrame[] = [];
  const dp = new Array<number>(n + 1).fill(0);
  const doneIds: string[] = [];

  frames.push({
    stepIndex: frames.length,
    lineNumber: 2,
    lineNumbers: { cpp: 3, python: 4, typescript: 2 },
    explanation: `Initialize DP array of size ${n + 1} with 0s.`,
    variables: { n, i: null },
    visualState: { kind: 'grid1d', cells: makeCells(dp) },
    highlights: { active: ['c-0'] },
  });

  doneIds.push('c-0');

  if (n > 0) {
    dp[1] = 1;
    doneIds.push('c-1');
    frames.push({
      stepIndex: frames.length,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 4, typescript: 3 },
      explanation: 'Base cases set: dp[0] = 0 and dp[1] = 1.',
      variables: { n, 'dp[0]': 0, 'dp[1]': 1 },
      visualState: { kind: 'grid1d', cells: makeCells(dp) },
      highlights: { updated: ['c-1'], done: [...doneIds] },
    });
  }

  for (let i = 2; i <= n; i++) {
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 4, python: 5, typescript: 5 },
      explanation: `Iteration i = ${i}: reading dependencies dp[${i - 1}] (${dp[i - 1]}) and dp[${i - 2}] (${dp[i - 2]}).`,
      variables: { n, i, 'dp[i-1]': dp[i - 1] ?? 0, 'dp[i-2]': dp[i - 2] ?? 0 },
      visualState: { kind: 'grid1d', cells: makeCells(dp) },
      highlights: {
        active: [`c-${i}`],
        comparing: [`c-${i - 1}`, `c-${i - 2}`],
        done: [...doneIds],
      },
    });

    dp[i] = (dp[i - 1] ?? 0) + (dp[i - 2] ?? 0);
    doneIds.push(`c-${i}`);

    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 5, python: 6, typescript: 6 },
      explanation: `Computed dp[${i}] = ${dp[i - 1]} + ${dp[i - 2]} = ${dp[i]}.`,
      variables: { n, i, [`dp[${i}]`]: dp[i] ?? 0 },
      visualState: { kind: 'grid1d', cells: makeCells(dp) },
      highlights: { updated: [`c-${i}`], done: [...doneIds] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 9, python: 7, typescript: 9 },
    explanation: `Finished! F(${n}) = ${dp[n]}.`,
    variables: { n, result: dp[n] ?? 0 },
    visualState: {
      kind: 'grid1d',
      cells: makeCells(dp),
      resultSummary: `F(${n}) = ${dp[n]}`,
    },
    highlights: { done: [...doneIds], solutionPath: [`c-${n}`] },
  });

  return {
    algorithmId: 'fibonacci',
    approachId: 'tabulation',
    frames,
    finalResult: String(dp[n] ?? 0),
  };
}

function generateSpaceOptimizedTrace({ n }: FibInput): VisualizationTrace {
  const frames: StepFrame[] = [];
  if (n <= 1) {
    frames.push({
      stepIndex: 0,
      lineNumber: 2,
      explanation: `Base case: n = ${n} <= 1, so return ${n} directly.`,
      variables: { n, result: n },
      visualState: {
        kind: 'grid1d',
        cells: [{ id: 'res', label: `F(${n})`, value: n }],
        resultSummary: `F(${n}) = ${n}`,
      },
      highlights: { solutionPath: ['res'] },
    });
    return { algorithmId: 'fibonacci', approachId: 'space-optimized', frames, finalResult: String(n) };
  }

  let prev2 = 0;
  let prev1 = 1;
  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    explanation: 'Initialize rolling state: prev2 = 0 (F(0)), prev1 = 1 (F(1)).',
    variables: { n, prev2, prev1, curr: null },
    visualState: {
      kind: 'grid1d',
      cells: [
        { id: 'prev2', label: 'prev2', value: prev2 },
        { id: 'prev1', label: 'prev1', value: prev1 },
        { id: 'curr', label: 'curr', value: '—' },
      ],
    },
    highlights: { done: ['prev2', 'prev1'] },
  });

  for (let i = 2; i <= n; i++) {
    const curr = prev1 + prev2;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      explanation: `i = ${i}: curr = prev1 (${prev1}) + prev2 (${prev2}) = ${curr}.`,
      variables: { n, i, prev2, prev1, curr },
      visualState: {
        kind: 'grid1d',
        cells: [
          { id: 'prev2', label: 'prev2', value: prev2 },
          { id: 'prev1', label: 'prev1', value: prev1 },
          { id: 'curr', label: `curr (F(${i}))`, value: curr },
        ],
      },
      highlights: { comparing: ['prev2', 'prev1'], updated: ['curr'] },
    });

    prev2 = prev1;
    prev1 = curr;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      explanation: `Shift window forward: prev2 = ${prev2}, prev1 = ${prev1}.`,
      variables: { n, i, prev2, prev1 },
      visualState: {
        kind: 'grid1d',
        cells: [
          { id: 'prev2', label: 'prev2', value: prev2 },
          { id: 'prev1', label: 'prev1', value: prev1 },
          { id: 'curr', label: 'curr', value: '—' },
        ],
      },
      highlights: { active: ['prev1'], done: ['prev2', 'prev1'] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    explanation: `Complete! Return prev1 = ${prev1} as F(${n}).`,
    variables: { n, result: prev1 },
    visualState: {
      kind: 'grid1d',
      cells: [
        { id: 'prev2', label: 'prev2', value: prev2 },
        { id: 'prev1', label: `F(${n})`, value: prev1 },
      ],
      resultSummary: `F(${n}) = ${prev1}`,
    },
    highlights: { solutionPath: ['prev1'] },
  });

  return {
    algorithmId: 'fibonacci',
    approachId: 'space-optimized',
    frames,
    finalResult: String(prev1),
  };
}

export const fibonacciAlgorithm: AlgorithmDefinition<FibInput> = {
  id: 'fibonacci',
  slug: 'fibonacci-sequence',
  title: 'Fibonacci Sequence',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: '1D Linear DP',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  legacyPreserved: true,
  prerequisites: ['Recursion', 'Arrays'],
  shortDescription:
    'Compute the n-th Fibonacci number by caching overlapping subproblems instead of recomputing them.',
  problemStatement:
    'Given a non-negative integer n, compute the n-th number in the Fibonacci sequence where F(0) = 0, F(1) = 1, and each subsequent term is the sum of the previous two terms: F(n) = F(n - 1) + F(n - 2).',
  inputFormat: 'A single non-negative integer n.',
  outputFormat: 'A single integer representing F(n).',
  visualExplanation:
    'Each cell dp[i] reads its two immediate left neighbors dp[i-1] and dp[i-2]. In the space-optimized view, only two rolling variables slide forward.',
  examples: [
    { input: 'n = 6', output: '8', explanation: 'Sequence: 0, 1, 1, 2, 3, 5, 8.' },
    { input: 'n = 0', output: '0', explanation: 'Base case F(0) = 0.' },
  ],
  constraints: ['0 <= n <= 15 (visualization limit)', '0 <= n <= 45 fits in 32-bit signed int'],
  intuition: [
    'Naive recursion branches into two calls per state, repeating F(k) exponentially many times.',
    'Because F(i) depends only on F(i - 1) and F(i - 2), we can fill a 1D table left-to-right.',
    'Only the last two values are ever needed, reducing memory from O(n) to O(1).',
  ],
  keyTakeaways: [
    'Classic demonstration of overlapping subproblems and optimal substructure.',
    'State compression (rolling variables) turns O(n) space into O(1) space.',
  ],
  edgeCases: [
    { label: 'n = 0', input: 'n = 0', expected: '0' },
    { label: 'n = 1', input: 'n = 1', expected: '1' },
  ],
  commonMistakes: [
    'Forgetting the n = 0 base case when initializing dp[1] = 1 (causes out-of-bounds if array size is n).',
    'Using 32-bit int for n > 46 where F(n) overflows.',
  ],
  interviewFollowUps: [
    'Can you compute F(n) in O(log n) time? (Matrix exponentiation / fast doubling).',
    'How does this generalize to Climbing Stairs with k allowed step sizes?',
  ],
  defaultInput: { n: 7 },
  rawDefaultInputs: { n: '7' },
  inputFields: [
    {
      key: 'n',
      label: 'Term index (n)',
      placeholder: '7',
      helperText: 'Integer from 0 to 15',
      type: 'number',
    },
  ],
  inputSchema: fibSchema,
  parseRawInputs: (raw) => {
    const val = Number(raw.n?.trim());
    if (raw.n?.trim() === '' || Number.isNaN(val)) {
      return { success: false, error: 'Please enter a valid integer for n.' };
    }
    const parsed = fibSchema.safeParse({ n: val });
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    }
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'tabulation',
      name: 'Bottom-Up Tabulation (Better)',
      tier: 'better',
      description: 'Iteratively builds a 1D DP array from base cases up to n.',
      intuition: 'Store each subproblem F(i) in dp[i] so it is computed exactly once.',
      pseudocode: `dp[0] = 0; if n > 0: dp[1] = 1\nfor i from 2 to n:\n  dp[i] = dp[i-1] + dp[i-2]\nreturn dp[n]`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Single loop from 2 to n with an array of size n + 1.',
      codeLanguage: 'typescript',
      displayCode: TABULATION_CODE,
      generateTrace: generateTabulationTrace,
    },
    {
      id: 'space-optimized',
      name: 'Rolling Variables (Optimal)',
      tier: 'optimal',
      description: 'Tracks only the previous two values using rolling variables.',
      intuition: 'Since dp[i] only looks back 2 steps, two scalar variables suffice.',
      pseudocode: `if n <= 1: return n\nprev2 = 0, prev1 = 1\nfor i from 2 to n:\n  curr = prev1 + prev2; prev2 = prev1; prev1 = curr\nreturn prev1`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Constant extra variables regardless of n.',
      codeLanguage: 'typescript',
      displayCode: SPACE_OPT_CODE,
      generateTrace: generateSpaceOptimizedTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int fibonacci(int n) {
    if (n <= 1) return n;
    int prev2 = 0, prev1 = 1;
    for (int i = 2; i <= n; ++i) {
        int curr = prev1 + prev2;
        prev2 = prev1;
        prev1 = curr;
    }
    return prev1;
}`,
    python: `def fibonacci(n: int) -> int:
    if n <= 1:
        return n
    prev2, prev1 = 0, 1
    for _ in range(2, n + 1):
        prev2, prev1 = prev1, prev1 + prev2
    return prev1`,
  },
  starterCode: {
    cpp: `int fibonacci(int n) {\n    // Write your solution here\n    return 0;\n}`,
    python: `def fibonacci(n: int) -> int:\n    # Write your solution here\n    return 0`,
    typescript: `function fibonacci(n: number): number {\n  // Write your solution here\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Base Case', inputSummary: 'n = 0', expectedOutput: '0' },
    { id: 'tc-2', label: 'Small Input', inputSummary: 'n = 7', expectedOutput: '13' },
    { id: 'tc-3', label: 'Larger Input', inputSummary: 'n = 12', expectedOutput: '144' },
  ],
};
