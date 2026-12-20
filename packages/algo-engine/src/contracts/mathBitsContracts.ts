import type { ProblemSignature } from '../types';

export const MATH_BITS_CONTRACTS: Record<string, ProblemSignature> = {
  "count-digits": {
    "functionName": "countDigits",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "gcd-euclidean": {
    "functionName": "gcd",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "sieve-eratosthenes": {
    "functionName": "countPrimes",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "binary-exponentiation": {
    "functionName": "myPow",
    "params": [
      {
        "name": "base",
        "type": "long"
      },
      {
        "name": "exp",
        "type": "long"
      }
    ],
    "returnType": "long",
    "contractVersion": 2
  },
  "reverse-integer": {
    "functionName": "reverseInteger",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "palindrome-number": {
    "functionName": "isPalindrome",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "lcm-euclidean": {
    "functionName": "lcm",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "long",
    "contractVersion": 2
  },
  "armstrong-number": {
    "functionName": "isArmstrong",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "print-all-divisors": {
    "functionName": "getDivisors",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "frequency-map-basics": {
    "functionName": "frequencyMapBasics",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "sum-first-n-numbers": {
    "functionName": "sumFirstNNumbers",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "check-prime-sqrt": {
    "functionName": "isPrime",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "prime-factorization-spf": {
    "functionName": "primeFactorizationSpf",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "modular-inverse-fermat": {
    "functionName": "modularInverseFermat",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "count-primes-range": {
    "functionName": "countPrimesRange",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "trailing-zeros-factorial": {
    "functionName": "trailingZerosFactorial",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "ncr-mod-p": {
    "functionName": "ncrModP",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "segmented-sieve": {
    "functionName": "segmentedSieve",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "extended-euclidean": {
    "functionName": "extendedEuclidean",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "euler-totient": {
    "functionName": "eulerTotient",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "catalan-numbers": {
    "functionName": "catalanNumbers",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "matrix-exponentiation": {
    "functionName": "matrixExponentiation",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "pigeonhole-subarray-div": {
    "functionName": "pigeonholeSubarrayDiv",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "miller-rabin-primality": {
    "functionName": "millerRabinPrimality",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "chinese-remainder-theorem": {
    "functionName": "chineseRemainderTheorem",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "check-kth-bit-set": {
    "functionName": "checkKthBitSet",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "check-power-of-two": {
    "functionName": "checkPowerOfTwo",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "bool",
    "contractVersion": 2
  },
  "count-set-bits": {
    "functionName": "countSetBits",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "swap-two-numbers-xor": {
    "functionName": "swapTwoNumbersXor",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "min-bit-flips": {
    "functionName": "minBitFlips",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "xor-range-l-to-r": {
    "functionName": "xorRangeLToR",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "single-number-ii": {
    "functionName": "singleNumberIi",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "single-number-iii": {
    "functionName": "singleNumberIii",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "power-set-bitmask": {
    "functionName": "powerSetBitmask",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      },
      {
        "name": "c",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "divide-two-integers-bits": {
    "functionName": "divideTwoIntegersBits",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "counting-bits-0-to-n": {
    "functionName": "countingBits0ToN",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  },
  "reverse-bits-32": {
    "functionName": "reverseBits32",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "long",
    "contractVersion": 2
  },
  "bitwise-and-range": {
    "functionName": "bitwiseAndRange",
    "params": [
      {
        "name": "a",
        "type": "int"
      },
      {
        "name": "b",
        "type": "int"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "max-xor-two-numbers": {
    "functionName": "maxXorTwoNumbers",
    "params": [
      {
        "name": "nums",
        "type": "int[]"
      }
    ],
    "returnType": "int",
    "contractVersion": 2
  },
  "gray-code-sequence": {
    "functionName": "grayCodeSequence",
    "params": [
      {
        "name": "n",
        "type": "int"
      }
    ],
    "returnType": "int[]",
    "contractVersion": 2
  }
};
