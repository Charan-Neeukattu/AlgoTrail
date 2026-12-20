import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

export interface CountDigitsInput {
  n: number;
}

const countDigitsSchema = z.object({
  n: z.number().int().min(-9_007_199_254_740_991).max(9_007_199_254_740_991),
});

const CPP_CODE = `#include <iostream>
#include <cstdlib>
using namespace std;

int countDigits(long long n) {
    if (n == 0) return 1;
    long long value = llabs(n);
    int digits = 0;
    while (value > 0) {
        digits++;
        value /= 10;
    }
    return digits;
}`;

const PYTHON_CODE = `def count_digits(n: int) -> int:
    if n == 0:
        return 1
    value = abs(n)
    digits = 0
    while value > 0:
        digits += 1
        value //= 10
    return digits`;

const TS_CODE = `function countDigits(n: number): number {
  if (n === 0) return 1;
  let value = Math.abs(n);
  let digits = 0;
  while (value > 0) {
    digits++;
    value = Math.trunc(value / 10);
  }
  return digits;
}`;

function digitsVisual(value: number, removedDigit?: number, summary?: string) {
  const chars = value === 0 ? ['0'] : String(value).split('');
  return {
    kind: 'array' as const,
    items: chars.map((ch, idx) => ({
      id: `d-${idx}`,
      index: idx,
      value: Number(ch),
    })),
    pointers:
      value > 0
        ? [{ name: 'last', index: chars.length - 1, color: 'amber' as const }]
        : [],
    ...(summary ? { resultSummary: summary } : {}),
    ...(removedDigit !== undefined && !summary
      ? { resultSummary: `Last digit: ${removedDigit}` }
      : {}),
  };
}

function generateCountDigitsTrace({ n }: CountDigitsInput): VisualizationTrace {
  const frames: StepFrame[] = [];
  let step = 0;

  frames.push({
    stepIndex: step++,
    operationId: 'check-zero',
    lineNumber: 2,
    lineNumbers: { cpp: 6, python: 2, typescript: 2 },
    eventType: 'compare',
    explanation: `Check edge case: is n (${n}) equal to 0?`,
    variables: { n },
    condition: { expression: `${n} == 0`, result: n === 0 },
    visualState: digitsVisual(Math.abs(n)),
    highlights: {},
  });

  if (n === 0) {
    frames.push({
      stepIndex: step++,
      operationId: 'return-zero-edge',
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'complete',
      explanation: 'Since n is 0, it has 1 digit. Return 1.',
      variables: { n: 0, digits: 1 },
      visualState: digitsVisual(0, undefined, 'Result = 1'),
      highlights: { solutionPath: ['d-0'] },
    });
    return { algorithmId: 'count-digits', approachId: 'digit-extraction', frames, finalResult: '1' };
  }

  let value = Math.abs(n);
  frames.push({
    stepIndex: step++,
    operationId: 'init-abs',
    lineNumber: 3,
    lineNumbers: { cpp: 7, python: 4, typescript: 3 },
    eventType: 'init',
    explanation: `Take absolute value so negative signs do not affect digit extraction: value = ${value}.`,
    variables: { n, value },
    calculation: `abs(${n}) = ${value}`,
    visualState: digitsVisual(value),
    highlights: {},
  });

  let digits = 0;
  frames.push({
    stepIndex: step++,
    operationId: 'init-digits',
    lineNumber: 4,
    lineNumbers: { cpp: 8, python: 5, typescript: 4 },
    eventType: 'init',
    explanation: 'Initialize digit counter digits = 0.',
    variables: { value, digits },
    visualState: digitsVisual(value),
    highlights: {},
  });

  let iter = 0;
  while (value > 0) {
    iter++;
    frames.push({
      stepIndex: step++,
      operationId: 'check-while',
      lineNumber: 5,
      lineNumbers: { cpp: 9, python: 6, typescript: 5 },
      eventType: 'compare',
      loopIteration: iter,
      explanation: `Iteration ${iter}: Check loop condition value > 0 (${value} > 0 is true).`,
      variables: { value, digits },
      condition: { expression: `${value} > 0`, result: true },
      visualState: digitsVisual(value),
      highlights: { active: [`d-${String(value).length - 1}`] },
    });

    digits += 1;
    const removedDigit = value % 10;
    frames.push({
      stepIndex: step++,
      operationId: 'increment-digits',
      lineNumber: 6,
      lineNumbers: { cpp: 10, python: 7, typescript: 6 },
      eventType: 'update',
      loopIteration: iter,
      explanation: `Increment counter: digits becomes ${digits} (counting rightmost digit ${removedDigit}).`,
      variables: { value, digits, removedDigit },
      calculation: `digits = ${digits - 1} + 1 = ${digits}`,
      visualState: digitsVisual(value, removedDigit),
      highlights: { comparing: [`d-${String(value).length - 1}`] },
    });

    const prevValue = value;
    value = Math.trunc(value / 10);
    frames.push({
      stepIndex: step++,
      operationId: 'divide-by-10',
      lineNumber: 7,
      lineNumbers: { cpp: 11, python: 8, typescript: 7 },
      eventType: 'update',
      loopIteration: iter,
      explanation: `Integer-divide value by 10 to remove rightmost digit ${removedDigit}: ${prevValue} -> ${value}.`,
      variables: { value, digits },
      calculation: `${prevValue} / 10 = ${value}`,
      visualState: digitsVisual(value),
      highlights: value > 0 ? { updated: [`d-${String(value).length - 1}`] } : {},
    });
  }

  frames.push({
    stepIndex: step++,
    operationId: 'exit-while',
    lineNumber: 5,
    lineNumbers: { cpp: 9, python: 6, typescript: 5 },
    eventType: 'compare',
    explanation: 'Loop condition value > 0 (0 > 0) evaluates to false. Exit loop.',
    variables: { value: 0, digits },
    condition: { expression: '0 > 0', result: false },
    visualState: digitsVisual(0),
    highlights: {},
  });

  frames.push({
    stepIndex: step++,
    operationId: 'return-result',
    lineNumber: 9,
    lineNumbers: { cpp: 13, python: 9, typescript: 9 },
    eventType: 'complete',
    explanation: `Return total digit count: ${digits}.`,
    variables: { value: 0, digits },
    visualState: digitsVisual(0, undefined, `Result = ${digits}`),
    highlights: { solutionPath: ['d-0'] },
  });

  return {
    algorithmId: 'count-digits',
    approachId: 'digit-extraction',
    frames,
    finalResult: String(digits),
  };
}

export const countDigitsAlgorithm: AlgorithmDefinition<CountDigitsInput> = {
  id: 'count-digits',
  slug: 'count-digits',
  title: 'Count Digits in a Number',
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
  prerequisites: ['Loops', 'Integer Division'],
  shortDescription: 'Count the number of base-10 digits in an integer using repeated division by 10.',
  problemStatement:
    'Given an integer n, compute the total number of decimal digits in |n|. If n = 0, its digit count is 1.',
  inputFormat: 'A single integer n (-10^15 <= n <= 10^15).',
  outputFormat: 'A single integer representing the number of decimal digits in |n|.',
  visualExplanation:
    'Each integer division by 10 strips the rightmost decimal digit while incrementing the digit counter until value reaches 0.',
  examples: [
    {
      input: 'n = 12049',
      output: '5',
      explanation: '12049 -> 1204 -> 120 -> 12 -> 1 -> 0 takes 5 divisions, so count = 5.',
    },
    {
      input: 'n = -987654',
      output: '6',
      explanation: 'Taking abs(-987654) = 987654 yields 6 digits; n = 0 yields 1 digit.',
    },
  ],
  constraints: ['-9 * 10^15 <= n <= 9 * 10^15'],
  intuition: [
    'Dividing an integer by 10 shifts all digits one position to the right and drops the last digit.',
    'The number of divisions needed to reach 0 equals the number of digits (with 0 handled explicitly as 1).',
  ],
  keyTakeaways: [
    'Runs in O(log10 |n|) time and O(1) space without converting the number to a string.',
    'Always guard n = 0 and negative inputs.',
  ],
  edgeCases: [
    { label: 'Zero', input: 'n = 0', expected: '1' },
    { label: 'Single digit', input: 'n = 7', expected: '1' },
    { label: 'Negative integer', input: 'n = -987654', expected: '6' },
  ],
  commonMistakes: [
    'Forgetting the n == 0 edge case (a while (n > 0) loop would return 0 instead of 1).',
    'Not taking abs(n) before dividing when n < 0 in languages with negative modulo/division.',
  ],
  interviewFollowUps: ['How can you compute the digit count in O(1) using floor(log10(|n|)) + 1, and what precision issues arise for huge integers?'],
  defaultInput: { n: 12049 },
  rawDefaultInputs: { n: '12049' },
  inputFields: [
    { key: 'n', label: 'Integer (n)', placeholder: '12049', type: 'number' },
  ],
  inputSchema: countDigitsSchema,
  parseRawInputs: (raw) => {
    const num = Number((raw.n ?? '').trim());
    if (Number.isNaN(num) || !Number.isInteger(num)) {
      return { success: false, error: 'n must be a valid integer.' };
    }
    const parsed = countDigitsSchema.safeParse({ n: num });
    return parsed.success
      ? { success: true, data: parsed.data }
      : { success: false, error: 'n must be within [-9007199254740991, 9007199254740991].' };
  },
  approaches: [
    {
      id: 'digit-extraction',
      name: 'Iterative Division by 10 (Optimal)',
      tier: 'optimal',
      description: 'Counts digits in O(log10 |n|) time and O(1) space by repeatedly dividing by 10.',
      intuition: 'Each integer division by 10 removes one decimal digit.',
      pseudocode: `if n == 0: return 1\nvalue = abs(n), digits = 0\nwhile value > 0:\n  digits += 1\n  value = value // 10\nreturn digits`,
      timeComplexity: 'O(log10 |n|)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Performs one iteration per decimal digit of |n|.',
      codeLanguage: 'typescript',
      displayCode: TS_CODE,
      generateTrace: generateCountDigitsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: CPP_CODE,
    python: PYTHON_CODE,
  },
  starterCode: {
    cpp: `int countDigits(long long n) {\n    return 0;\n}`,
    python: `def count_digits(n: int) -> int:\n    return 0`,
    typescript: `function countDigits(n: number): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '12049', expectedOutput: '5' },
    { id: 'tc-2', label: 'Zero Edge', inputSummary: '0', expectedOutput: '1' },
    { id: 'tc-3', label: 'Negative', inputSummary: '-987654', expectedOutput: '6' },
  ],
};
