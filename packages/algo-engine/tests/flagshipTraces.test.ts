import { describe, expect, it } from 'vitest';
import { getAlgorithmById, normalizeTrace } from '../src';

function assertLineNumbersInBounds(algoId: string, input: Record<string, unknown>) {
  const algo = getAlgorithmById(algoId);
  expect(algo).toBeDefined();
  const approach = algo!.approaches[0]!;
  const trace = normalizeTrace(approach.generateTrace(input), algo!.prerequisites);
  expect(trace.frames.length).toBeGreaterThanOrEqual(2);

  const cppLines = algo!.verifiedSolutions.cpp?.split('\n').length ?? 0;
  const pyLines = algo!.verifiedSolutions.python?.split('\n').length ?? 0;

  for (const frame of trace.frames) {
    if (frame.lineNumbers?.cpp !== undefined) {
      expect(frame.lineNumbers.cpp).toBeGreaterThanOrEqual(1);
      expect(frame.lineNumbers.cpp).toBeLessThanOrEqual(cppLines);
    }
    if (frame.lineNumbers?.python !== undefined) {
      expect(frame.lineNumbers.python).toBeGreaterThanOrEqual(1);
      expect(frame.lineNumbers.python).toBeLessThanOrEqual(pyLines);
    }
  }
  return trace;
}

describe('Deterministic Trace Engine — 9 Flagship Validation Problems', () => {
  it('count-digits: traces 12049 step-by-step (12049 -> 1204 -> 120 -> 12 -> 1 -> 0) and handles 0, 7, -987654, boundary', () => {
    const trace = assertLineNumbersInBounds('count-digits', { n: 12049 });
    expect(trace.finalResult).toBe('5');

    // Verify full value reduction sequence and digits progression 0 -> 1 -> 2 -> 3 -> 4 -> 5
    const values = trace.frames.map((f) => f.variables.value).filter((v) => v !== undefined);
    expect(values).toContain(12049);
    expect(values).toContain(1204);
    expect(values).toContain(120);
    expect(values).toContain(12);
    expect(values).toContain(1);
    expect(values).toContain(0);

    const digitCounts = Array.from(
      new Set(trace.frames.map((f) => f.variables.digits).filter((v) => v !== undefined))
    );
    expect(digitCounts).toEqual([0, 1, 2, 3, 4, 5]);

    // Verify final false loop condition is explicitly traced
    const falseExit = trace.frames.find((f) => f.operationId === 'exit-while');
    expect(falseExit?.condition).toEqual({ expression: '0 > 0', result: false });

    // Edge cases
    expect(assertLineNumbersInBounds('count-digits', { n: 7 }).finalResult).toBe('1');
    expect(assertLineNumbersInBounds('count-digits', { n: -987654 }).finalResult).toBe('6');
    expect(assertLineNumbersInBounds('count-digits', { n: 9007199254740991 }).finalResult).toBe('16');

    const algo = getAlgorithmById('count-digits')!;
    const zeroTrace = normalizeTrace(algo.approaches[0]!.generateTrace({ n: 0 }), algo.prerequisites);
    expect(zeroTrace.finalResult).toBe('1');
    expect(zeroTrace.frames.length).toBe(2);
  });

  it('gcd-euclidean: traces modulo reductions and zero/coprime cases', () => {
    expect(assertLineNumbersInBounds('gcd-euclidean', { a: 48, b: 18 }).finalResult).toBe('6');
    expect(assertLineNumbersInBounds('gcd-euclidean', { a: 48, b: 19 }).finalResult).toBe('1');
    expect(assertLineNumbersInBounds('gcd-euclidean', { a: 0, b: 25 }).finalResult).toBe('25');
  });

  it('two-sum, binary-search, merge-sort, reverse-linked-list, koko-eating-bananas, n-queens, knapsack-01', () => {
    expect(assertLineNumbersInBounds('two-sum', { nums: [2, 7, 11, 15], target: 9 }).finalResult).toBe('[0, 1]');
    expect(assertLineNumbersInBounds('two-sum', { nums: [1, 2, 3], target: 10 }).finalResult).toBe('[]');

    expect(assertLineNumbersInBounds('binary-search', { nums: [1, 3, 5, 7, 9], target: 7 }).finalResult).toBe('3');
    expect(assertLineNumbersInBounds('binary-search', { nums: [1, 3, 5, 7, 9], target: 6 }).finalResult).toBe('-1');

    expect(assertLineNumbersInBounds('merge-sort', { nums: [5, 2, 4, 1, 3] }).finalResult).toBe('[1, 2, 3, 4, 5]');
    expect(assertLineNumbersInBounds('reverse-linked-list', { values: [1, 2, 3, 4, 5] }).finalResult).toBe('[5, 4, 3, 2, 1]');

    expect(assertLineNumbersInBounds('koko-eating-bananas', { piles: [3, 6, 7, 11], h: 8 }).finalResult).toBe('4');
    expect(assertLineNumbersInBounds('koko-eating-bananas', { piles: [30, 11, 23, 4, 20], h: 5 }).finalResult).toBe('30');

    const nq4 = assertLineNumbersInBounds('n-queens', { n: 4 });
    expect(nq4.finalResult).toBe('[1, 3, 0, 2]');
    expect(nq4.frames.some((f) => f.eventType === 'backtrack')).toBe(true);
    expect(assertLineNumbersInBounds('n-queens', { n: 3 }).finalResult).toBe('[]');

    expect(
      assertLineNumbersInBounds('knapsack-01', { weights: [1, 3, 4], values: [15, 20, 30], capacity: 4 }).finalResult
    ).toBe('35');
  });
});
