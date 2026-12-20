import type { ProblemSignature } from '../types';

export const ARRAYS_SORTING_BS_CONTRACTS: Record<string, ProblemSignature> = {
  "two-sum": {
    "functionName": "twoSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "outputComparator": "unordered-int-array",
    "contractVersion": 2
  },
  "kadane-max-subarray": {
    "functionName": "kadaneMaxSubarray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "dutch-national-flag": {
    "functionName": "sortColors",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "rotate-array": {
    "functionName": "rotate",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "k",
        "type": "int"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "three-sum": {
    "functionName": "threeSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[][]",
    "contractVersion": 2
  },
  "majority-element": {
    "functionName": "majorityElement",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "merge-intervals": {
    "functionName": "merge",
    "params": [
      {
        "name": "intervals",
        "type": "int[][]"
      }
    ],
    "returnType": "int[][]",
    "contractVersion": 2
  },
  "trapping-rainwater": {
    "functionName": "trappingRainwater",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-inversions": {
    "functionName": "countInversions",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "largest-element": {
    "functionName": "largestElement",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "remove-duplicates-sorted": {
    "functionName": "removeDuplicatesSorted",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "move-zeros-end": {
    "functionName": "moveZeroes",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "missing-number-array": {
    "functionName": "missingNumberArray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "best-time-buy-sell-stock": {
    "functionName": "bestTimeBuySellStock",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "product-except-self": {
    "functionName": "productExceptSelf",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "bubble-sort": {
    "functionName": "bubbleSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "selection-sort": {
    "functionName": "selectionSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "insertion-sort": {
    "functionName": "insertionSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "merge-sort": {
    "functionName": "mergeSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "quick-sort": {
    "functionName": "quickSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "counting-sort": {
    "functionName": "countingSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "heap-sort": {
    "functionName": "heapSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "radix-sort": {
    "functionName": "radixSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "wiggle-sort": {
    "functionName": "wiggleSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "binary-search": {
    "functionName": "search",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "lower-bound": {
    "functionName": "lowerBound",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "upper-bound": {
    "functionName": "upperBound",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "search-rotated-array": {
    "functionName": "searchRotatedArray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "peak-element": {
    "functionName": "peakElement",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "kth-missing-positive": {
    "functionName": "kthMissingPositive",
    "params": [
      {
        "name": "arr",
        "type": "int[]"
      },
      {
        "name": "k",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "koko-eating-bananas": {
    "functionName": "minEatingSpeed",
    "params": [
      {
        "name": "piles",
        "type": "int[]"
      },
      {
        "name": "h",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "shipping-capacity": {
    "functionName": "shipWithinDays",
    "params": [
      {
        "name": "weights",
        "type": "int[]"
      },
      {
        "name": "days",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "search-2d-matrix": {
    "functionName": "searchMatrix",
    "params": [
      {
        "name": "matrix",
        "type": "int[][]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "sqrt-x": {
    "functionName": "sqrtX",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "nth-root": {
    "functionName": "nthRoot",
    "params": [
      {
        "name": "n",
        "type": "int"
      },
      {
        "name": "m",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "min-days-bouquets": {
    "functionName": "minDays",
    "params": [
      {
        "name": "bloomDay",
        "type": "int[]"
      },
      {
        "name": "m",
        "type": "int"
      },
      {
        "name": "k",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "smallest-divisor": {
    "functionName": "smallestDivisor",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "threshold",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "aggressive-cows": {
    "functionName": "aggressiveCows",
    "params": [
      {
        "name": "stalls",
        "type": "int[]"
      },
      {
        "name": "cows",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "book-allocation": {
    "functionName": "allocateBooks",
    "params": [
      {
        "name": "pages",
        "type": "int[]"
      },
      {
        "name": "students",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "split-array-largest-sum": {
    "functionName": "splitArrayLargestSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "k",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "painters-partition": {
    "functionName": "paintersPartition",
    "params": [
      {
        "name": "boards",
        "type": "int[]"
      },
      {
        "name": "painters",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "minimize-max-gas-station": {
    "functionName": "minmaxGasDist",
    "params": [
      {
        "name": "stations",
        "type": "int[]"
      },
      {
        "name": "k",
        "type": "int"
      }
    ],
    "returnType": "double",
    "outputComparator": "float-1e-4",
    "contractVersion": 2
  },
  "median-two-sorted-arrays": {
    "functionName": "findMedianSortedArrays",
    "params": [
      {
        "name": "nums1",
        "type": "int[]"
      },
      {
        "name": "nums2",
        "type": "int[]"
      }
    ],
    "returnType": "double",
    "outputComparator": "float-1e-4",
    "contractVersion": 2
  },
  "kth-element-two-sorted": {
    "functionName": "kthElement",
    "params": [
      {
        "name": "a",
        "type": "int[]"
      },
      {
        "name": "b",
        "type": "int[]"
      },
      {
        "name": "k",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "search-insert-position": {
    "functionName": "searchInsertPosition",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "first-last-occurrence": {
    "functionName": "firstLastOccurrence",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "find-min-rotated-array": {
    "functionName": "findMinRotatedArray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "single-element-sorted": {
    "functionName": "singleElementSorted",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "search-2d-matrix-ii": {
    "functionName": "searchMatrix",
    "params": [
      {
        "name": "matrix",
        "type": "int[][]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "recursive-bubble-sort": {
    "functionName": "recursiveBubbleSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "recursive-insertion-sort": {
    "functionName": "recursiveInsertionSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "bucket-sort": {
    "functionName": "bucketSort",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "check-sorted-rotated": {
    "functionName": "checkSortedRotated",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "union-sorted-arrays": {
    "functionName": "unionSortedArrays",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "max-consecutive-ones": {
    "functionName": "maxConsecutiveOnes",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "single-number-once": {
    "functionName": "singleNumberOnce",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-subarray-sum-k-pos": {
    "functionName": "longestSubarraySumKPos",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "rearrange-by-sign": {
    "functionName": "rearrangeBySign",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "next-permutation": {
    "functionName": "nextPermutation",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "leaders-in-array": {
    "functionName": "leadersInArray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "longest-consecutive-sequence": {
    "functionName": "longestConsecutiveSequence",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "set-matrix-zeroes": {
    "functionName": "setZeroes",
    "params": [
      {
        "name": "matrix",
        "type": "int[][]"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "rotate-matrix-90": {
    "functionName": "rotate",
    "params": [
      {
        "name": "matrix",
        "type": "int[][]"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "spiral-matrix-traversal": {
    "functionName": "spiralOrder",
    "params": [
      {
        "name": "matrix",
        "type": "int[][]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "subarray-sum-equals-k": {
    "functionName": "subarraySumEqualsK",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "pascals-triangle": {
    "functionName": "pascalsTriangle",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "majority-element-n3": {
    "functionName": "majorityElementN3",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "four-sum": {
    "functionName": "fourSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "largest-subarray-zero-sum": {
    "functionName": "largestSubarrayZeroSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-subarrays-xor-k": {
    "functionName": "countSubarraysXorK",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "merge-sorted-arrays-o1": {
    "functionName": "mergeSortedArraysO1",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "find-repeating-missing": {
    "functionName": "findRepeatingMissing",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "reverse-pairs": {
    "functionName": "reversePairs",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "max-product-subarray": {
    "functionName": "maxProductSubarray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "subarray-sums-divisible-k": {
    "functionName": "subarraySumsDivisibleK",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "first-missing-positive": {
    "functionName": "firstMissingPositive",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "floor-ceil-sorted": {
    "functionName": "floorCeilSorted",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "count-occurrences-sorted": {
    "functionName": "countOccurrencesSorted",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "search-rotated-array-ii": {
    "functionName": "searchRotatedArrayIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "rotation-count-array": {
    "functionName": "rotationCountArray",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "row-with-max-ones": {
    "functionName": "rowWithMaxOnes",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "peak-element-2d": {
    "functionName": "findPeakGrid",
    "params": [
      {
        "name": "mat",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "matrix-median": {
    "functionName": "median",
    "params": [
      {
        "name": "matrix",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  }
};
