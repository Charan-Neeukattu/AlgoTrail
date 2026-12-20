import type { AlgorithmDefinition, TopicId } from './types';
import { fibonacciAlgorithm } from './algorithms/dp/fibonacci';
import { knapsackAlgorithm } from './algorithms/dp/knapsack';
import { lcsAlgorithm } from './algorithms/dp/lcs';
import { coinChangeAlgorithm } from './algorithms/dp/coinChange';
import { lisAlgorithm } from './algorithms/dp/lis';
import { editDistanceAlgorithm } from './algorithms/dp/editDistance';
import { climbingStairsAlgorithm } from './algorithms/dp/climbingStairs';
import { frogJumpDpAlgorithm } from './algorithms/dp/frogJumpDp';
import { houseRobberAlgorithm } from './algorithms/dp/houseRobber';
import { uniquePathsGridAlgorithm } from './algorithms/dp/uniquePathsGrid';
import { minPathSumGridAlgorithm } from './algorithms/dp/minPathSumGrid';
import { subsetSumTargetAlgorithm } from './algorithms/dp/subsetSumTarget';
import { partitionEqualSubsetSumAlgorithm } from './algorithms/dp/partitionEqualSubsetSum';
import { unboundedKnapsackAlgorithm } from './algorithms/dp/unboundedKnapsack';
import { twoSumAlgorithm } from './algorithms/arrays/twoSum';
import { kadaneAlgorithm } from './algorithms/arrays/kadane';
import { dutchNationalFlagAlgorithm } from './algorithms/arrays/dutchNationalFlag';
import { rotateArrayAlgorithm } from './algorithms/arrays/rotateArray';
import { threeSumAlgorithm } from './algorithms/arrays/threeSum';
import { majorityElementAlgorithm } from './algorithms/arrays/majorityElement';
import { mergeIntervalsAlgorithm } from './algorithms/arrays/mergeIntervals';
import { trappingRainwaterAlgorithm } from './algorithms/arrays/trappingRainwater';
import { countInversionsAlgorithm } from './algorithms/arrays/countInversions';
import { largestElementAlgorithm } from './algorithms/arrays/largestElement';
import { removeDuplicatesSortedAlgorithm } from './algorithms/arrays/removeDuplicatesSorted';
import { moveZerosEndAlgorithm } from './algorithms/arrays/moveZerosEnd';
import { missingNumberAlgorithm } from './algorithms/arrays/missingNumber';
import { bestTimeStockAlgorithm } from './algorithms/arrays/bestTimeStock';
import { productExceptSelfAlgorithm } from './algorithms/arrays/productExceptSelf';
import { bubbleSortAlgorithm } from './algorithms/sorting/bubbleSort';
import { selectionSortAlgorithm } from './algorithms/sorting/selectionSort';
import { insertionSortAlgorithm } from './algorithms/sorting/insertionSort';
import { mergeSortAlgorithm } from './algorithms/sorting/mergeSort';
import { quickSortAlgorithm } from './algorithms/sorting/quickSort';
import { countingSortAlgorithm } from './algorithms/sorting/countingSort';
import { heapSortAlgorithm } from './algorithms/sorting/heapSort';
import { radixSortAlgorithm } from './algorithms/sorting/radixSort';
import { wiggleSortAlgorithm } from './algorithms/sorting/wiggleSort';
import { binarySearchAlgorithm } from './algorithms/binary-search/binarySearch';
import { lowerBoundAlgorithm } from './algorithms/binary-search/lowerBound';
import { upperBoundAlgorithm } from './algorithms/binary-search/upperBound';
import { searchRotatedAlgorithm } from './algorithms/binary-search/searchRotatedArray';
import { peakElementAlgorithm } from './algorithms/binary-search/peakElement';
import { kthMissingAlgorithm } from './algorithms/binary-search/kthMissingPositive';
import { kokoBananasAlgorithm } from './algorithms/binary-search/kokoBananas';
import { shippingCapacityAlgorithm } from './algorithms/binary-search/shippingCapacity';
import { search2dMatrixAlgorithm } from './algorithms/binary-search/search2dMatrix';
import { sqrtXAlgorithm } from './algorithms/binary-search/sqrtX';
import { nthRootAlgorithm } from './algorithms/binary-search/nthRoot';
import { minDaysBouquetsAlgorithm } from './algorithms/binary-search/minDaysBouquets';
import { smallestDivisorAlgorithm } from './algorithms/binary-search/smallestDivisor';
import { aggressiveCowsAlgorithm } from './algorithms/binary-search/aggressiveCows';
import { bookAllocationAlgorithm } from './algorithms/binary-search/bookAllocation';
import { splitArrayLargestSumAlgorithm } from './algorithms/binary-search/splitArrayLargestSum';
import { paintersPartitionAlgorithm } from './algorithms/binary-search/paintersPartition';
import { minimizeMaxGasStationAlgorithm } from './algorithms/binary-search/minimizeMaxGasStation';
import { medianTwoSortedArraysAlgorithm } from './algorithms/binary-search/medianTwoSortedArrays';
import { kthElementTwoSortedAlgorithm } from './algorithms/binary-search/kthElementTwoSorted';
import { searchInsertPositionAlgorithm } from './algorithms/binary-search/searchInsertPosition';
import { firstLastOccurrenceAlgorithm } from './algorithms/binary-search/firstLastOccurrence';
import { findMinRotatedAlgorithm } from './algorithms/binary-search/findMinRotated';
import { singleElementSortedAlgorithm } from './algorithms/binary-search/singleElementSorted';
import { search2dMatrixIIAlgorithm } from './algorithms/binary-search/search2dMatrixII';
import { validPalindromeAlgorithm } from './algorithms/strings/validPalindrome';
import { validAnagramAlgorithm } from './algorithms/strings/validAnagram';
import { kmpAlgorithm } from './algorithms/strings/kmpPatternSearch';
import { longestPalindromicSubstringAlgorithm } from './algorithms/strings/longestPalindromicSubstring';
import { romanToIntegerAlgorithm } from './algorithms/strings/romanToInteger';
import { rabinKarpAlgorithm } from './algorithms/strings/rabinKarp';
import { reverseWordsStringAlgorithm } from './algorithms/strings/reverseWords';
import { reverseLinkedListAlgorithm } from './algorithms/linked-lists/reverseLinkedList';
import { middleLinkedListAlgorithm } from './algorithms/linked-lists/middleLinkedList';
import { linkedListCycleAlgorithm } from './algorithms/linked-lists/linkedListCycle';
import { mergeTwoListsAlgorithm } from './algorithms/linked-lists/mergeTwoLists';
import { palindromeLinkedListAlgorithm } from './algorithms/linked-lists/palindromeLinkedList';
import { removeNthFromEndAlgorithm } from './algorithms/linked-lists/removeNthFromEnd';
import { cycleEntryPointAlgorithm } from './algorithms/linked-lists/cycleEntryPoint';
import { oddEvenLinkedListAlgorithm } from './algorithms/linked-lists/oddEvenLinkedList';
import { intersectionTwoListsAlgorithm } from './algorithms/linked-lists/intersectionTwoLists';
import { rotateLinkedListAlgorithm } from './algorithms/linked-lists/rotateLinkedList';
import { validParenthesesAlgorithm } from './algorithms/stacks/validParentheses';
import { nextGreaterElementAlgorithm } from './algorithms/stacks/nextGreaterElement';
import { stockSpanAlgorithm } from './algorithms/stacks/stockSpan';
import { largestRectangleAlgorithm } from './algorithms/stacks/largestRectangle';
import { slidingWindowMaxAlgorithm } from './algorithms/stacks/slidingWindowMax';
import { minStackAlgorithm } from './algorithms/stacks/minStack';
import { evaluateRpnAlgorithm } from './algorithms/stacks/evaluateRpn';
import { asteroidCollisionAlgorithm } from './algorithms/stacks/asteroidCollision';
import { removeKDigitsAlgorithm } from './algorithms/stacks/removeKDigits';
import { longestUniqueSubstringAlgorithm } from './algorithms/sliding-window/longestUniqueSubstring';
import { minWindowSubstringAlgorithm } from './algorithms/sliding-window/minWindowSubstring';
import { maxSumSubarraySizeKAlgorithm } from './algorithms/sliding-window/maxSumSubarrayK';
import { maxConsecutiveOnesIIIAlgorithm } from './algorithms/sliding-window/maxConsecutiveOnesIII';
import { containerWithMostWaterAlgorithm } from './algorithms/sliding-window/containerWithMostWater';
import { subsetsAlgorithm } from './algorithms/backtracking/subsets';
import { permutationsAlgorithm } from './algorithms/backtracking/permutations';
import { combinationSumAlgorithm } from './algorithms/backtracking/combinationSum';
import { inorderTraversalAlgorithm } from './algorithms/trees/inorderTraversal';
import { levelOrderAlgorithm } from './algorithms/trees/levelOrder';
import { validateBstAlgorithm } from './algorithms/trees/validateBst';
import { btDiameterAlgorithm } from './algorithms/trees/btDiameter';
import { btLcaAlgorithm } from './algorithms/trees/btLca';
import { kthLargestAlgorithm } from './algorithms/heaps/kthLargest';
import { topKFrequentAlgorithm } from './algorithms/heaps/topKFrequent';
import { graphBfsAlgorithm } from './algorithms/graphs/bfs';
import { graphDfsAlgorithm } from './algorithms/graphs/dfs';
import { topologicalSortAlgorithm } from './algorithms/graphs/topologicalSort';
import { dijkstraAlgorithm } from './algorithms/graphs/dijkstra';
import { rottingOrangesAlgorithm } from './algorithms/graphs/rottingOranges';
import { bipartiteGraphCheckAlgorithm } from './algorithms/graphs/bipartiteCheck';
import { activitySelectionAlgorithm } from './algorithms/greedy/activitySelection';
import { jumpGameAlgorithm } from './algorithms/greedy/jumpGame';
import { sieveAlgorithm } from './algorithms/math-bits/sieve';
import { binaryExpAlgorithm } from './algorithms/math-bits/binaryExponentiation';
import { countDigitsAlgorithm } from './algorithms/math-bits/countDigits';
import { gcdEuclideanAlgorithm } from './algorithms/math-bits/gcdEuclidean';
import { nQueensAlgorithm } from './algorithms/backtracking/nQueens';
import { unionFindAlgorithm } from './algorithms/advanced-ds/unionFind';
import { PACK_1_ALGOS } from './algorithms/curriculum/pack1MathSortArraysBs';
import { PACK_2_ALGOS } from './algorithms/curriculum/pack2StringsLlRecBits';
import { PACK_3_ALGOS } from './algorithms/curriculum/pack3StacksSwHeapsGreedy';
import { PACK_4_ALGOS } from './algorithms/curriculum/pack4TreesBstGraphs';
import { PACK_5_ALGOS } from './algorithms/curriculum/pack5DpAdvDs';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const ALGORITHM_CATALOG: AlgorithmDefinition<any>[] = [
  // Math & Bit Manipulation
  countDigitsAlgorithm,
  gcdEuclideanAlgorithm,
  sieveAlgorithm,
  binaryExpAlgorithm,
  // Recursion & Backtracking
  nQueensAlgorithm,
  // Arrays
  twoSumAlgorithm,
  kadaneAlgorithm,
  dutchNationalFlagAlgorithm,
  rotateArrayAlgorithm,
  threeSumAlgorithm,
  majorityElementAlgorithm,
  mergeIntervalsAlgorithm,
  trappingRainwaterAlgorithm,
  countInversionsAlgorithm,
  largestElementAlgorithm,
  removeDuplicatesSortedAlgorithm,
  moveZerosEndAlgorithm,
  missingNumberAlgorithm,
  bestTimeStockAlgorithm,
  productExceptSelfAlgorithm,
  // Sorting
  bubbleSortAlgorithm,
  selectionSortAlgorithm,
  insertionSortAlgorithm,
  mergeSortAlgorithm,
  quickSortAlgorithm,
  countingSortAlgorithm,
  heapSortAlgorithm,
  radixSortAlgorithm,
  wiggleSortAlgorithm,
  // Binary Search
  binarySearchAlgorithm,
  lowerBoundAlgorithm,
  upperBoundAlgorithm,
  searchRotatedAlgorithm,
  peakElementAlgorithm,
  kthMissingAlgorithm,
  kokoBananasAlgorithm,
  shippingCapacityAlgorithm,
  search2dMatrixAlgorithm,
  sqrtXAlgorithm,
  nthRootAlgorithm,
  minDaysBouquetsAlgorithm,
  smallestDivisorAlgorithm,
  aggressiveCowsAlgorithm,
  bookAllocationAlgorithm,
  splitArrayLargestSumAlgorithm,
  paintersPartitionAlgorithm,
  minimizeMaxGasStationAlgorithm,
  medianTwoSortedArraysAlgorithm,
  kthElementTwoSortedAlgorithm,
  searchInsertPositionAlgorithm,
  firstLastOccurrenceAlgorithm,
  findMinRotatedAlgorithm,
  singleElementSortedAlgorithm,
  search2dMatrixIIAlgorithm,
  // Strings
  validPalindromeAlgorithm,
  validAnagramAlgorithm,
  kmpAlgorithm,
  longestPalindromicSubstringAlgorithm,
  romanToIntegerAlgorithm,
  rabinKarpAlgorithm,
  reverseWordsStringAlgorithm,
  // Linked Lists
  reverseLinkedListAlgorithm,
  middleLinkedListAlgorithm,
  linkedListCycleAlgorithm,
  mergeTwoListsAlgorithm,
  palindromeLinkedListAlgorithm,
  removeNthFromEndAlgorithm,
  cycleEntryPointAlgorithm,
  oddEvenLinkedListAlgorithm,
  intersectionTwoListsAlgorithm,
  rotateLinkedListAlgorithm,
  // Recursion & Backtracking
  subsetsAlgorithm,
  permutationsAlgorithm,
  combinationSumAlgorithm,
  // Stacks & Queues
  validParenthesesAlgorithm,
  nextGreaterElementAlgorithm,
  stockSpanAlgorithm,
  largestRectangleAlgorithm,
  slidingWindowMaxAlgorithm,
  minStackAlgorithm,
  evaluateRpnAlgorithm,
  asteroidCollisionAlgorithm,
  removeKDigitsAlgorithm,
  // Sliding Window
  longestUniqueSubstringAlgorithm,
  minWindowSubstringAlgorithm,
  maxSumSubarraySizeKAlgorithm,
  maxConsecutiveOnesIIIAlgorithm,
  containerWithMostWaterAlgorithm,
  // Heaps
  kthLargestAlgorithm,
  topKFrequentAlgorithm,
  // Trees & BST
  inorderTraversalAlgorithm,
  levelOrderAlgorithm,
  validateBstAlgorithm,
  btDiameterAlgorithm,
  btLcaAlgorithm,
  // Graphs
  graphBfsAlgorithm,
  graphDfsAlgorithm,
  topologicalSortAlgorithm,
  dijkstraAlgorithm,
  rottingOrangesAlgorithm,
  bipartiteGraphCheckAlgorithm,
  // Greedy
  activitySelectionAlgorithm,
  jumpGameAlgorithm,
  // Dynamic Programming
  fibonacciAlgorithm,
  knapsackAlgorithm,
  lcsAlgorithm,
  coinChangeAlgorithm,
  lisAlgorithm,
  editDistanceAlgorithm,
  climbingStairsAlgorithm,
  frogJumpDpAlgorithm,
  houseRobberAlgorithm,
  uniquePathsGridAlgorithm,
  minPathSumGridAlgorithm,
  subsetSumTargetAlgorithm,
  partitionEqualSubsetSumAlgorithm,
  unboundedKnapsackAlgorithm,
  // Advanced DS
  unionFindAlgorithm,
  // Remaining Curriculum Packs (291 algorithms -> 406 total)
  ...PACK_1_ALGOS,
  ...PACK_2_ALGOS,
  ...PACK_3_ALGOS,
  ...PACK_4_ALGOS,
  ...PACK_5_ALGOS,
];

export const TOPIC_METADATA: Array<{
  id: TopicId;
  label: string;
  description: string;
  roadmapOrder: number;
}> = [
  { id: 'math-bits', label: 'Math & Bit Manipulation', description: 'Primes, sieves, and logarithmic binary exponentiation.', roadmapOrder: 1 },
  { id: 'arrays', label: 'Arrays', description: 'Hashing, subarrays, in-place partitioning, intervals, and rotation.', roadmapOrder: 2 },
  { id: 'sorting', label: 'Sorting', description: 'Elementary comparison sorts, divide-and-conquer, and linear counting sort.', roadmapOrder: 3 },
  { id: 'binary-search', label: 'Binary Search', description: 'Logarithmic search, bounds, rotated arrays, 2D matrices, and BS on answer.', roadmapOrder: 4 },
  { id: 'strings', label: 'Strings', description: 'Two pointers, frequency counting, and linear-time KMP pattern matching.', roadmapOrder: 5 },
  { id: 'linked-lists', label: 'Linked Lists', description: 'Pointer rewiring, fast/slow cycle detection, merging, and palindromes.', roadmapOrder: 6 },
  { id: 'recursion-backtracking', label: 'Recursion & Backtracking', description: 'Subsets, permutations, and unbounded combination search trees.', roadmapOrder: 7 },
  { id: 'stacks-queues', label: 'Stacks & Queues', description: 'LIFO matching, monotonic stacks, histograms, and sliding window deques.', roadmapOrder: 8 },
  { id: 'sliding-window', label: 'Sliding Window', description: 'Variable-size windows with jump maps and character deficit tracking.', roadmapOrder: 9 },
  { id: 'heaps', label: 'Heaps & Priority Queues', description: 'Top-K selection and frequency-ordered priority queues.', roadmapOrder: 10 },
  { id: 'trees-bst', label: 'Binary Trees & BST', description: 'DFS/BFS traversals and strict BST bound validation.', roadmapOrder: 11 },
  { id: 'graphs', label: 'Graphs', description: 'BFS, DFS, Kahn’s topological sort, and Dijkstra’s shortest path.', roadmapOrder: 12 },
  { id: 'greedy', label: 'Greedy Algorithms', description: 'Activity selection and reachability invariants.', roadmapOrder: 13 },
  { id: 'dynamic-programming', label: 'Dynamic Programming', description: '1D/2D tabulation, Knapsack, LCS, LIS, and Edit Distance.', roadmapOrder: 14 },
  { id: 'advanced-ds', label: 'Advanced Data Structures', description: 'Disjoint Set Union with path compression and union by rank.', roadmapOrder: 15 },
];

export function getAlgorithmById(id: string) {
  return ALGORITHM_CATALOG.find((algo) => algo.id === id || algo.slug === id);
}
