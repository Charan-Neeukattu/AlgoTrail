import { describe, expect, it } from 'vitest';
import {
  ALGORITHM_CATALOG,
  getAlgorithmById,
  getCurriculumProblems,
  getCurriculumStats,
  fibonacciAlgorithm,
  knapsackAlgorithm,
  lcsAlgorithm,
  coinChangeAlgorithm,
  twoSumAlgorithm,
  kadaneAlgorithm,
  dutchNationalFlagAlgorithm,
  rotateArrayAlgorithm,
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  mergeSortAlgorithm,
  quickSortAlgorithm,
  binarySearchAlgorithm,
  lowerBoundAlgorithm,
  searchRotatedAlgorithm,
  threeSumAlgorithm,
  majorityElementAlgorithm,
  mergeIntervalsAlgorithm,
  countingSortAlgorithm,
  upperBoundAlgorithm,
  peakElementAlgorithm,
  kthMissingAlgorithm,
  kokoBananasAlgorithm,
  shippingCapacityAlgorithm,
  search2dMatrixAlgorithm,
  validPalindromeAlgorithm,
  validAnagramAlgorithm,
  kmpAlgorithm,
  reverseLinkedListAlgorithm,
  middleLinkedListAlgorithm,
  linkedListCycleAlgorithm,
  mergeTwoListsAlgorithm,
  palindromeLinkedListAlgorithm,
  validParenthesesAlgorithm,
  nextGreaterElementAlgorithm,
  stockSpanAlgorithm,
  largestRectangleAlgorithm,
  slidingWindowMaxAlgorithm,
  longestUniqueSubstringAlgorithm,
  minWindowSubstringAlgorithm,
  subsetsAlgorithm,
  permutationsAlgorithm,
  combinationSumAlgorithm,
  inorderTraversalAlgorithm,
  levelOrderAlgorithm,
  validateBstAlgorithm,
  kthLargestAlgorithm,
  topKFrequentAlgorithm,
  graphBfsAlgorithm,
  graphDfsAlgorithm,
  topologicalSortAlgorithm,
  dijkstraAlgorithm,
  activitySelectionAlgorithm,
  jumpGameAlgorithm,
  lisAlgorithm,
  editDistanceAlgorithm,
  sieveAlgorithm,
  binaryExpAlgorithm,
  unionFindAlgorithm,
} from '../src';

describe('@algovision/engine — Full 17-Topic A2Z Catalog & Curriculum', () => {
  it('registers all published algorithms with complete standard problem schema and valid traces', () => {
    expect(ALGORITHM_CATALOG.length).toBeGreaterThanOrEqual(75);
    for (const algo of ALGORITHM_CATALOG) {
      expect(algo.id).toBeTruthy();
      expect(algo.slug).toBeTruthy();
      expect(algo.subtopic).toBeTruthy();
      expect(algo.inputFormat).toBeTruthy();
      expect(algo.outputFormat).toBeTruthy();
      expect(algo.visualExplanation).toBeTruthy();
      expect(algo.approaches.length).toBeGreaterThanOrEqual(1);

      for (const approach of algo.approaches) {
        expect(approach.intuition).toBeTruthy();
        expect(approach.pseudocode).toBeTruthy();
        const trace = approach.generateTrace(algo.defaultInput);
        expect(trace.frames.length).toBeGreaterThan(0);
        expect(trace.finalResult).toBeTruthy();
      }
    }
  });

  it('verifies DP algorithms (Fibonacci, Knapsack, LCS, Coin Change)', () => {
    for (const approach of fibonacciAlgorithm.approaches) {
      expect(approach.generateTrace({ n: 0 }).finalResult).toBe('0');
      expect(approach.generateTrace({ n: 7 }).finalResult).toBe('13');
    }
    expect(
      knapsackAlgorithm.approaches[0]!.generateTrace({
        weights: [1, 3, 4],
        values: [15, 20, 30],
        capacity: 4,
      }).finalResult
    ).toBe('35');
    expect(
      lcsAlgorithm.approaches[0]!.generateTrace({ textA: 'ABCBDAB', textB: 'BDCAB' }).finalResult
    ).toContain('4');
    expect(
      coinChangeAlgorithm.approaches[0]!.generateTrace({ coins: [1, 3, 4], amount: 6 }).finalResult
    ).toBe('2');
    expect(
      coinChangeAlgorithm.approaches[0]!.generateTrace({ coins: [2], amount: 3 }).finalResult
    ).toBe('-1');
  });

  it('verifies Arrays algorithms (Two Sum, Kadane, Dutch National Flag, Rotate Array)', () => {
    for (const approach of twoSumAlgorithm.approaches) {
      expect(approach.generateTrace({ nums: [2, 7, 11, 15], target: 9 }).finalResult).toBe('[0, 1]');
      expect(approach.generateTrace({ nums: [3, 3], target: 6 }).finalResult).toBe('[0, 1]');
      expect(approach.generateTrace({ nums: [1, 2, 3], target: 10 }).finalResult).toBe('[]');
    }
    expect(
      kadaneAlgorithm.approaches[0]!.generateTrace({ nums: [-5, -2, -8] }).finalResult
    ).toBe('-2');
    expect(
      dutchNationalFlagAlgorithm.approaches[0]!.generateTrace({ nums: [2, 0, 2, 1, 1, 0] }).finalResult
    ).toBe('[0, 0, 1, 1, 2, 2]');
    expect(
      rotateArrayAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 3, 4, 5, 6, 7], k: 3 }).finalResult
    ).toBe('[5, 6, 7, 1, 2, 3, 4]');
    expect(
      rotateArrayAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 3], k: 5 }).finalResult
    ).toBe('[2, 3, 1]');
  });

  it('verifies Sorting algorithms (Bubble, Selection, Insertion, Merge, Quick)', () => {
    const unsorted = [38, 27, 43, 3, 9, 82, 10];
    const expected = '[3, 9, 10, 27, 38, 43, 82]';
    for (const algo of [
      bubbleSortAlgorithm,
      selectionSortAlgorithm,
      insertionSortAlgorithm,
      mergeSortAlgorithm,
      quickSortAlgorithm,
    ]) {
      expect(algo.approaches[0]!.generateTrace({ nums: unsorted }).finalResult).toBe(expected);
      expect(algo.approaches[0]!.generateTrace({ nums: [1, 2, 3] }).finalResult).toBe('[1, 2, 3]');
    }
  });

  it('verifies Binary Search algorithms (Classic, Lower Bound, Search Rotated)', () => {
    expect(
      binarySearchAlgorithm.approaches[0]!.generateTrace({ nums: [1, 3, 5, 7], target: 5 }).finalResult
    ).toBe('2');
    expect(
      binarySearchAlgorithm.approaches[0]!.generateTrace({ nums: [1, 3, 5, 7], target: 4 }).finalResult
    ).toBe('-1');
    expect(
      lowerBoundAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 4, 4, 4, 7, 9], target: 4 }).finalResult
    ).toBe('2');
    expect(
      lowerBoundAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 3], target: 10 }).finalResult
    ).toBe('3');
    expect(
      searchRotatedAlgorithm.approaches[0]!.generateTrace({ nums: [4, 5, 6, 7, 0, 1, 2], target: 0 }).finalResult
    ).toBe('4');
    expect(
      searchRotatedAlgorithm.approaches[0]!.generateTrace({ nums: [4, 5, 6, 7, 0, 1, 2], target: 3 }).finalResult
    ).toBe('-1');
  });

  it('verifies Stacks & Graphs + input validation', () => {
    expect(validParenthesesAlgorithm.approaches[0]!.generateTrace({ s: '{[()]}' }).finalResult).toBe('true');
    expect(validParenthesesAlgorithm.approaches[0]!.generateTrace({ s: '([)]' }).finalResult).toBe('false');
    expect(graphBfsAlgorithm.approaches[0]!.generateTrace({ startNode: 'A' }).finalResult).toBe(
      'A -> B -> C -> D -> E -> F'
    );
    expect(fibonacciAlgorithm.parseRawInputs({ n: '-1' }).success).toBe(false);
    expect(dutchNationalFlagAlgorithm.parseRawInputs({ nums: '0, 1, 3' }).success).toBe(false);
  });

  it('verifies Batch 2 algorithms (Arrays, Counting Sort, Binary Search on Answer, 2D Matrix, Strings)', () => {
    expect(
      threeSumAlgorithm.approaches[0]!.generateTrace({ nums: [-1, 0, 1, 2, -1, -4] }).finalResult
    ).toBe('[-1,-1,2] [-1,0,1]');
    expect(
      majorityElementAlgorithm.approaches[0]!.generateTrace({ nums: [2, 2, 1, 1, 1, 2, 2] }).finalResult
    ).toBe('2');
    expect(
      mergeIntervalsAlgorithm.approaches[0]!.generateTrace({
        intervals: [[1, 3], [2, 6], [8, 10], [15, 18]],
      }).finalResult
    ).toBe('[1,6] [8,10] [15,18]');
    expect(
      countingSortAlgorithm.approaches[0]!.generateTrace({ nums: [4, 2, 2, 8, 3, 3, 1] }).finalResult
    ).toBe('[1, 2, 2, 3, 3, 4, 8]');
    expect(
      upperBoundAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 4, 4, 4, 7, 9], target: 4 }).finalResult
    ).toBe('5');
    expect(
      peakElementAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 1, 3, 5, 6, 4] }).finalResult
    ).toBe('5');
    expect(
      kthMissingAlgorithm.approaches[0]!.generateTrace({ arr: [2, 3, 4, 7, 11], k: 5 }).finalResult
    ).toBe('9');
    expect(
      kokoBananasAlgorithm.approaches[0]!.generateTrace({ piles: [3, 6, 7, 11], h: 8 }).finalResult
    ).toBe('4');
    expect(
      shippingCapacityAlgorithm.approaches[0]!.generateTrace({
        weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        days: 5,
      }).finalResult
    ).toBe('15');
    expect(
      search2dMatrixAlgorithm.approaches[0]!.generateTrace({
        matrix: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]],
        target: 16,
      }).finalResult
    ).toBe('true');
    expect(validPalindromeAlgorithm.approaches[0]!.generateTrace({ s: 'racecar' }).finalResult).toBe('true');
    expect(validAnagramAlgorithm.approaches[0]!.generateTrace({ s: 'anagram', t: 'nagaram' }).finalResult).toBe('true');
    expect(kmpAlgorithm.approaches[0]!.generateTrace({ text: 'abxabcabcaby', pattern: 'abcaby' }).finalResult).toBe('6');
  });

  it('verifies Batch 3 algorithms (Linked Lists, Monotonic Stacks/Deque, Sliding Window, Backtracking)', () => {
    expect(reverseLinkedListAlgorithm.approaches[0]!.generateTrace({ values: [1, 2, 3] }).finalResult).toBe('[3, 2, 1]');
    expect(middleLinkedListAlgorithm.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5, 6] }).finalResult).toBe('4');
    expect(linkedListCycleAlgorithm.approaches[0]!.generateTrace({ values: [3, 2, 0, -4], cyclePos: 1 }).finalResult).toBe('true');
    expect(linkedListCycleAlgorithm.approaches[0]!.generateTrace({ values: [1, 2, 3], cyclePos: -1 }).finalResult).toBe('false');
    expect(mergeTwoListsAlgorithm.approaches[0]!.generateTrace({ list1: [1, 2, 4], list2: [1, 3, 4] }).finalResult).toBe('[1, 1, 2, 3, 4, 4]');
    expect(palindromeLinkedListAlgorithm.approaches[0]!.generateTrace({ values: [1, 2, 2, 1] }).finalResult).toBe('true');
    expect(nextGreaterElementAlgorithm.approaches[0]!.generateTrace({ nums: [2, 1, 2, 4, 3] }).finalResult).toBe('[4, 2, 4, -1, -1]');
    expect(stockSpanAlgorithm.approaches[0]!.generateTrace({ prices: [100, 80, 60, 70, 60, 75, 85] }).finalResult).toBe('[1, 1, 1, 2, 1, 4, 6]');
    expect(largestRectangleAlgorithm.approaches[0]!.generateTrace({ heights: [2, 1, 5, 6, 2, 3] }).finalResult).toBe('10');
    expect(slidingWindowMaxAlgorithm.approaches[0]!.generateTrace({ nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }).finalResult).toBe('[3, 3, 5, 5, 6, 7]');
    expect(longestUniqueSubstringAlgorithm.approaches[0]!.generateTrace({ s: 'abcabcbb' }).finalResult).toBe('3');
    expect(minWindowSubstringAlgorithm.approaches[0]!.generateTrace({ s: 'ADOBECODEBANC', t: 'ABC' }).finalResult).toBe('BANC');
    expect(subsetsAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 3] }).finalResult).toBe('8');
    expect(permutationsAlgorithm.approaches[0]!.generateTrace({ nums: [1, 2, 3] }).finalResult).toBe('6');
    expect(combinationSumAlgorithm.approaches[0]!.generateTrace({ candidates: [2, 3, 6, 7], target: 7 }).finalResult).toBe('2');
  });

  it('verifies Batch 4 algorithms (Trees, Heaps, Graphs, Greedy, Advanced DP, Math, DSU)', () => {
    expect(inorderTraversalAlgorithm.approaches[0]!.generateTrace({ values: [4, 2, 6, 1, 3, 5, 7] }).finalResult).toBe('[1, 2, 3, 4, 5, 6, 7]');
    expect(levelOrderAlgorithm.approaches[0]!.generateTrace({ values: [3, 9, 20, 15, 7] }).finalResult).toBe('[3] [9,20] [15,7]');
    expect(validateBstAlgorithm.approaches[0]!.generateTrace({ values: [4, 2, 6, 1, 3, 5, 7] }).finalResult).toBe('true');
    expect(kthLargestAlgorithm.approaches[0]!.generateTrace({ nums: [3, 2, 1, 5, 6, 4], k: 2 }).finalResult).toBe('5');
    expect(topKFrequentAlgorithm.approaches[0]!.generateTrace({ nums: [1, 1, 1, 2, 2, 3], k: 2 }).finalResult).toBe('[1, 2]');
    expect(graphDfsAlgorithm.approaches[0]!.generateTrace({ startNode: 'A' }).finalResult).toBe('A -> B -> D -> E -> C -> F');
    expect(topologicalSortAlgorithm.approaches[0]!.generateTrace({ preset: 'dag-courses' }).finalResult).toBe('0 -> 1 -> 2 -> 3 -> 4 -> 5');
    expect(dijkstraAlgorithm.approaches[0]!.generateTrace({ startNode: 'A' }).finalResult).toBe('A=0, B=3, C=1, D=4, E=6');
    expect(activitySelectionAlgorithm.approaches[0]!.generateTrace({ intervals: [[1, 3], [2, 5], [4, 7], [6, 9]] }).finalResult).toBe('2');
    expect(jumpGameAlgorithm.approaches[0]!.generateTrace({ nums: [2, 3, 1, 1, 4] }).finalResult).toBe('true');
    expect(jumpGameAlgorithm.approaches[0]!.generateTrace({ nums: [3, 2, 1, 0, 4] }).finalResult).toBe('false');
    expect(lisAlgorithm.approaches[0]!.generateTrace({ nums: [10, 9, 2, 5, 3, 7, 101, 18] }).finalResult).toBe('4');
    expect(editDistanceAlgorithm.approaches[0]!.generateTrace({ word1: 'horse', word2: 'ros' }).finalResult).toBe('3');
    expect(sieveAlgorithm.approaches[0]!.generateTrace({ n: 20 }).finalResult).toBe('8');
    expect(binaryExpAlgorithm.approaches[0]!.generateTrace({ base: 3, exp: 5 }).finalResult).toBe('243');
    expect(unionFindAlgorithm.approaches[0]!.generateTrace({ preset: 'union-demo' }).finalResult).toBe('1');
  });

  it('verifies A2Z curriculum manifest and all 14 Binary Search on Answers problems', () => {
    const stats = getCurriculumStats();
    const problems = getCurriculumProblems();
    expect(stats.totalTopics).toBe(17);
    expect(stats.totalProblems).toBeGreaterThanOrEqual(400);
    expect(stats.publishedProblems).toBe(
      problems.filter((p) => p.status === 'published').length
    );
    expect(stats.publishedProblems + stats.plannedProblems).toBe(stats.totalProblems);
    expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length);

    // Every published problem must have real C++ and Python solutions (no hardcoded placeholder outputs)
    for (const p of problems.filter((entry) => entry.status === 'published')) {
      const cpp = p.algorithm?.verifiedSolutions.cpp ?? '';
      const py = p.algorithm?.verifiedSolutions.python ?? '';
      expect(cpp.trim().length, `Missing C++ for published problem ${p.id}`).toBeGreaterThan(20);
      expect(py.trim().length, `Missing Python for published problem ${p.id}`).toBeGreaterThan(20);
      expect(cpp).not.toMatch(/while\s*\(cin\s*>>\s*x\)\s*a\.push_back\(x\);\s*\n\s*cout\s*<<\s*"/);
      expect(py).not.toMatch(/data\s*=\s*list\(map\(int,\s*sys\.stdin\.read\(\)\.strip\(\)\.split\(\)\)\)\s*\n\s*print\(["']/);
    }

    const bsAnswerIds = [
      'sqrt-x',
      'nth-root',
      'koko-eating-bananas',
      'min-days-bouquets',
      'smallest-divisor',
      'shipping-capacity',
      'kth-missing-positive',
      'aggressive-cows',
      'book-allocation',
      'split-array-largest-sum',
      'painters-partition',
      'minimize-max-gas-station',
      'median-two-sorted-arrays',
      'kth-element-two-sorted',
    ];
    for (const id of bsAnswerIds) {
      const algo = getAlgorithmById(id);
      expect(algo, `Missing BS on Answers algorithm: ${id}`).toBeDefined();
      expect(algo!.catalogStatus).toBe('Production ready');
      expect(algo!.approaches[0]!.generateTrace(algo!.defaultInput).frames.length).toBeGreaterThan(0);
    }

    expect(getAlgorithmById('sqrt-x')!.approaches[0]!.generateTrace({ n: 28 }).finalResult).toBe('5');
    expect(getAlgorithmById('nth-root')!.approaches[0]!.generateTrace({ n: 3, m: 27 }).finalResult).toBe('3');
    expect(getAlgorithmById('aggressive-cows')!.approaches[0]!.generateTrace({ stalls: [1, 2, 8, 4, 9], cows: 3 }).finalResult).toBe('3');
    expect(getAlgorithmById('book-allocation')!.approaches[0]!.generateTrace({ pages: [12, 34, 67, 90], students: 2 }).finalResult).toBe('113');
    expect(getAlgorithmById('trapping-rainwater')!.approaches[0]!.generateTrace({ height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }).finalResult).toBe('6');
    expect(getAlgorithmById('count-inversions')!.approaches[0]!.generateTrace({ nums: [5, 3, 2, 4, 1] }).finalResult).toBe('8');
    expect(getAlgorithmById('climbing-stairs')!.approaches[0]!.generateTrace({ n: 5 }).finalResult).toBe('8');
    expect(getAlgorithmById('remove-nth-from-end')!.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5], n: 2 }).finalResult).toBe('1 2 3 5');

    // Batch 2 (20 newly published Arrays, Sorting, Linked Lists & DP)
    expect(ALGORITHM_CATALOG.length).toBeGreaterThanOrEqual(95);
    expect(getAlgorithmById('largest-element')!.approaches[0]!.generateTrace({ nums: [12, 35, 1, 10, 34, 1] }).finalResult).toBe('35 34');
    expect(getAlgorithmById('remove-duplicates-sorted')!.approaches[0]!.generateTrace({ nums: [1, 1, 2, 2, 3] }).finalResult).toBe('3');
    expect(getAlgorithmById('move-zeros-end')!.approaches[0]!.generateTrace({ nums: [0, 1, 0, 3, 12] }).finalResult).toBe('1 3 12 0 0');
    expect(getAlgorithmById('missing-number-array')!.approaches[0]!.generateTrace({ nums: [3, 0, 1] }).finalResult).toBe('2');
    expect(getAlgorithmById('best-time-buy-sell-stock')!.approaches[0]!.generateTrace({ prices: [7, 1, 5, 3, 6, 4] }).finalResult).toBe('5');
    expect(getAlgorithmById('product-except-self')!.approaches[0]!.generateTrace({ nums: [1, 2, 3, 4] }).finalResult).toBe('24 12 8 6');
    expect(getAlgorithmById('heap-sort')!.approaches[0]!.generateTrace({ nums: [4, 10, 3, 5, 1] }).finalResult).toBe('1 3 4 5 10');
    expect(getAlgorithmById('radix-sort')!.approaches[0]!.generateTrace({ nums: [170, 45, 75, 90, 802, 24, 2, 66] }).finalResult).toBe('2 24 45 66 75 90 170 802');
    expect(getAlgorithmById('cycle-entry-point')!.approaches[0]!.generateTrace({ values: [3, 2, 0, -4], pos: 1 }).finalResult).toBe('1');
    expect(getAlgorithmById('odd-even-linked-list')!.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5] }).finalResult).toBe('1 3 5 2 4');
    expect(getAlgorithmById('intersection-two-lists')!.approaches[0]!.generateTrace({ listA: [4, 1], listB: [5, 6, 1], common: [8, 4, 5] }).finalResult).toBe('8');
    expect(getAlgorithmById('rotate-linked-list')!.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5], k: 2 }).finalResult).toBe('4 5 1 2 3');
    expect(getAlgorithmById('frog-jump-dp')!.approaches[0]!.generateTrace({ heights: [30, 10, 60, 10, 60, 50] }).finalResult).toBe('40');
    expect(getAlgorithmById('house-robber')!.approaches[0]!.generateTrace({ nums: [2, 7, 9, 3, 1] }).finalResult).toBe('12');
    expect(getAlgorithmById('unique-paths-grid')!.approaches[0]!.generateTrace({ m: 3, n: 4 }).finalResult).toBe('10');
    expect(getAlgorithmById('min-path-sum-grid')!.approaches[0]!.generateTrace({ preset: 'standard-3x3' }).finalResult).toBe('7');
    expect(getAlgorithmById('subset-sum-target')!.approaches[0]!.generateTrace({ nums: [1, 2, 3, 4], target: 6 }).finalResult).toBe('true');
    expect(getAlgorithmById('partition-equal-subset-sum')!.approaches[0]!.generateTrace({ nums: [1, 5, 11, 5] }).finalResult).toBe('true');
    expect(getAlgorithmById('unbounded-knapsack')!.approaches[0]!.generateTrace({ weights: [2, 4, 6], values: [5, 11, 13], capacity: 10 }).finalResult).toBe('27');

    // Batch 3 (20 newly published Binary Search, Strings, Stacks, Sliding Window, Graphs & Trees)
    expect(ALGORITHM_CATALOG.length).toBeGreaterThanOrEqual(115);
    expect(getAlgorithmById('search-insert-position')!.approaches[0]!.generateTrace({ nums: [1, 3, 5, 6], target: 2 }).finalResult).toBe('1');
    expect(getAlgorithmById('first-last-occurrence')!.approaches[0]!.generateTrace({ nums: [5, 7, 7, 8, 8, 10], target: 8 }).finalResult).toBe('3 4');
    expect(getAlgorithmById('find-min-rotated-array')!.approaches[0]!.generateTrace({ nums: [4, 5, 6, 7, 0, 1, 2] }).finalResult).toBe('0');
    expect(getAlgorithmById('single-element-sorted')!.approaches[0]!.generateTrace({ nums: [1, 1, 2, 3, 3, 4, 4, 8, 8] }).finalResult).toBe('2');
    expect(getAlgorithmById('search-2d-matrix-ii')!.approaches[0]!.generateTrace({ target: 14 }).finalResult).toBe('true');
    expect(getAlgorithmById('longest-palindromic-substring')!.approaches[0]!.generateTrace({ s: 'babad' }).finalResult).toBe('bab');
    expect(getAlgorithmById('roman-to-integer')!.approaches[0]!.generateTrace({ s: 'MCMXCIV' }).finalResult).toBe('1994');
    expect(getAlgorithmById('rabin-karp-rolling-hash')!.approaches[0]!.generateTrace({ text: 'abracadabra', pattern: 'cada' }).finalResult).toBe('4');
    expect(getAlgorithmById('reverse-words-string')!.approaches[0]!.generateTrace({ s: '  the sky  is blue ' }).finalResult).toBe('blue is sky the');
    expect(getAlgorithmById('min-stack')!.approaches[0]!.generateTrace({ pushes: [-2, 0, -3, 4] }).finalResult).toBe('-3');
    expect(getAlgorithmById('evaluate-rpn')!.approaches[0]!.generateTrace({ expr: '2 1 + 3 *' }).finalResult).toBe('9');
    expect(getAlgorithmById('asteroid-collision')!.approaches[0]!.generateTrace({ asteroids: [5, 10, -5] }).finalResult).toBe('5 10');
    expect(getAlgorithmById('remove-k-digits')!.approaches[0]!.generateTrace({ num: '1432219', k: 3 }).finalResult).toBe('1219');
    expect(getAlgorithmById('max-sum-subarray-size-k')!.approaches[0]!.generateTrace({ nums: [2, 1, 5, 1, 3, 2], k: 3 }).finalResult).toBe('9');
    expect(getAlgorithmById('max-consecutive-ones-iii')!.approaches[0]!.generateTrace({ nums: [1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0], k: 2 }).finalResult).toBe('6');
    expect(getAlgorithmById('container-with-most-water')!.approaches[0]!.generateTrace({ height: [1, 8, 6, 2, 5, 4, 8, 3, 7] }).finalResult).toBe('49');
    expect(getAlgorithmById('rotting-oranges')!.approaches[0]!.generateTrace({ preset: 'standard-3x3' }).finalResult).toBe('4');
    expect(getAlgorithmById('bipartite-graph-check')!.approaches[0]!.generateTrace({ preset: 'odd-cycle-triangle' }).finalResult).toBe('false');
    expect(getAlgorithmById('bt-diameter')!.approaches[0]!.generateTrace({ values: [1, 2, 3, 4, 5] }).finalResult).toBe('3');
    // Complete 407-problem A2Z Curriculum Coverage with all problems verified & published
    expect(ALGORITHM_CATALOG.length).toBe(407);
    expect(stats.publishedProblems).toBe(407);
    expect(stats.plannedProblems).toBe(0);
    expect(new Set(ALGORITHM_CATALOG.map((a) => a.id)).size).toBe(407);
  });
});
