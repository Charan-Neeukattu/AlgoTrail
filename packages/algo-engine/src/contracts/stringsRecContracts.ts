import type { ProblemSignature } from '../types';

export const STRINGS_REC_CONTRACTS: Record<string, ProblemSignature> = {
  "n-queens": {
    "functionName": "solveNQueens",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "valid-palindrome": {
    "functionName": "isPalindrome",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "valid-anagram": {
    "functionName": "isAnagram",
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
    "returnType": "bool",
    "contractVersion": 2
  },
  "kmp-pattern-search": {
    "functionName": "kmpPatternSearch",
    "params": [
      {
        "name": "text",
        "type": "string"
      },
      {
        "name": "pattern",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "longest-palindromic-substring": {
    "functionName": "longestPalindromicSubstring",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "roman-to-integer": {
    "functionName": "romanToInteger",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "rabin-karp-rolling-hash": {
    "functionName": "rabinKarpRollingHash",
    "params": [
      {
        "name": "text",
        "type": "string"
      },
      {
        "name": "pattern",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "reverse-words-string": {
    "functionName": "reverseWordsString",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "subsets-backtracking": {
    "functionName": "subsets",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[][]",
    "outputComparator": "unordered-nested-int-array",
    "contractVersion": 2
  },
  "permutations-backtracking": {
    "functionName": "permute",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[][]",
    "outputComparator": "unordered-nested-int-array",
    "contractVersion": 2
  },
  "combination-sum": {
    "functionName": "combinationSum",
    "params": [
      {
        "name": "candidates",
        "type": "int[]"
      },
      {
        "name": "target",
        "type": "int"
      }
    ],
    "returnType": "int[][]",
    "outputComparator": "unordered-nested-int-array",
    "contractVersion": 2
  },
  "remove-outermost-parens": {
    "functionName": "removeOuterParentheses",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "largest-odd-number-string": {
    "functionName": "largestOddNumber",
    "params": [
      {
        "name": "num",
        "type": "string"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "longest-common-prefix": {
    "functionName": "longestCommonPrefix",
    "params": [
      {
        "name": "strs",
        "type": "string[]"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "isomorphic-strings": {
    "functionName": "isIsomorphic",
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
    "returnType": "bool",
    "contractVersion": 2
  },
  "rotate-string-check": {
    "functionName": "rotateString",
    "params": [
      {
        "name": "s",
        "type": "string"
      },
      {
        "name": "goal",
        "type": "string"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "sort-chars-by-frequency": {
    "functionName": "frequencySort",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "max-nesting-depth": {
    "functionName": "maxDepth",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "string-to-integer-atoi": {
    "functionName": "myAtoi",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "sum-beauty-substrings": {
    "functionName": "beautySum",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "group-anagrams": {
    "functionName": "groupAnagramsCount",
    "params": [
      {
        "name": "strs",
        "type": "string[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "z-algorithm-search": {
    "functionName": "zSearchCount",
    "params": [
      {
        "name": "text",
        "type": "string"
      },
      {
        "name": "pattern",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "min-chars-palindrome-front": {
    "functionName": "minCharToAdd",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-and-say": {
    "functionName": "countAndSay",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "min-swaps-bracket-balance": {
    "functionName": "minSwaps",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "encode-decode-strings": {
    "functionName": "encode",
    "params": [
      {
        "name": "strs",
        "type": "string[]"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "repeated-string-match": {
    "functionName": "repeatedStringMatch",
    "params": [
      {
        "name": "a",
        "type": "string"
      },
      {
        "name": "b",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "integer-to-roman": {
    "functionName": "intToRoman",
    "params": [
      {
        "name": "num",
        "type": "int"
      }
    ],
    "returnType": "string",
    "contractVersion": 2
  },
  "recursion-power-x-n": {
    "functionName": "myPow",
    "params": [
      {
        "name": "x",
        "type": "long"
      },
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "long",
    "contractVersion": 2
  },
  "generate-binary-strings": {
    "functionName": "generateBinaryStrings",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "generate-parentheses": {
    "functionName": "generateParentheses",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "subsets-ii-unique": {
    "functionName": "subsetsIiUnique",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-subsequences-sum-k": {
    "functionName": "countSubsequencesSumK",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "combination-sum-ii": {
    "functionName": "combinationSumIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "combination-sum-iii": {
    "functionName": "combinationSumIii",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "subset-sums-i": {
    "functionName": "subsetSumsI",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "letter-combinations-phone": {
    "functionName": "letterCombinationsCount",
    "params": [
      {
        "name": "digits",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "palindrome-partitioning": {
    "functionName": "partitionCount",
    "params": [
      {
        "name": "s",
        "type": "string"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "word-search-grid": {
    "functionName": "exist",
    "params": [
      {
        "name": "board",
        "type": "string[]"
      },
      {
        "name": "word",
        "type": "string"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "rat-in-a-maze": {
    "functionName": "ratInAMaze",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "sudoku-solver": {
    "functionName": "solveSudoku",
    "params": [
      {
        "name": "board",
        "type": "int[][]"
      }
    ],
    "returnType": "void",
    "inPlaceParamIndex": 0,
    "contractVersion": 2
  },
  "m-coloring-graph": {
    "functionName": "mColoringGraph",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "expression-add-operators": {
    "functionName": "expressionAddOperators",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "word-break-backtracking": {
    "functionName": "wordBreakCount",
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
    "returnType": "int",
    "contractVersion": 2
  }
};
