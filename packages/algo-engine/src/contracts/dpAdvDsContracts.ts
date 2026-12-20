import type { ProblemSignature } from '../types';

export const DP_ADV_DS_CONTRACTS: Record<string, ProblemSignature> = {
  "fibonacci": {
    "functionName": "fib",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "knapsack-01": {
    "functionName": "knapsack",
    "params": [
      {
        "name": "weights",
        "type": "int[]"
      },
      {
        "name": "values",
        "type": "int[]"
      },
      {
        "name": "capacity",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "lcs": {
    "functionName": "longestCommonSubsequence",
    "params": [
      {
        "name": "text1",
        "type": "string"
      },
      {
        "name": "text2",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "coin-change": {
    "functionName": "coinChange",
    "params": [
      {
        "name": "coins",
        "type": "int[]"
      },
      {
        "name": "amount",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "lis": {
    "functionName": "lis",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "edit-distance": {
    "functionName": "minDistance",
    "params": [
      {
        "name": "word1",
        "type": "string"
      },
      {
        "name": "word2",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "climbing-stairs": {
    "functionName": "climbStairs",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "frog-jump-dp": {
    "functionName": "frogJumpDp",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "house-robber": {
    "functionName": "houseRobber",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "unique-paths-grid": {
    "functionName": "uniquePaths",
    "params": [
      {
        "name": "m",
        "type": "int"
      },
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "min-path-sum-grid": {
    "functionName": "minPathSum",
    "params": [
      {
        "name": "grid",
        "type": "int[][]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "subset-sum-target": {
    "functionName": "isSubsetSum",
    "params": [
      {
        "name": "arr",
        "type": "int[]"
      },
      {
        "name": "sum",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "partition-equal-subset-sum": {
    "functionName": "partitionEqualSubsetSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "unbounded-knapsack": {
    "functionName": "unboundedKnapsack",
    "params": [
      {
        "name": "wt",
        "type": "int[]"
      },
      {
        "name": "val",
        "type": "int[]"
      },
      {
        "name": "capacity",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "union-find-dsu": {
    "functionName": "unionFindDsu",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "frog-jump-k-steps": {
    "functionName": "frogJumpKSteps",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "house-robber-ii": {
    "functionName": "houseRobberIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "ninja-training-2d": {
    "functionName": "ninjaTraining2d",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "unique-paths-obstacles": {
    "functionName": "uniquePathsObstacles",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "triangle-min-path": {
    "functionName": "triangleMinPath",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "min-falling-path-sum": {
    "functionName": "minFallingPathSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "partition-min-abs-diff": {
    "functionName": "partitionMinAbsDiff",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-subsets-sum-k": {
    "functionName": "countSubsetsSumK",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "target-sum-signs": {
    "functionName": "targetSumSigns",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "rod-cutting-dp": {
    "functionName": "rodCuttingDp",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "coin-change-ii": {
    "functionName": "coinChangeIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-common-substring": {
    "functionName": "longestCommonSubstr",
    "params": [
      {
        "name": "s1",
        "type": "string"
      },
      {
        "name": "s2",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-palindromic-subseq": {
    "functionName": "longestPalindromeSubseq",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "min-insertions-palindrome": {
    "functionName": "minInsertions",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "shortest-common-supersequence": {
    "functionName": "shortestCommonSupersequenceLength",
    "params": [
      {
        "name": "str1",
        "type": "string"
      },
      {
        "name": "str2",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "distinct-subsequences": {
    "functionName": "numDistinct",
    "params": [
      {
        "name": "s",
        "type": "string"
      },
      {
        "name": "t",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "wildcard-matching": {
    "functionName": "isMatch",
    "params": [
      {
        "name": "s",
        "type": "string"
      },
      {
        "name": "p",
        "type": "string"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "stock-buy-sell-ii": {
    "functionName": "stockBuySellIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "stock-buy-sell-iii-iv": {
    "functionName": "stockBuySellIiiIv",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "stock-cooldown-fee": {
    "functionName": "stockCooldownFee",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "largest-divisible-subset": {
    "functionName": "largestDivisibleSubset",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-bitonic-subsequence": {
    "functionName": "longestBitonicSubsequence",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "matrix-chain-multiplication": {
    "functionName": "matrixChainMultiplication",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "min-cost-cut-stick": {
    "functionName": "minCostCutStick",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "burst-balloons": {
    "functionName": "burstBalloons",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "palindrome-partitioning-ii": {
    "functionName": "minCut",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "partition-array-max-sum": {
    "functionName": "partitionArrayMaxSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-square-submatrices": {
    "functionName": "countSquareSubmatrices",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "maximal-square-grid": {
    "functionName": "maximalSquareGrid",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "word-break-dp": {
    "functionName": "wordBreak",
    "params": [
      {
        "name": "s",
        "type": "string"
      },
      {
        "name": "wordDict",
        "type": "string[]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "decode-ways": {
    "functionName": "numDecodings",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "perfect-squares-dp": {
    "functionName": "perfectSquaresDp",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "cherry-pickup-ii": {
    "functionName": "cherryPickupIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "egg-dropping-puzzle": {
    "functionName": "superEggDrop",
    "params": [
      {
        "name": "k",
        "type": "int"
      },
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "implement-trie-prefix-tree": {
    "functionName": "searchWordsInTrie",
    "params": [
      {
        "name": "words",
        "type": "string[]"
      },
      {
        "name": "query",
        "type": "string"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "trie-count-words-prefix": {
    "functionName": "countWordsEqualTo",
    "params": [
      {
        "name": "words",
        "type": "string[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-word-all-prefixes": {
    "functionName": "longestWord",
    "params": [
      {
        "name": "words",
        "type": "string[]"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "count-distinct-substrings-trie": {
    "functionName": "countDistinctSubstringsTrie",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "max-xor-trie": {
    "functionName": "maxXorTrie",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "max-xor-with-limit": {
    "functionName": "maxXorWithLimit",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "fenwick-tree-bit": {
    "functionName": "fenwickTreeBit",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "segment-tree-range-sum": {
    "functionName": "segmentTreeRangeSum",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "segment-tree-lazy-prop": {
    "functionName": "segmentTreeLazyProp",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "sparse-table-rmq": {
    "functionName": "sparseTableRmq",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-happy-prefix": {
    "functionName": "longestHappyPrefix",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "shortest-palindrome-kmp": {
    "functionName": "shortestPalindromeKmp",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "distinct-echo-substrings": {
    "functionName": "distinctEchoSubstrings",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  }
};
