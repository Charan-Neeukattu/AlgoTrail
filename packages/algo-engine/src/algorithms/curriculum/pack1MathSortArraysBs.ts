import { buildCompactAlgo, type CompactAlgoSpec } from './packHelpers';

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const modPow = (base: number, exp: number, mod: number): number => {
  let res = 1 % mod;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0) {
    if (e & 1) res = (res * b) % mod;
    b = (b * b) % mod;
    e >>= 1;
  }
  return res;
};
const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0 || n % 3 === 0) return false;
  for (let i = 5; i * i <= n; i += 6) if (n % i === 0 || n % (i + 2) === 0) return false;
  return true;
};

const SPECS: CompactAlgoSpec[] = [
  // --- Math & Hashing (Batch 1 Verified: 16 problems) ---
  {
    id: 'reverse-integer', time: 'O(log10 n)', space: 'O(1)', approach: 'Modulo & Overflow Guard',
    verified: true,
    defaultNums: [1234], exampleIn: 'n = 1234', exampleOut: '4321',
    problemStatement: 'Given a signed 32-bit integer n, return its digits reversed. If reversing n causes it to go outside [-2^31, 2^31 - 1], return 0.',
    inputFormat: 'A single 32-bit signed integer n.',
    outputFormat: 'Print the reversed integer, or 0 if it overflows 32-bit signed range.',
    constraints: ['-2^31 <= n <= 2^31 - 1'],
    explanation: 'Extract the last digit via n % 10, check 32-bit bounds before multiplying rev by 10, and append the digit.',
    cpp: `#include <iostream>\n#include <climits>\nusing namespace std;\n\nint reverseInteger(int n) {\n    int rev = 0;\n    while (n != 0) {\n        int digit = n % 10;\n        n /= 10;\n        if (rev > INT_MAX / 10 || (rev == INT_MAX / 10 && digit > 7)) return 0;\n        if (rev < INT_MIN / 10 || (rev == INT_MIN / 10 && digit < -8)) return 0;\n        rev = rev * 10 + digit;\n    }\n    return rev;\n}\n\nint main() {\n    int n;\n    if (cin >> n) cout << reverseInteger(n) << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef reverse_integer(n: int) -> int:\n    sign = -1 if n < 0 else 1\n    rev = int(str(abs(n))[::-1]) * sign\n    return rev if -2**31 <= rev <= 2**31 - 1 else 0\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print(reverse_integer(n))`,
    java: `import java.util.*;\npublic class Main {\n    static int reverseInteger(int n) {\n        int rev = 0;\n        while (n != 0) {\n            int digit = n % 10;\n            n /= 10;\n            if (rev > Integer.MAX_VALUE / 10 || (rev == Integer.MAX_VALUE / 10 && digit > 7)) return 0;\n            if (rev < Integer.MIN_VALUE / 10 || (rev == Integer.MIN_VALUE / 10 && digit < -8)) return 0;\n            rev = rev * 10 + digit;\n        }\n        return rev;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) System.out.println(reverseInteger(sc.nextInt()));\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Positive', inputSummary: '1234', expectedOutput: '4321' },
      { id: 'tc-2', label: 'Negative', inputSummary: '-120', expectedOutput: '-21' },
      { id: 'tc-3', label: 'Overflow', inputSummary: '1534236469', expectedOutput: '0' },
    ],
    examples: [
      { input: 'n = 1234', output: '4321', explanation: 'Popping digits 4, 3, 2, 1 builds 4321.' },
      { input: 'n = -120', output: '-21', explanation: 'Sign is preserved and trailing zero becomes leading zero (dropped).' },
    ],
    starterCode: {
      cpp: `int reverseInteger(int n) {\n    // TODO\n    return 0;\n}`,
      python: `def reverse_integer(n: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 1234]) => {
      let x = Math.trunc(n);
      let rev = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'compare' | 'complete';
      }> = [
        {
          msg: `Initialize rev = 0 for input n = ${x}.`,
          vars: { n: x, rev: 0 },
          arr: [x, 0],
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'init',
        },
      ];
      let overflow = false;
      while (x !== 0) {
        const digit = x % 10;
        x = Math.trunc(x / 10);
        if (rev > 214748364 || (rev === 214748364 && digit > 7) || rev < -214748364 || (rev === -214748364 && digit < -8)) {
          rev = 0;
          overflow = true;
          trace.push({
            msg: `Overflow guard triggered on digit ${digit}: return 0.`,
            vars: { digit, rev: 0, overflow: true },
            arr: [x, 0],
            lineNumbers: { cpp: 10, python: 6 },
            eventType: 'compare',
          });
          break;
        }
        rev = rev * 10 + digit;
        trace.push({
          msg: `Pop digit ${digit}: remaining n = ${x}, rev = ${rev}.`,
          vars: { digit, n: x, rev },
          arr: [x, rev],
          lineNumbers: { cpp: 12, python: 5 },
          eventType: 'update',
        });
      }
      if (!overflow) {
        trace.push({
          msg: `Finished reversing digits: result = ${rev}.`,
          vars: { result: rev },
          arr: [rev],
          lineNumbers: { cpp: 14, python: 6 },
          eventType: 'complete',
        });
      }
      return { result: String(rev), trace };
    },
  },
  {
    id: 'palindrome-number', time: 'O(log10 n)', space: 'O(1)', approach: 'Half-Reversal',
    verified: true,
    defaultNums: [1221], exampleIn: 'n = 1221', exampleOut: 'true',
    problemStatement: 'Given an integer n, print "true" if n is a palindrome (reads the same forward and backward), and "false" otherwise. Negative numbers are not palindromes.',
    inputFormat: 'A single integer n (-2^31 <= n <= 2^31 - 1).',
    outputFormat: 'Print "true" if n is a palindrome, otherwise "false".',
    constraints: ['-2^31 <= n <= 2^31 - 1'],
    explanation: 'Reverse only the second half of digits until half >= remaining n, avoiding integer overflow.',
    cpp: `#include <iostream>\nusing namespace std;\n\nbool isPalindrome(int n) {\n    if (n < 0 || (n % 10 == 0 && n != 0)) return false;\n    int reversedHalf = 0;\n    while (n > reversedHalf) {\n        reversedHalf = reversedHalf * 10 + (n % 10);\n        n /= 10;\n    }\n    return n == reversedHalf || n == reversedHalf / 10;\n}\n\nint main() {\n    int n;\n    if (cin >> n) cout << (isPalindrome(n) ? "true" : "false") << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef is_palindrome(n: int) -> bool:\n    if n < 0 or (n % 10 == 0 and n != 0):\n        return False\n    rev_half = 0\n    while n > rev_half:\n        rev_half = rev_half * 10 + (n % 10)\n        n //= 10\n    return n == rev_half or n == rev_half // 10\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print("true" if is_palindrome(n) else "false")`,
    java: `import java.util.*;\npublic class Main {\n    static boolean isPalindrome(int n) {\n        if (n < 0 || (n % 10 == 0 && n != 0)) return false;\n        int revHalf = 0;\n        while (n > revHalf) { revHalf = revHalf * 10 + n % 10; n /= 10; }\n        return n == revHalf || n == revHalf / 10;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextInt()) System.out.println(isPalindrome(sc.nextInt()) ? "true" : "false");\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Even Palindrome', inputSummary: '1221', expectedOutput: 'true' },
      { id: 'tc-2', label: 'Negative', inputSummary: '-121', expectedOutput: 'false' },
      { id: 'tc-3', label: 'Trailing Zero', inputSummary: '10', expectedOutput: 'false' },
    ],
    examples: [
      { input: 'n = 1221', output: 'true', explanation: 'Reversed second half 12 equals remaining first half 12.' },
      { input: 'n = -121', output: 'false', explanation: 'Negative numbers are never palindromes due to the minus sign.' },
    ],
    starterCode: {
      cpp: `bool isPalindrome(int n) {\n    // TODO\n    return false;\n}`,
      python: `def is_palindrome(n: int) -> bool:\n    # TODO\n    return False`,
    },
    run: ([n = 1221]) => {
      const orig = Math.trunc(n);
      if (orig < 0 || (orig % 10 === 0 && orig !== 0)) {
        return {
          result: 'false',
          trace: [
            { msg: `Check sign/trailing zero for n = ${orig}.`, vars: { n: orig }, arr: [orig], lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
            { msg: `Quick reject: negative or non-zero ending in 0 → false.`, vars: { n: orig, isPalindrome: false }, arr: [orig], lineNumbers: { cpp: 5, python: 5 }, eventType: 'complete' },
          ],
        };
      }
      let x = orig;
      let revHalf = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize reversedHalf = 0 for n = ${x}.`, vars: { n: x, reversedHalf: 0 }, arr: [x, 0], lineNumbers: { cpp: 6, python: 6 }, eventType: 'init' },
      ];
      while (x > revHalf) {
        const d = x % 10;
        revHalf = revHalf * 10 + d;
        x = Math.floor(x / 10);
        trace.push({
          msg: `Move last digit ${d} to reversedHalf: n = ${x}, reversedHalf = ${revHalf}.`,
          vars: { digit: d, n: x, reversedHalf: revHalf },
          arr: [x, revHalf],
          lineNumbers: { cpp: 8, python: 8 },
          eventType: 'update',
        });
      }
      const ok = x === revHalf || x === Math.floor(revHalf / 10);
      trace.push({
        msg: `Compare halves: n (${x}) vs reversedHalf (${revHalf}) → ${ok}.`,
        vars: { n: x, reversedHalf: revHalf, isPalindrome: ok },
        arr: [x, revHalf],
        lineNumbers: { cpp: 11, python: 10 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'lcm-euclidean', time: 'O(log(min(a,b)))', space: 'O(1)', approach: 'LCM via GCD',
    verified: true,
    defaultNums: [48, 18], exampleIn: 'a = 48, b = 18', exampleOut: '144',
    problemStatement: 'Given two positive integers a and b, compute their Least Common Multiple (LCM), the smallest positive integer divisible by both a and b.',
    inputFormat: 'Two space-separated positive integers a and b (1 <= a, b <= 10^9).',
    outputFormat: 'Print a single integer: lcm(a, b).',
    constraints: ['1 <= a, b <= 10^9'],
    explanation: 'Compute g = gcd(a, b) using Euclid, then compute (a / g) * b — dividing before multiplying prevents intermediate 64-bit overflow.',
    cpp: `#include <iostream>\nusing namespace std;\n\nlong long computeGcd(long long a, long long b) {\n    while (b != 0) {\n        long long rem = a % b;\n        a = b;\n        b = rem;\n    }\n    return a;\n}\n\nlong long computeLcm(long long a, long long b) {\n    if (a == 0 || b == 0) return 0;\n    return (a / computeGcd(a, b)) * b;\n}\n\nint main() {\n    long long a, b;\n    if (cin >> a >> b) cout << computeLcm(a, b) << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef compute_gcd(a: int, b: int) -> int:\n    while b != 0:\n        a, b = b, a % b\n    return a\n\ndef compute_lcm(a: int, b: int) -> int:\n    if a == 0 or b == 0:\n        return 0\n    return (a // compute_gcd(a, b)) * b\n\nif __name__ == "__main__":\n    a, b = map(int, sys.stdin.read().split())\n    print(compute_lcm(a, b))`,
    java: `import java.util.*;\npublic class Main {\n    static long gcd(long a, long b) { while (b != 0) { long r = a % b; a = b; b = r; } return a; }\n    static long lcm(long a, long b) { return (a == 0 || b == 0) ? 0 : (a / gcd(a, b)) * b; }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLong()) System.out.println(lcm(sc.nextLong(), sc.nextLong()));\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Standard', inputSummary: '48 18', expectedOutput: '144' },
      { id: 'tc-2', label: 'Coprime', inputSummary: '7 13', expectedOutput: '91' },
      { id: 'tc-3', label: 'Multiple', inputSummary: '12 36', expectedOutput: '36' },
    ],
    examples: [
      { input: 'a = 48, b = 18', output: '144', explanation: 'gcd(48, 18) = 6, so LCM = (48 / 6) * 18 = 144.' },
      { input: 'a = 7, b = 13', output: '91', explanation: 'Coprime numbers have gcd = 1, so LCM = 7 * 13 = 91.' },
    ],
    starterCode: {
      cpp: `long long computeLcm(long long a, long long b) {\n    // TODO\n    return 0;\n}`,
      python: `def compute_lcm(a: int, b: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const a0 = Math.abs(nums[0] ?? 48);
      const b0 = Math.abs(nums[1] ?? 18);
      let a = a0;
      let b = b0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Start Euclidean GCD for a = ${a}, b = ${b}.`, vars: { a, b }, arr: [a, b], lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
      ];
      while (b !== 0) {
        const rem = a % b;
        a = b;
        b = rem;
        trace.push({
          msg: `Remainder step: new (a, b) = (${a}, ${b}).`,
          vars: { a, b, rem },
          arr: [a, b],
          lineNumbers: { cpp: 6, python: 5 },
          eventType: 'update',
        });
      }
      const lcmVal = a === 0 ? 0 : (a0 / a) * b0;
      trace.push({
        msg: `GCD = ${a}. Compute LCM = (${a0} / ${a}) * ${b0} = ${lcmVal}.`,
        vars: { gcd: a, lcm: lcmVal },
        arr: [a0, b0, lcmVal],
        lineNumbers: { cpp: 14, python: 10 },
        eventType: 'complete',
      });
      return { result: String(lcmVal), trace };
    },
  },
  {
    id: 'armstrong-number', time: 'O(d)', space: 'O(1)', approach: 'Digit Power Sum',
    verified: true,
    defaultNums: [153], exampleIn: 'n = 153', exampleOut: 'true',
    problemStatement: 'Given a non-negative integer n with d digits, determine whether n is an Armstrong (narcissistic) number — i.e. the sum of each digit raised to the power d equals n.',
    inputFormat: 'A single non-negative integer n (0 <= n <= 10^9).',
    outputFormat: 'Print "true" if n is an Armstrong number, otherwise "false".',
    constraints: ['0 <= n <= 10^9'],
    explanation: 'Count the number of digits d, then sum pow(digit, d) for every decimal digit and compare with n.',
    cpp: `#include <iostream>\nusing namespace std;\n\nlong long intPow(int base, int exp) {\n    long long res = 1;\n    for (int i = 0; i < exp; i++) res *= base;\n    return res;\n}\n\nbool isArmstrong(long long n) {\n    if (n < 0) return false;\n    if (n == 0) return true;\n    int digits = 0;\n    for (long long t = n; t > 0; t /= 10) digits++;\n    long long sum = 0;\n    for (long long t = n; t > 0; t /= 10) sum += intPow(t % 10, digits);\n    return sum == n;\n}\n\nint main() {\n    long long n;\n    if (cin >> n) cout << (isArmstrong(n) ? "true" : "false") << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef is_armstrong(n: int) -> bool:\n    if n < 0:\n        return False\n    s = str(n)\n    d = len(s)\n    return sum(int(ch) ** d for ch in s) == n\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print("true" if is_armstrong(n) else "false")`,
    java: `import java.util.*;\npublic class Main {\n    static boolean isArmstrong(long n) {\n        if (n < 0) return false;\n        String s = Long.toString(n);\n        int d = s.length();\n        long sum = 0;\n        for (char c : s.toCharArray()) sum += Math.pow(c - '0', d);\n        return sum == n;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLong()) System.out.println(isArmstrong(sc.nextLong()) ? "true" : "false");\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: '3-Digit Armstrong', inputSummary: '153', expectedOutput: 'true' },
      { id: 'tc-2', label: '4-Digit Armstrong', inputSummary: '9474', expectedOutput: 'true' },
      { id: 'tc-3', label: 'Non-Armstrong', inputSummary: '123', expectedOutput: 'false' },
    ],
    examples: [
      { input: 'n = 153', output: 'true', explanation: '1^3 + 5^3 + 3^3 = 1 + 125 + 27 = 153.' },
      { input: 'n = 123', output: 'false', explanation: '1^3 + 2^3 + 3^3 = 36 != 123.' },
    ],
    starterCode: {
      cpp: `bool isArmstrong(long long n) {\n    // TODO\n    return false;\n}`,
      python: `def is_armstrong(n: int) -> bool:\n    # TODO\n    return False`,
    },
    run: ([n = 153]) => {
      const orig = Math.trunc(n);
      if (orig < 0) {
        return {
          result: 'false',
          trace: [
            { msg: `Input n = ${orig} < 0.`, vars: { n: orig }, arr: [orig], lineNumbers: { cpp: 11, python: 4 }, eventType: 'init' },
            { msg: `Negative integers cannot be Armstrong numbers → false.`, vars: { isArmstrong: false }, arr: [orig], lineNumbers: { cpp: 11, python: 5 }, eventType: 'complete' },
          ],
        };
      }
      const digits = orig === 0 ? 1 : String(orig).length;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Count digits of ${orig}: d = ${digits}.`, vars: { n: orig, digits }, arr: [orig, digits], lineNumbers: { cpp: 14, python: 7 }, eventType: 'init' },
      ];
      let t = orig;
      let sum = 0;
      if (orig === 0) {
        sum = 0;
      } else {
        while (t > 0) {
          const d = t % 10;
          const term = d ** digits;
          sum += term;
          t = Math.floor(t / 10);
          trace.push({
            msg: `Digit ${d}^${digits} = ${term} → running sum = ${sum}.`,
            vars: { digit: d, power: term, sum, remaining: t },
            arr: [t, sum],
            lineNumbers: { cpp: 16, python: 8 },
            eventType: 'update',
          });
        }
      }
      const ok = sum === orig;
      trace.push({
        msg: `Compare sum (${sum}) == n (${orig}) → ${ok}.`,
        vars: { sum, n: orig, isArmstrong: ok },
        arr: [sum, orig],
        lineNumbers: { cpp: 17, python: 8 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'print-all-divisors', time: 'O(sqrt(n))', space: 'O(sqrt(n))', approach: 'Symmetric Divisor Pairs',
    verified: true,
    defaultNums: [36], exampleIn: 'n = 36', exampleOut: '1 2 3 4 6 9 12 18 36',
    problemStatement: 'Given a positive integer n, print all positive divisors of n in strictly ascending order separated by spaces.',
    inputFormat: 'A single positive integer n (1 <= n <= 10^9).',
    outputFormat: 'Space-separated positive divisors of n in ascending order.',
    constraints: ['1 <= n <= 10^9'],
    explanation: 'Iterate i from 1 to floor(sqrt(n)). Whenever n % i == 0, i is a small divisor and n / i is its paired large divisor.',
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    long long n;\n    if (!(cin >> n) || n <= 0) return 0;\n    vector<long long> small, large;\n    for (long long i = 1; i * i <= n; i++) {\n        if (n % i == 0) {\n            small.push_back(i);\n            if (i != n / i) large.push_back(n / i);\n        }\n    }\n    reverse(large.begin(), large.end());\n    small.insert(small.end(), large.begin(), large.end());\n    for (size_t i = 0; i < small.size(); i++) {\n        if (i > 0) cout << ' ';\n        cout << small[i];\n    }\n    cout << "\\n";\n    return 0;\n}`,
    python: `import sys, math\n\ndef all_divisors(n: int) -> list[int]:\n    small, large = [], []\n    for i in range(1, math.isqrt(n) + 1):\n        if n % i == 0:\n            small.append(i)\n            if i != n // i:\n                large.append(n // i)\n    return small + large[::-1]\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print(" ".join(map(str, all_divisors(n))))`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLong()) return;\n        long n = sc.nextLong();\n        List<Long> small = new ArrayList<>(), large = new ArrayList<>();\n        for (long i = 1; i * i <= n; i++) {\n            if (n % i == 0) { small.add(i); if (i != n / i) large.add(n / i); }\n        }\n        Collections.reverse(large);\n        small.addAll(large);\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < small.size(); i++) {\n            if (i > 0) sb.append(' ');\n            sb.append(small.get(i));\n        }\n        System.out.println(sb);\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Perfect Square', inputSummary: '36', expectedOutput: '1 2 3 4 6 9 12 18 36' },
      { id: 'tc-2', label: 'Prime', inputSummary: '13', expectedOutput: '1 13' },
      { id: 'tc-3', label: 'Unit', inputSummary: '1', expectedOutput: '1' },
    ],
    examples: [
      { input: 'n = 36', output: '1 2 3 4 6 9 12 18 36', explanation: 'Symmetric pairs around sqrt(36)=6 produce all 9 divisors.' },
      { input: 'n = 13', output: '1 13', explanation: 'Prime 13 only has divisors 1 and 13.' },
    ],
    starterCode: {
      cpp: `vector<long long> allDivisors(long long n) {\n    // TODO\n    return {};\n}`,
      python: `def all_divisors(n: int) -> list[int]:\n    # TODO\n    return []`,
    },
    run: ([n = 36]) => {
      const v = Math.max(1, Math.abs(n));
      const limit = Math.floor(Math.sqrt(v));
      const small: number[] = [];
      const large: number[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Scan i from 1 to floor(sqrt(${v})) = ${limit}.`, vars: { n: v, limit }, arr: [v], lineNumbers: { cpp: 9, python: 5 }, eventType: 'init' },
      ];
      for (let i = 1; i <= limit; i++) {
        if (v % i === 0) {
          small.push(i);
          const pair = v / i;
          if (i !== pair) large.push(pair);
          trace.push({
            msg: `${v} % ${i} == 0 → add ${i}${i !== pair ? ` and paired ${pair}` : ''}.`,
            vars: { i, pair, smallCount: small.length, largeCount: large.length },
            arr: [...small, ...[...large].reverse()],
            lineNumbers: { cpp: i !== pair ? 12 : 11, python: i !== pair ? 9 : 7 },
            eventType: 'update',
          });
        }
      }
      const divs = [...small, ...large.reverse()];
      trace.push({
        msg: `Merged sorted divisors: [${divs.join(', ')}].`,
        vars: { count: divs.length },
        arr: divs,
        lineNumbers: { cpp: 16, python: 10 },
        eventType: 'complete',
      });
      return { result: divs.join(' '), trace };
    },
  },
  {
    id: 'frequency-map-basics', time: 'O(n)', space: 'O(n)', approach: 'Hash Map Counting',
    verified: true,
    defaultNums: [10, 5, 10, 15, 10, 5], exampleIn: '[10, 5, 10, 15, 10, 5]', exampleOut: '10',
    problemStatement: 'Given an array of integers, count the frequency of each distinct value and return the element with the highest frequency (ties broken by smaller value).',
    inputFormat: 'Space-separated integers (or n followed by n integers — reads all integers from stdin).',
    outputFormat: 'Print the integer with the highest frequency.',
    constraints: ['1 <= n <= 10^5', '-10^9 <= arr[i] <= 10^9'],
    explanation: 'Accumulate counts in a hash map in one pass, then select the key with maximum count (smallest key on ties).',
    cpp: `#include <iostream>\n#include <unordered_map>\nusing namespace std;\n\nint main() {\n    unordered_map<long long, int> freq;\n    long long x;\n    bool hasAny = false;\n    while (cin >> x) { freq[x]++; hasAny = true; }\n    if (!hasAny) return 0;\n    long long bestVal = 0;\n    int bestCount = -1;\n    for (const auto& [val, cnt] : freq) {\n        if (cnt > bestCount || (cnt == bestCount && val < bestVal)) {\n            bestCount = cnt;\n            bestVal = val;\n        }\n    }\n    cout << bestVal << "\\n";\n    return 0;\n}`,
    python: `import sys\nfrom collections import Counter\n\nif __name__ == "__main__":\n    nums = list(map(int, sys.stdin.read().split()))\n    if nums:\n        freq = Counter(nums)\n        best = min(freq.keys(), key=lambda k: (-freq[k], k))\n        print(best)`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        Map<Long, Integer> freq = new HashMap<>();\n        while (sc.hasNextLong()) { long v = sc.nextLong(); freq.put(v, freq.getOrDefault(v, 0) + 1); }\n        if (freq.isEmpty()) return;\n        long bestVal = 0; int bestCnt = -1;\n        for (var e : freq.entrySet()) {\n            if (e.getValue() > bestCnt || (e.getValue() == bestCnt && e.getKey() < bestVal)) {\n                bestCnt = e.getValue(); bestVal = e.getKey();\n            }\n        }\n        System.out.println(bestVal);\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Unique Mode', inputSummary: '10 5 10 15 10 5', expectedOutput: '10' },
      { id: 'tc-2', label: 'Tie Break Smallest', inputSummary: '4 2 4 2', expectedOutput: '2' },
      { id: 'tc-3', label: 'Single Element', inputSummary: '99', expectedOutput: '99' },
    ],
    examples: [
      { input: 'nums = [10, 5, 10, 15, 10, 5]', output: '10', explanation: '10 appears 3 times (highest frequency).' },
      { input: 'nums = [4, 2, 4, 2]', output: '2', explanation: 'Tie at 2 occurrences broken by smaller key 2.' },
    ],
    starterCode: {
      cpp: `long long mostFrequent(const vector<long long>& nums) {\n    // TODO\n    return 0;\n}`,
      python: `def most_frequent(nums: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const freq = new Map<number, number>();
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize empty frequency map for ${nums.length} elements.`, vars: { n: nums.length }, arr: nums, lineNumbers: { cpp: 6, python: 7 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        const nextCnt = (freq.get(x) ?? 0) + 1;
        freq.set(x, nextCnt);
        trace.push({
          msg: `Read nums[${idx}] = ${x} → freq[${x}] = ${nextCnt}.`,
          vars: { index: idx, val: x, count: nextCnt, distinct: freq.size },
          idx,
          arr: nums,
          lineNumbers: { cpp: 9, python: 7 },
          eventType: 'update',
        });
      });
      let best = nums[0] ?? 0;
      let bestCnt = -1;
      for (const [k, c] of freq) {
        if (c > bestCnt || (c === bestCnt && k < best)) { best = k; bestCnt = c; }
      }
      trace.push({
        msg: `Highest frequency element = ${best} (${bestCnt} occurrence(s)).`,
        vars: { mode: best, maxCount: bestCnt },
        arr: nums,
        lineNumbers: { cpp: 19, python: 9 },
        eventType: 'complete',
      });
      return { result: String(best), trace };
    },
  },
  {
    id: 'sum-first-n-numbers', time: 'O(1)', space: 'O(1)', approach: 'Gauss Formula',
    verified: true,
    defaultNums: [10], exampleIn: 'n = 10', exampleOut: '55',
    problemStatement: 'Given a non-negative integer n, compute the sum of the first n natural numbers: 1 + 2 + ... + n in O(1) time.',
    inputFormat: 'A single non-negative integer n (0 <= n <= 10^9).',
    outputFormat: 'Print a single integer: n * (n + 1) / 2.',
    constraints: ['0 <= n <= 10^9'],
    explanation: 'Use Gauss’s closed-form formula n * (n + 1) / 2 with 64-bit integers to avoid overflow.',
    cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    long long n;\n    if (cin >> n) {\n        long long v = n < 0 ? 0 : n;\n        cout << (v * (v + 1)) / 2 << "\\n";\n    }\n    return 0;\n}`,
    python: `import sys\n\nif __name__ == "__main__":\n    n = max(0, int(sys.stdin.read().strip()))\n    print(n * (n + 1) // 2)`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLong()) { long n = Math.max(0L, sc.nextLong()); System.out.println(n * (n + 1) / 2); }\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'n = 10', inputSummary: '10', expectedOutput: '55' },
      { id: 'tc-2', label: 'n = 0', inputSummary: '0', expectedOutput: '0' },
      { id: 'tc-3', label: 'Large n', inputSummary: '100000', expectedOutput: '5000050000' },
    ],
    examples: [
      { input: 'n = 10', output: '55', explanation: '10 * 11 / 2 = 55.' },
      { input: 'n = 0', output: '0', explanation: 'Sum of 0 natural numbers is 0.' },
    ],
    starterCode: {
      cpp: `long long sumFirstN(long long n) {\n    // TODO\n    return 0;\n}`,
      python: `def sum_first_n(n: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 10]) => {
      const v = Math.max(0, Math.trunc(n));
      const prod = v * (v + 1);
      const sum = prod / 2;
      return {
        result: String(sum),
        trace: [
          { msg: `Clamp input n = ${v} (>= 0).`, vars: { n: v }, arr: [v], lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
          { msg: `Compute n * (n + 1) = ${v} * ${v + 1} = ${prod}.`, vars: { n: v, 'n+1': v + 1, product: prod }, arr: [v, v + 1, prod], lineNumbers: { cpp: 8, python: 5 }, eventType: 'update' },
          { msg: `Divide by 2 → sum = ${sum}.`, vars: { sum }, arr: [sum], lineNumbers: { cpp: 8, python: 5 }, eventType: 'complete' },
        ],
      };
    },
  },
  {
    id: 'check-prime-sqrt', time: 'O(sqrt(n))', space: 'O(1)', approach: '6k +/- 1 Trial Division',
    verified: true,
    defaultNums: [29], exampleIn: 'n = 29', exampleOut: 'true',
    problemStatement: 'Given an integer n, determine whether n is a prime number. Print "true" if n is prime, otherwise "false".',
    inputFormat: 'A single integer n (0 <= n <= 10^12).',
    outputFormat: 'Print "true" if n is prime, otherwise "false".',
    constraints: ['0 <= n <= 10^12'],
    explanation: 'Numbers <= 1 are not prime. Check 2 and 3, then test divisors of the form 6k - 1 and 6k + 1 up to sqrt(n).',
    cpp: `#include <iostream>\nusing namespace std;\n\nbool isPrime(long long n) {\n    if (n < 2) return false;\n    if (n == 2 || n == 3) return true;\n    if (n % 2 == 0 || n % 3 == 0) return false;\n    for (long long i = 5; i * i <= n; i += 6) {\n        if (n % i == 0 || n % (i + 2) == 0) return false;\n    }\n    return true;\n}\n\nint main() {\n    long long n;\n    if (cin >> n) cout << (isPrime(n) ? "true" : "false") << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef is_prime(n: int) -> bool:\n    if n < 2:\n        return False\n    if n in (2, 3):\n        return True\n    if n % 2 == 0 or n % 3 == 0:\n        return False\n    i = 5\n    while i * i <= n:\n        if n % i == 0 or n % (i + 2) == 0:\n            return False\n        i += 6\n    return True\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print("true" if is_prime(n) else "false")`,
    java: `import java.util.*;\npublic class Main {\n    static boolean isPrime(long n) {\n        if (n < 2) return false;\n        if (n == 2 || n == 3) return true;\n        if (n % 2 == 0 || n % 3 == 0) return false;\n        for (long i = 5; i * i <= n; i += 6) if (n % i == 0 || n % (i + 2) == 0) return false;\n        return true;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLong()) System.out.println(isPrime(sc.nextLong()) ? "true" : "false");\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Prime', inputSummary: '29', expectedOutput: 'true' },
      { id: 'tc-2', label: 'Composite', inputSummary: '121', expectedOutput: 'false' },
      { id: 'tc-3', label: 'Edge n = 1', inputSummary: '1', expectedOutput: 'false' },
    ],
    examples: [
      { input: 'n = 29', output: 'true', explanation: 'No divisor in [2..5] divides 29, so 29 is prime.' },
      { input: 'n = 121', output: 'false', explanation: '11 = 6*2 - 1 divides 121, so 121 is composite.' },
    ],
    starterCode: {
      cpp: `bool isPrime(long long n) {\n    // TODO\n    return false;\n}`,
      python: `def is_prime(n: int) -> bool:\n    # TODO\n    return False`,
    },
    run: ([n = 29]) => {
      const v = Math.trunc(n);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Check primality of n = ${v} via 6k ± 1 trial division.`, vars: { n: v }, arr: [v], lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
      ];
      if (v < 2) {
        trace.push({ msg: `${v} < 2 → not prime (false).`, vars: { isPrime: false }, arr: [v], lineNumbers: { cpp: 5, python: 5 }, eventType: 'complete' });
        return { result: 'false', trace };
      }
      if (v === 2 || v === 3) {
        trace.push({ msg: `${v} is a base prime → true.`, vars: { isPrime: true }, arr: [v], lineNumbers: { cpp: 6, python: 7 }, eventType: 'complete' });
        return { result: 'true', trace };
      }
      if (v % 2 === 0 || v % 3 === 0) {
        trace.push({ msg: `${v} is divisible by ${v % 2 === 0 ? 2 : 3} → false.`, vars: { divisor: v % 2 === 0 ? 2 : 3, isPrime: false }, arr: [v], lineNumbers: { cpp: 7, python: 9 }, eventType: 'complete' });
        return { result: 'false', trace };
      }
      for (let i = 5; i * i <= v; i += 6) {
        const hit = v % i === 0 || v % (i + 2) === 0;
        trace.push({
          msg: `Test divisors ${i} and ${i + 2}: ${hit ? `divisible → composite!` : `neither divides ${v}`}.`,
          vars: { i, 'i+2': i + 2, hit },
          arr: [v, i, i + 2],
          lineNumbers: { cpp: hit ? 9 : 8, python: hit ? 11 : 10 },
          eventType: 'compare',
        });
        if (hit) {
          return { result: 'false', trace };
        }
      }
      trace.push({ msg: `No divisors <= sqrt(${v}) found → ${v} is prime (true).`, vars: { isPrime: true }, arr: [v], lineNumbers: { cpp: 11, python: 14 }, eventType: 'complete' });
      return { result: 'true', trace };
    },
  },
  {
    id: 'prime-factorization-spf', time: 'O(sqrt(n))', space: 'O(log n)', approach: 'Trial Division / Smallest Prime Factor',
    verified: true,
    defaultNums: [84], exampleIn: 'n = 84', exampleOut: '2 2 3 7',
    problemStatement: 'Given an integer n >= 2, print its prime factorization in non-decreasing order separated by spaces.',
    inputFormat: 'A single integer n (2 <= n <= 10^12).',
    outputFormat: 'Space-separated prime factors of n in non-decreasing order.',
    constraints: ['2 <= n <= 10^12'],
    explanation: 'Repeatedly divide n by the smallest integer p >= 2 (up to sqrt(n)) that divides n; if n > 1 remains at the end, n itself is prime.',
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    long long n;\n    if (!(cin >> n) || n < 2) return 0;\n    vector<long long> factors;\n    for (long long p = 2; p * p <= n; p++) {\n        while (n % p == 0) {\n            factors.push_back(p);\n            n /= p;\n        }\n    }\n    if (n > 1) factors.push_back(n);\n    for (size_t i = 0; i < factors.size(); i++) {\n        if (i > 0) cout << ' ';\n        cout << factors[i];\n    }\n    cout << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef prime_factors(n: int) -> list[int]:\n    factors = []\n    p = 2\n    while p * p <= n:\n        while n % p == 0:\n            factors.append(p)\n            n //= p\n        p += 1\n    if n > 1:\n        factors.append(n)\n    return factors\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print(" ".join(map(str, prime_factors(n))))`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLong()) return;\n        long n = sc.nextLong();\n        StringBuilder sb = new StringBuilder();\n        for (long p = 2; p * p <= n; p++) {\n            while (n % p == 0) { if (sb.length() > 0) sb.append(' '); sb.append(p); n /= p; }\n        }\n        if (n > 1) { if (sb.length() > 0) sb.append(' '); sb.append(n); }\n        System.out.println(sb);\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Composite', inputSummary: '84', expectedOutput: '2 2 3 7' },
      { id: 'tc-2', label: 'Prime', inputSummary: '29', expectedOutput: '29' },
      { id: 'tc-3', label: 'Power of 2', inputSummary: '64', expectedOutput: '2 2 2 2 2 2' },
    ],
    examples: [
      { input: 'n = 84', output: '2 2 3 7', explanation: '84 = 2 * 2 * 3 * 7.' },
      { input: 'n = 29', output: '29', explanation: '29 is prime, so its only prime factor is 29.' },
    ],
    starterCode: {
      cpp: `vector<long long> primeFactors(long long n) {\n    // TODO\n    return {};\n}`,
      python: `def prime_factors(n: int) -> list[int]:\n    # TODO\n    return []`,
    },
    run: ([n = 84]) => {
      let x = Math.max(2, Math.abs(Math.trunc(n)));
      const factors: number[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Factorize n = ${x} by dividing out smallest prime factors.`, vars: { n: x }, arr: [x], lineNumbers: { cpp: 9, python: 5 }, eventType: 'init' },
      ];
      for (let p = 2; p * p <= x; p++) {
        while (x % p === 0) {
          factors.push(p);
          x /= p;
          trace.push({
            msg: `Divide by prime factor ${p}: remaining n = ${x}, factors = [${factors.join(', ')}].`,
            vars: { p, remaining: x, factorCount: factors.length },
            arr: factors,
            lineNumbers: { cpp: 11, python: 8 },
            eventType: 'update',
          });
        }
      }
      if (x > 1) {
        factors.push(x);
        trace.push({
          msg: `Remaining n = ${x} > 1 is prime: append ${x}.`,
          vars: { remainingPrime: x, factorCount: factors.length },
          arr: factors,
          lineNumbers: { cpp: 15, python: 12 },
          eventType: 'complete',
        });
      } else {
        trace.push({
          msg: `Factorization complete: [${factors.join(' * ')}].`,
          vars: { factorCount: factors.length },
          arr: factors,
          lineNumbers: { cpp: 15, python: 12 },
          eventType: 'complete',
        });
      }
      return { result: factors.join(' '), trace };
    },
  },
  {
    id: 'modular-inverse-fermat', time: 'O(log M)', space: 'O(1)', approach: 'Fermat Little Theorem',
    verified: true,
    defaultNums: [3, 11], exampleIn: 'a = 3, mod = 11', exampleOut: '4',
    problemStatement: 'Given an integer a and a prime modulus M (where a is not divisible by M), compute the modular multiplicative inverse x in [1, M - 1] such that (a * x) mod M = 1.',
    inputFormat: 'Two space-separated integers a and M (1 <= a < M, M prime).',
    outputFormat: 'Print a single integer: a^(M - 2) mod M.',
    constraints: ['2 <= M <= 10^9 + 7', 'M is prime', 'gcd(a, M) = 1'],
    explanation: 'By Fermat’s Little Theorem, a^(M - 1) ≡ 1 (mod M), so a^(-1) ≡ a^(M - 2) (mod M), computed in O(log M) via binary exponentiation.',
    cpp: `#include <iostream>\nusing namespace std;\n\nlong long modPow(long long base, long long exp, long long mod) {\n    long long res = 1 % mod;\n    base = ((base % mod) + mod) % mod;\n    while (exp > 0) {\n        if (exp & 1) res = (res * base) % mod;\n        base = (base * base) % mod;\n        exp >>= 1;\n    }\n    return res;\n}\n\nint main() {\n    long long a, m;\n    if (cin >> a >> m) cout << modPow(a, m - 2, m) << "\\n";\n    return 0;\n}`,
    python: `import sys\n\nif __name__ == "__main__":\n    a, m = map(int, sys.stdin.read().split())\n    print(pow(a, m - 2, m))`,
    java: `import java.util.*;\npublic class Main {\n    static long modPow(long base, long exp, long mod) {\n        long res = 1 % mod; base = ((base % mod) + mod) % mod;\n        while (exp > 0) { if ((exp & 1) == 1) res = (res * base) % mod; base = (base * base) % mod; exp >>= 1; }\n        return res;\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLong()) {\n            long a = sc.nextLong();\n            long m = sc.nextLong();\n            System.out.println(modPow(a, m - 2, m));\n        }\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Small Prime', inputSummary: '3 11', expectedOutput: '4' },
      { id: 'tc-2', label: 'Mod 1e9+7', inputSummary: '2 1000000007', expectedOutput: '500000004' },
      { id: 'tc-3', label: 'Inverse of 1', inputSummary: '1 13', expectedOutput: '1' },
    ],
    examples: [
      { input: 'a = 3, mod = 11', output: '4', explanation: '(3 * 4) mod 11 = 12 mod 11 = 1.' },
      { input: 'a = 1, mod = 13', output: '1', explanation: '1 is its own modular inverse under any modulus > 1.' },
    ],
    starterCode: {
      cpp: `long long modInverse(long long a, long long m) {\n    // TODO\n    return 1;\n}`,
      python: `def mod_inverse(a: int, m: int) -> int:\n    # TODO\n    return 1`,
    },
    run: ([a = 3, m = 11]) => {
      const mod = Math.max(2, Math.trunc(m));
      let base = ((Math.trunc(a) % mod) + mod) % mod;
      let exp = mod - 2;
      let res = 1 % mod;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Compute ${a}^(${mod}-2) mod ${mod} = ${base}^${exp} mod ${mod}.`, vars: { base, exp, mod, res }, arr: [base, exp, res], lineNumbers: { cpp: 6, python: 4 }, eventType: 'init' },
      ];
      while (exp > 0) {
        if (exp % 2 === 1) {
          res = (res * base) % mod;
        }
        const prevBase = base;
        base = (base * base) % mod;
        exp = Math.floor(exp / 2);
        trace.push({
          msg: `Binary exp step: res = ${res}, next base = ${prevBase}^2 mod ${mod} = ${base}, exp = ${exp}.`,
          vars: { res, base, exp },
          arr: [base, exp, res],
          lineNumbers: { cpp: 10, python: 5 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Modular inverse = ${res} (check: (${a} * ${res}) mod ${mod} = ${((a * res) % mod + mod) % mod}).`,
        vars: { inverse: res },
        arr: [res],
        lineNumbers: { cpp: 12, python: 5 },
        eventType: 'complete',
      });
      return { result: String(res), trace };
    },
  },
  {
    id: 'count-primes-range', time: 'O(R log log R)', space: 'O(R)', approach: 'Sieve Prefix Sums',
    verified: true,
    defaultNums: [10, 30], exampleIn: 'L = 10, R = 30', exampleOut: '6',
    problemStatement: 'Given two integers L and R (0 <= L <= R <= 10^6), count how many prime numbers lie in the closed interval [L, R].',
    inputFormat: 'Two space-separated integers L and R.',
    outputFormat: 'Print a single integer: the count of primes p with L <= p <= R.',
    constraints: ['0 <= L <= R <= 10^6'],
    explanation: 'Run the Sieve of Eratosthenes up to R, then count marked primes in [max(2, L), R].',
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int L, R;\n    if (!(cin >> L >> R)) return 0;\n    if (L > R) swap(L, R);\n    if (R < 2) { cout << 0 << "\\n"; return 0; }\n    vector<bool> isPrime(R + 1, true);\n    isPrime[0] = isPrime[1] = false;\n    for (int p = 2; 1LL * p * p <= R; p++) {\n        if (isPrime[p]) {\n            for (int m = p * p; m <= R; m += p) isPrime[m] = false;\n        }\n    }\n    int cnt = 0;\n    for (int x = max(2, L); x <= R; x++) if (isPrime[x]) cnt++;\n    cout << cnt << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef count_primes(l: int, r: int) -> int:\n    if l > r:\n        l, r = r, l\n    if r < 2:\n        return 0\n    sieve = [True] * (r + 1)\n    sieve[0] = sieve[1] = False\n    p = 2\n    while p * p <= r:\n        if sieve[p]:\n            sieve[p * p : r + 1 : p] = [False] * len(range(p * p, r + 1, p))\n        p += 1\n    return sum(1 for x in range(max(2, l), r + 1) if sieve[x])\n\nif __name__ == "__main__":\n    l, r = map(int, sys.stdin.read().split())\n    print(count_primes(l, r))`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextInt()) return;\n        int L = sc.nextInt(), R = sc.nextInt();\n        if (L > R) { int t = L; L = R; R = t; }\n        if (R < 2) { System.out.println(0); return; }\n        boolean[] isPrime = new boolean[R + 1];\n        Arrays.fill(isPrime, true);\n        isPrime[0] = isPrime[1] = false;\n        for (int p = 2; (long) p * p <= R; p++) if (isPrime[p]) for (int m = p * p; m <= R; m += p) isPrime[m] = false;\n        int cnt = 0;\n        for (int x = Math.max(2, L); x <= R; x++) if (isPrime[x]) cnt++;\n        System.out.println(cnt);\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Range [10, 30]', inputSummary: '10 30', expectedOutput: '6' },
      { id: 'tc-2', label: 'Range [1, 10]', inputSummary: '1 10', expectedOutput: '4' },
      { id: 'tc-3', label: 'No Primes', inputSummary: '24 28', expectedOutput: '0' },
    ],
    examples: [
      { input: 'L = 10, R = 30', output: '6', explanation: 'Primes in [10, 30] are 11, 13, 17, 19, 23, 29.' },
      { input: 'L = 24, R = 28', output: '0', explanation: 'No primes exist between 24 and 28.' },
    ],
    starterCode: {
      cpp: `int countPrimesRange(int L, int R) {\n    // TODO\n    return 0;\n}`,
      python: `def count_primes(l: int, r: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([l = 10, r = 30]) => {
      const lo = Math.min(Math.trunc(l), Math.trunc(r));
      const hi = Math.min(200, Math.max(Math.trunc(l), Math.trunc(r)));
      if (hi < 2) {
        return {
          result: '0',
          trace: [
            { msg: `Upper bound ${hi} < 2.`, vars: { lo, hi }, arr: [0], lineNumbers: { cpp: 10, python: 7 }, eventType: 'init' },
            { msg: `No primes <= ${hi} → 0.`, vars: { count: 0 }, arr: [0], lineNumbers: { cpp: 10, python: 7 }, eventType: 'complete' },
          ],
        };
      }
      const sieve = new Array<boolean>(hi + 1).fill(true);
      sieve[0] = sieve[1] = false;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize sieve[0..${hi}] to count primes in [${lo}, ${hi}].`, vars: { lo, hi }, arr: [lo, hi], lineNumbers: { cpp: 11, python: 8 }, eventType: 'init' },
      ];
      for (let p = 2; p * p <= hi; p++) {
        if (sieve[p]) {
          for (let m = p * p; m <= hi; m += p) sieve[m] = false;
          trace.push({
            msg: `Prime ${p}: crossed out multiples from ${p * p} to ${hi}.`,
            vars: { p, startMultiple: p * p, hi },
            arr: [p, p * p],
            lineNumbers: { cpp: 15, python: 13 },
            eventType: 'update',
          });
        }
      }
      const primes: number[] = [];
      for (let x = Math.max(2, lo); x <= hi; x++) if (sieve[x]) primes.push(x);
      trace.push({
        msg: `Counted ${primes.length} prime(s) in [${lo}, ${hi}]: [${primes.join(', ')}].`,
        vars: { count: primes.length },
        arr: primes.length ? primes : [0],
        lineNumbers: { cpp: 19, python: 15 },
        eventType: 'complete',
      });
      return { result: String(primes.length), trace };
    },
  },
  {
    id: 'trailing-zeros-factorial', time: 'O(log5 n)', space: 'O(1)', approach: 'Legendre Formula',
    verified: true,
    defaultNums: [25], exampleIn: 'n = 25', exampleOut: '6',
    problemStatement: 'Given a non-negative integer n, count the number of trailing zeros in the decimal representation of n! (n factorial).',
    inputFormat: 'A single non-negative integer n (0 <= n <= 10^9).',
    outputFormat: 'Print a single integer: the number of trailing zeros in n!.',
    constraints: ['0 <= n <= 10^9'],
    explanation: 'Each trailing zero comes from a factor of 10 = 2 * 5. Since factors of 2 are plentiful, count factors of 5 via floor(n/5) + floor(n/25) + ...',
    cpp: `#include <iostream>\nusing namespace std;\n\nlong long trailingZeros(long long n) {\n    long long zeros = 0;\n    while (n >= 5) {\n        n /= 5;\n        zeros += n;\n    }\n    return zeros;\n}\n\nint main() {\n    long long n;\n    if (cin >> n) cout << trailingZeros(n) << "\\n";\n    return 0;\n}`,
    python: `import sys\n\ndef trailing_zeros(n: int) -> int:\n    zeros = 0\n    while n >= 5:\n        n //= 5\n        zeros += n\n    return zeros\n\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    print(trailing_zeros(n))`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLong()) return;\n        long n = sc.nextLong(), zeros = 0;\n        while (n >= 5) { n /= 5; zeros += n; }\n        System.out.println(zeros);\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'n = 25', inputSummary: '25', expectedOutput: '6' },
      { id: 'tc-2', label: 'n = 4', inputSummary: '4', expectedOutput: '0' },
      { id: 'tc-3', label: 'n = 100', inputSummary: '100', expectedOutput: '24' },
    ],
    examples: [
      { input: 'n = 25', output: '6', explanation: 'floor(25/5) + floor(5/5) = 5 + 1 = 6 trailing zeros in 25!.' },
      { input: 'n = 4', output: '0', explanation: '4! = 24 has 0 trailing zeros.' },
    ],
    starterCode: {
      cpp: `long long trailingZeros(long long n) {\n    // TODO\n    return 0;\n}`,
      python: `def trailing_zeros(n: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 25]) => {
      let x = Math.max(0, Math.trunc(n));
      let zeros = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize zeros = 0 for n = ${x}.`, vars: { n: x, zeros: 0 }, arr: [x, 0], lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
      ];
      while (x >= 5) {
        x = Math.floor(x / 5);
        zeros += x;
        trace.push({
          msg: `Divide by 5 → ${x} multiples of 5 contribute; total zeros = ${zeros}.`,
          vars: { remaining: x, added: x, zeros },
          arr: [x, zeros],
          lineNumbers: { cpp: 8, python: 7 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `n < 5: total trailing zeros in ${n}! = ${zeros}.`,
        vars: { zeros },
        arr: [zeros],
        lineNumbers: { cpp: 10, python: 8 },
        eventType: 'complete',
      });
      return { result: String(zeros), trace };
    },
  },
  {
    id: 'ncr-mod-p', time: 'O(min(r, n-r))', space: 'O(1)', approach: 'Multiplicative Binomial',
    verified: true,
    defaultNums: [6, 2], exampleIn: 'n = 6, r = 2', exampleOut: '15',
    problemStatement: 'Given two non-negative integers n and r (0 <= r <= n), compute the binomial coefficient C(n, r) = n! / (r! * (n - r)!).',
    inputFormat: 'Two space-separated integers n and r (0 <= r <= n <= 60).',
    outputFormat: 'Print C(n, r).',
    constraints: ['0 <= r <= n <= 60'],
    explanation: 'Use r = min(r, n - r) and compute iteratively as res = res * (n - i) / (i + 1) to stay exact in 64-bit integers without overflow.',
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\n\nunsigned long long nCr(long long n, long long r) {\n    if (r < 0 || r > n) return 0;\n    r = min(r, n - r);\n    unsigned long long res = 1;\n    for (long long i = 0; i < r; i++) {\n        res = res * (n - i) / (i + 1);\n    }\n    return res;\n}\n\nint main() {\n    long long n, r;\n    if (cin >> n >> r) cout << nCr(n, r) << "\\n";\n    return 0;\n}`,
    python: `import sys, math\n\nif __name__ == "__main__":\n    n, r = map(int, sys.stdin.read().split())\n    print(math.comb(n, r) if 0 <= r <= n else 0)`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLong()) return;\n        long n = sc.nextLong(), r = sc.nextLong();\n        if (r < 0 || r > n) { System.out.println(0); return; }\n        r = Math.min(r, n - r);\n        long res = 1;\n        for (long i = 0; i < r; i++) res = res * (n - i) / (i + 1);\n        System.out.println(res);\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'C(6, 2)', inputSummary: '6 2', expectedOutput: '15' },
      { id: 'tc-2', label: 'C(10, 0)', inputSummary: '10 0', expectedOutput: '1' },
      { id: 'tc-3', label: 'C(20, 10)', inputSummary: '20 10', expectedOutput: '184756' },
    ],
    examples: [
      { input: 'n = 6, r = 2', output: '15', explanation: 'C(6, 2) = (6 * 5) / (1 * 2) = 15.' },
      { input: 'n = 10, r = 0', output: '1', explanation: 'C(n, 0) is always 1.' },
    ],
    starterCode: {
      cpp: `unsigned long long nCr(long long n, long long r) {\n    // TODO\n    return 0;\n}`,
      python: `def ncr(n: int, r: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 6, r = 2]) => {
      const nn = Math.max(0, Math.trunc(n));
      const rrRaw = Math.trunc(r);
      if (rrRaw < 0 || rrRaw > nn) {
        return {
          result: '0',
          trace: [
            { msg: `Check bounds: r=${rrRaw}, n=${nn}.`, vars: { n: nn, r: rrRaw }, arr: [nn, rrRaw], lineNumbers: { cpp: 6, python: 5 }, eventType: 'init' },
            { msg: `r out of [0, n] → C(${nn}, ${rrRaw}) = 0.`, vars: { nCr: 0 }, arr: [0], lineNumbers: { cpp: 6, python: 5 }, eventType: 'complete' },
          ],
        };
      }
      const k = Math.min(rrRaw, nn - rrRaw);
      let res = 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Use symmetry k = min(${rrRaw}, ${nn - rrRaw}) = ${k}, res = 1.`, vars: { n: nn, r: rrRaw, k, res: 1 }, arr: [nn, k, 1], lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      for (let i = 0; i < k; i++) {
        res = (res * (nn - i)) / (i + 1);
        trace.push({
          msg: `Step i=${i}: res = res * ${nn - i} / ${i + 1} = ${Math.round(res)}.`,
          vars: { i, factorNum: nn - i, factorDen: i + 1, res: Math.round(res) },
          arr: [nn - i, i + 1, Math.round(res)],
          lineNumbers: { cpp: 10, python: 5 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `C(${nn}, ${rrRaw}) = ${Math.round(res)}.`,
        vars: { nCr: Math.round(res) },
        arr: [Math.round(res)],
        lineNumbers: { cpp: 12, python: 5 },
        eventType: 'complete',
      });
      return { result: String(Math.round(res)), trace };
    },
  },
  {
    id: 'segmented-sieve', time: 'O((R-L) log log R)', space: 'O(sqrt(R))', approach: 'Segmented Sieve',
    verified: true,
    defaultNums: [20, 40], exampleIn: 'L = 20, R = 40', exampleOut: '23 29 31 37',
    problemStatement: 'Given two integers L and R (2 <= L <= R, R - L <= 10^5), find and print all prime numbers in the closed range [L, R] in ascending order.',
    inputFormat: 'Two space-separated integers L and R.',
    outputFormat: 'Space-separated primes in [L, R], or "NONE" if there are none.',
    constraints: ['2 <= L <= R <= 10^12', 'R - L <= 10^5'],
    explanation: 'Generate base primes up to sqrt(R) via standard sieve, then mark composites in [L, R] using a boolean array of size R - L + 1.',
    cpp: `#include <iostream>\n#include <vector>\n#include <cmath>\nusing namespace std;\n\nint main() {\n    long long L, R;\n    if (!(cin >> L >> R)) return 0;\n    if (L > R) swap(L, R);\n    L = max(2LL, L);\n    long long limit = sqrt((double)R) + 1;\n    vector<bool> basePrime(limit + 1, true);\n    vector<long long> primes;\n    for (long long p = 2; p <= limit; p++) {\n        if (basePrime[p]) {\n            primes.push_back(p);\n            for (long long m = p * p; m <= limit; m += p) basePrime[m] = false;\n        }\n    }\n    vector<bool> seg(R - L + 1, true);\n    for (long long p : primes) {\n        long long start = max(p * p, ((L + p - 1) / p) * p);\n        for (long long m = start; m <= R; m += p) seg[m - L] = false;\n    }\n    bool any = false;\n    for (long long x = L; x <= R; x++) {\n        if (seg[x - L]) { if (any) cout << ' '; cout << x; any = true; }\n    }\n    if (!any) cout << "NONE";\n    cout << "\\n";\n    return 0;\n}`,
    python: `import sys, math\n\ndef segmented_sieve(l: int, r: int) -> list[int]:\n    if l > r:\n        l, r = r, l\n    l = max(2, l)\n    limit = math.isqrt(r) + 1\n    base = [True] * (limit + 1)\n    primes = []\n    for p in range(2, limit + 1):\n        if base[p]:\n            primes.append(p)\n            for m in range(p * p, limit + 1, p):\n                base[m] = False\n    seg = [True] * (r - l + 1)\n    for p in primes:\n        start = max(p * p, ((l + p - 1) // p) * p)\n        for m in range(start, r + 1, p):\n            seg[m - l] = False\n    return [l + i for i, ok in enumerate(seg) if ok]\n\nif __name__ == "__main__":\n    l, r = map(int, sys.stdin.read().split())\n    res = segmented_sieve(l, r)\n    print(" ".join(map(str, res)) if res else "NONE")`,
    java: `import java.util.*;\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if (!sc.hasNextLong()) return;\n        long L = sc.nextLong(), R = sc.nextLong();\n        if (L > R) { long t = L; L = R; R = t; }\n        L = Math.max(2L, L);\n        int limit = (int) Math.sqrt(R) + 1;\n        boolean[] base = new boolean[limit + 1]; Arrays.fill(base, true);\n        List<Integer> primes = new ArrayList<>();\n        for (int p = 2; p <= limit; p++) if (base[p]) { primes.add(p); for (long m = (long) p * p; m <= limit; m += p) base[(int) m] = false; }\n        boolean[] seg = new boolean[(int) (R - L + 1)]; Arrays.fill(seg, true);\n        for (int p : primes) {\n            long start = Math.max((long) p * p, ((L + p - 1) / p) * p);\n            for (long m = start; m <= R; m += p) seg[(int) (m - L)] = false;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (long x = L; x <= R; x++) if (seg[(int) (x - L)]) { if (sb.length() > 0) sb.append(' '); sb.append(x); }\n        System.out.println(sb.length() > 0 ? sb : "NONE");\n    }\n}`,
    sampleTestCases: [
      { id: 'tc-1', label: 'Range [20, 40]', inputSummary: '20 40', expectedOutput: '23 29 31 37' },
      { id: 'tc-2', label: 'Range [2, 10]', inputSummary: '2 10', expectedOutput: '2 3 5 7' },
      { id: 'tc-3', label: 'No Primes', inputSummary: '24 28', expectedOutput: 'NONE' },
    ],
    examples: [
      { input: 'L = 20, R = 40', output: '23 29 31 37', explanation: 'Segmented sieve marks multiples of base primes <= sqrt(40)=6.' },
      { input: 'L = 24, R = 28', output: 'NONE', explanation: 'All numbers in [24, 28] are composite.' },
    ],
    starterCode: {
      cpp: `vector<long long> segmentedSieve(long long L, long long R) {\n    // TODO\n    return {};\n}`,
      python: `def segmented_sieve(l: int, r: int) -> list[int]:\n    # TODO\n    return []`,
    },
    run: ([l = 20, r = 40]) => {
      const lo = Math.max(2, Math.min(Math.trunc(l), Math.trunc(r)));
      const hi = Math.min(lo + 200, Math.max(lo, Math.trunc(r)));
      const limit = Math.floor(Math.sqrt(hi)) + 1;
      const base = new Array<boolean>(limit + 1).fill(true);
      const basePrimes: number[] = [];
      for (let p = 2; p <= limit; p++) {
        if (base[p]) {
          basePrimes.push(p);
          for (let m = p * p; m <= limit; m += p) base[m] = false;
        }
      }
      const seg = new Array<boolean>(hi - lo + 1).fill(true);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Base primes <= ${limit}: [${basePrimes.join(', ')}].`, vars: { lo, hi, limit }, arr: basePrimes.length ? basePrimes : [2], lineNumbers: { cpp: 15, python: 10 }, eventType: 'init' },
      ];
      for (const p of basePrimes) {
        const start = Math.max(p * p, Math.ceil(lo / p) * p);
        let marked = 0;
        for (let m = start; m <= hi; m += p) {
          if (seg[m - lo]) marked++;
          seg[m - lo] = false;
        }
        trace.push({
          msg: `Base prime ${p}: marked ${marked} composite(s) starting at ${start} in [${lo}, ${hi}].`,
          vars: { basePrime: p, start, marked },
          arr: [p, start, marked],
          lineNumbers: { cpp: 22, python: 17 },
          eventType: 'update',
        });
      }
      const primes: number[] = [];
      for (let x = lo; x <= hi; x++) if (seg[x - lo]) primes.push(x);
      trace.push({
        msg: `Surviving primes in [${lo}, ${hi}]: ${primes.length ? primes.join(' ') : 'NONE'}.`,
        vars: { count: primes.length },
        arr: primes.length ? primes : ['NONE'],
        lineNumbers: { cpp: 26, python: 19 },
        eventType: 'complete',
      });
      return { result: primes.join(' ') || 'NONE', trace };
    },
  },
  {
    id: 'extended-euclidean', time: 'O(log(min(a,b)))', space: 'O(log n)', approach: 'Extended Euclid',
    defaultNums: [35, 15], exampleIn: 'a = 35, b = 15', exampleOut: '5',
    explanation: 'Find gcd(a, b) and Bezout coefficients x, y satisfying ax + by = gcd(a, b).',
    examples: [
      { input: 'a = 35, b = 15', output: '5', explanation: 'gcd(35, 15) = 5 with Bezout coefficients x = 1, y = -2 (35*1 + 15*(-2) = 5).' },
      { input: 'a = 17, b = 13', output: '1', explanation: '17 and 13 are coprime, so gcd = 1.' },
    ],
    starterCode: {
      cpp: `long long extGcd(long long a, long long b, long long& x, long long& y) {\n    // TODO\n    return 0;\n}`,
      python: `def ext_gcd(a: int, b: int) -> tuple[int, int, int]:\n    # TODO\n    return (0, 0, 0)`,
    },
    run: ([a = 35, b = 15]) => {
      const a0 = Math.abs(Math.trunc(a));
      const b0 = Math.abs(Math.trunc(b));
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Solve ${a0}x + ${b0}y = gcd(${a0}, ${b0}) via Extended Euclidean recursion.`, vars: { a: a0, b: b0 }, arr: [a0, b0], lineNumbers: { cpp: 8, python: 6 }, eventType: 'init' },
      ];
      const ext = (x: number, y: number): [number, number, number] => {
        if (y === 0) {
          trace.push({ msg: `Base case b = 0: gcd = ${x}, x = 1, y = 0.`, vars: { a: x, b: 0, x: 1, y: 0 }, arr: [x, 1, 0], lineNumbers: { cpp: 6, python: 4 }, eventType: 'update' });
          return [x, 1, 0];
        }
        const [g, x1, y1] = ext(y, x % y);
        const nx = y1;
        const ny = x1 - Math.floor(x / y) * y1;
        trace.push({ msg: `Unwind (${x}, ${y}): x = ${nx}, y = ${ny} (${x}*${nx} + ${y}*${ny} = ${g}).`, vars: { a: x, b: y, gcd: g, x: nx, y: ny }, arr: [g, nx, ny], lineNumbers: { cpp: 10, python: 6 }, eventType: 'update' });
        return [g, nx, ny];
      };
      const [g, x, y] = ext(a0, b0);
      trace.push({ msg: `Final result: gcd(${a0}, ${b0}) = ${g} (x = ${x}, y = ${y}).`, vars: { gcd: g, x, y }, arr: [g, x, y], lineNumbers: { cpp: 16, python: 11 }, eventType: 'complete' });
      return { result: String(g), trace };
    },
  },
  {
    id: 'euler-totient', time: 'O(sqrt(n))', space: 'O(1)', approach: 'Prime Factor Product',
    defaultNums: [12], exampleIn: 'n = 12', exampleOut: '4',
    explanation: 'phi(n) = n * prod(1 - 1/p) over distinct prime factors p of n.',
    examples: [
      { input: 'n = 12', output: '4', explanation: 'Numbers in [1..12] coprime to 12 are {1, 5, 7, 11}; phi(12) = 12*(1-1/2)*(1-1/3) = 4.' },
      { input: 'n = 13', output: '12', explanation: '13 is prime, so phi(13) = 13 - 1 = 12.' },
    ],
    starterCode: {
      cpp: `long long phi(long long n) {\n    // TODO\n    return 0;\n}`,
      python: `def phi(n: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 12]) => {
      let x = Math.max(1, Math.abs(Math.trunc(n)));
      let res = x;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize res = n = ${x}.`, vars: { n: x, res }, arr: [x, res], lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
      ];
      for (let p = 2; p * p <= x; p++) {
        if (x % p === 0) {
          while (x % p === 0) x /= p;
          res -= Math.floor(res / p);
          trace.push({ msg: `Prime factor p = ${p}: divide out powers, res -= res/${p} → res = ${res} (rem n = ${x}).`, vars: { p, remaining: x, res }, arr: [p, x, res], lineNumbers: { cpp: 9, python: 10 }, eventType: 'update' });
        }
      }
      if (x > 1) {
        res -= Math.floor(res / x);
        trace.push({ msg: `Remaining prime factor ${x} > 1: res -= res/${x} → res = ${res}.`, vars: { p: x, res }, arr: [x, res], lineNumbers: { cpp: 12, python: 13 }, eventType: 'update' });
      }
      trace.push({ msg: `phi(${n}) = ${res}.`, vars: { phi: res }, arr: [res], lineNumbers: { cpp: 13, python: 14 }, eventType: 'complete' });
      return { result: String(res), trace };
    },
  },
  {
    id: 'catalan-numbers', time: 'O(n)', space: 'O(1)', approach: 'Binomial C(2n,n)/(n+1)',
    defaultNums: [5], exampleIn: 'n = 5', exampleOut: '42',
    explanation: 'Catalan(n) = C(2n, n) / (n + 1).',
    examples: [
      { input: 'n = 5', output: '42', explanation: 'C_5 = sum(C_j * C_{4-j}) = 14 + 5 + 4 + 5 + 14 = 42.' },
      { input: 'n = 0', output: '1', explanation: 'Base case C_0 = 1.' },
    ],
    starterCode: {
      cpp: `unsigned long long catalan(int n) {\n    // TODO\n    return 0;\n}`,
      python: `def catalan(n: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 5]) => {
      const k = Math.max(0, Math.min(Math.trunc(n), 15));
      const cat = new Array<number>(k + 1).fill(0);
      cat[0] = 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Base case: cat[0] = 1 (target n = ${k}).`, vars: { n: k, 'cat[0]': 1 }, arr: [...cat], lineNumbers: { cpp: 9, python: 6 }, eventType: 'init' },
      ];
      for (let i = 1; i <= k; i++) {
        for (let j = 0; j < i; j++) cat[i] = (cat[i] ?? 0) + cat[j]! * cat[i - 1 - j]!;
        trace.push({ msg: `Computed cat[${i}] = ${cat[i]}.`, vars: { i, [`cat[${i}]`]: cat[i]! }, arr: [...cat], lineNumbers: { cpp: 11, python: 9 }, eventType: 'update' });
      }
      trace.push({ msg: `Catalan(${k}) = ${cat[k]}.`, vars: { catalan: cat[k]! }, arr: [...cat], lineNumbers: { cpp: 13, python: 10 }, eventType: 'complete' });
      return { result: String(cat[k]), trace };
    },
  },
  {
    id: 'matrix-exponentiation', time: 'O(k^3 log n)', space: 'O(k^2)', approach: 'Binary Matrix Power',
    defaultNums: [10], exampleIn: 'n = 10', exampleOut: '55',
    explanation: 'Raise 2x2 Fibonacci transition matrix [[1,1],[1,0]] to power n.',
    examples: [
      { input: 'n = 10', output: '55', explanation: 'Raising [[1,1],[1,0]] to power 9 yields F(10) = 55 in 4 squaring steps.' },
      { input: 'n = 0', output: '0', explanation: 'Base case F(0) = 0.' },
    ],
    starterCode: {
      cpp: `long long fibMatrix(long long n) {\n    // TODO\n    return 0;\n}`,
      python: `def fib_matrix(n: int) -> int:\n    # TODO\n    return 0`,
    },
    run: ([n = 10]) => {
      const k = Math.max(0, Math.trunc(n));
      if (k === 0) {
        return {
          result: '0',
          trace: [
            { msg: `Check base case n = 0.`, vars: { n: 0 }, arr: [0], lineNumbers: { cpp: 18, python: 11 }, eventType: 'init' },
            { msg: `F(0) = 0.`, vars: { fib: 0 }, arr: [0], lineNumbers: { cpp: 18, python: 12 }, eventType: 'complete' },
          ],
        };
      }
      const MOD = 1000000007;
      const mul = (A: [[number, number], [number, number]], B: [[number, number], [number, number]]): [[number, number], [number, number]] => [
        [(A[0][0] * B[0][0] + A[0][1] * B[1][0]) % MOD, (A[0][0] * B[0][1] + A[0][1] * B[1][1]) % MOD],
        [(A[1][0] * B[0][0] + A[1][1] * B[1][0]) % MOD, (A[1][0] * B[0][1] + A[1][1] * B[1][1]) % MOD],
      ];
      let res: [[number, number], [number, number]] = [[1, 0], [0, 1]];
      let base: [[number, number], [number, number]] = [[1, 1], [1, 0]];
      let e = k - 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize res = I, base = [[1,1],[1,0]], exponent e = ${e}.`, vars: { n: k, e, 'res[0][0]': 1 }, arr: [1, 0, 0, 1], lineNumbers: { cpp: 19, python: 14 }, eventType: 'init' },
      ];
      while (e > 0) {
        const odd = (e & 1) === 1;
        if (odd) res = mul(res, base);
        base = mul(base, base);
        e >>= 1;
        trace.push({ msg: `Binary exponent step (${odd ? 'odd: res *= base, ' : ''}square base): e = ${e}, res[0][0] = ${res[0][0]}.`, vars: { e, odd, 'res[0][0]': res[0][0] }, arr: [res[0][0], res[0][1], res[1][0], res[1][1]], lineNumbers: { cpp: 21, python: 16 }, eventType: 'update' });
      }
      trace.push({ msg: `F(${k}) mod 10^9+7 = ${res[0][0]}.`, vars: { fib: res[0][0] }, arr: [res[0][0]], lineNumbers: { cpp: 22, python: 21 }, eventType: 'complete' });
      return { result: String(res[0][0]), trace };
    },
  },
  {
    id: 'pigeonhole-subarray-div', time: 'O(n + k)', space: 'O(k)', approach: 'Prefix Modulo Counting',
    defaultNums: [4, 5, 0, -2, -3, 1], exampleIn: 'nums=[4,5,0,-2,-3,1], k=5', exampleOut: '7',
    explanation: 'Count matching prefix sum remainders mod k.',
    examples: [
      { input: 'nums = [4, 5, 0, -2, -3, 1], k = 5', output: '7', explanation: '7 subarrays have sum divisible by 5.' },
      { input: 'nums = [3, 3, 3], k = 3', output: '6', explanation: 'All 6 subarrays of [3, 3, 3] are divisible by 3.' },
    ],
    starterCode: {
      cpp: `long long subarraysDivByK(vector<int>& nums, int k) {\n    // TODO\n    return 0;\n}`,
      python: `def subarrays_div_by_k(nums: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const k = 5;
      const cnt = new Map<number, number>([[0, 1]]);
      let pref = 0;
      let ans = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Seed remainder map {0: 1} for k = ${k}.`, vars: { k, pref: 0, ans: 0 }, arr: nums, lineNumbers: { cpp: 9, python: 7 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        pref = ((pref + x) % k + k) % k;
        const matches = cnt.get(pref) ?? 0;
        ans += matches;
        cnt.set(pref, matches + 1);
        trace.push({ msg: `nums[${idx}] = ${x}: mod = ${pref}, prior matches = ${matches} → ans = ${ans}.`, vars: { idx, x, prefMod: pref, matches, ans }, idx, arr: nums, lineNumbers: { cpp: 13, python: 11 }, eventType: 'update' });
      });
      trace.push({ msg: `Total subarrays divisible by ${k} = ${ans}.`, vars: { count: ans }, arr: nums, lineNumbers: { cpp: 16, python: 13 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'miller-rabin-primality', time: 'O(k log^3 n)', space: 'O(1)', approach: 'Miller-Rabin Witness Test',
    defaultNums: [97], exampleIn: 'n = 97', exampleOut: 'true',
    explanation: 'Test strong pseudoprime witnesses in modular exponentiation.',
    examples: [
      { input: 'n = 97', output: 'true', explanation: '97 passes all deterministic Miller-Rabin witness checks.' },
      { input: 'n = 561', output: 'false', explanation: 'Carmichael number 561 fails strong witness a = 2.' },
    ],
    starterCode: {
      cpp: `bool isPrimeMR(long long n) {\n    // TODO\n    return false;\n}`,
      python: `def is_prime_mr(n: int) -> bool:\n    # TODO\n    return False`,
    },
    run: ([n = 97]) => {
      const v = Math.trunc(n);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Start Miller-Rabin test on n = ${v}.`, vars: { n: v }, arr: [v], lineNumbers: { cpp: 15, python: 4 }, eventType: 'init' },
      ];
      if (v < 2) {
        trace.push({ msg: `${v} < 2 → false.`, vars: { isPrime: false }, arr: [v], lineNumbers: { cpp: 15, python: 5 }, eventType: 'complete' });
        return { result: 'false', trace };
      }
      for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) {
        if (v === p) {
          trace.push({ msg: `${v} matches small prime ${p} → true.`, vars: { p, isPrime: true }, arr: [v], lineNumbers: { cpp: 17, python: 8 }, eventType: 'complete' });
          return { result: 'true', trace };
        }
        if (v % p === 0) {
          trace.push({ msg: `${v} is divisible by small prime ${p} → false.`, vars: { p, isPrime: false }, arr: [v, p], lineNumbers: { cpp: 18, python: 10 }, eventType: 'complete' });
          return { result: 'false', trace };
        }
      }
      let d = v - 1;
      let s = 0;
      while ((d & 1) === 0) { d = Math.floor(d / 2); s++; }
      trace.push({ msg: `Decompose n - 1 = ${v - 1} = ${d} * 2^${s}.`, vars: { d, s }, arr: [v - 1, d, s], lineNumbers: { cpp: 20, python: 11 }, eventType: 'compare' });
      for (const a of [2, 325, 9375]) {
        if (a % v === 0) continue;
        let x = modPow(a, d, v);
        let witnessPass = x === 1 || x === v - 1;
        if (!witnessPass) {
          for (let r = 1; r < s; r++) {
            x = (x * x) % v;
            if (x === v - 1) { witnessPass = true; break; }
          }
        }
        trace.push({ msg: `Test witness a = ${a}: ${witnessPass ? 'passes' : 'composite witness found!'}.`, vars: { witness: a, x, pass: witnessPass }, arr: [a, x], lineNumbers: { cpp: 22, python: 14 }, eventType: 'compare' });
        if (!witnessPass) return { result: 'false', trace };
      }
      trace.push({ msg: `All witnesses passed → ${v} is prime (true).`, vars: { isPrime: true }, arr: [v], lineNumbers: { cpp: 32, python: 24 }, eventType: 'complete' });
      return { result: 'true', trace };
    },
  },
  {
    id: 'chinese-remainder-theorem', time: 'O(k log M)', space: 'O(1)', approach: 'CRT Modular Reconstruction',
    defaultNums: [2, 3, 2, 3, 5, 7], exampleIn: 'rem=[2,3,2], mod=[3,5,7]', exampleOut: '23',
    explanation: 'Reconstruct smallest x congruent to rem[i] (mod mod[i]).',
    examples: [
      { input: 'rem=[2, 3, 2], mod=[3, 5, 7]', output: '23', explanation: '23 mod 3 = 2, 23 mod 5 = 3, 23 mod 7 = 2.' },
      { input: 'rem=[1, 2], mod=[3, 5]', output: '7', explanation: '7 mod 3 = 1 and 7 mod 5 = 2.' },
    ],
    starterCode: {
      cpp: `long long chineseRemainder(const vector<long long>& rem, const vector<long long>& mod) {\n    // TODO\n    return 0;\n}`,
      python: `def chinese_remainder(rem: list[int], mod: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const half = Math.max(1, Math.floor(nums.length / 2));
      const rem = nums.slice(0, half);
      const mod = nums.slice(half, 2 * half).map((m) => Math.max(1, Math.abs(m)));
      const M = mod.reduce((a, b) => a * b, 1);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Compute total modulus M = ${mod.join(' * ')} = ${M}.`, vars: { k: half, M }, arr: mod, lineNumbers: { cpp: 16, python: 7 }, eventType: 'init' },
      ];
      let ans = 0;
      for (let i = 0; i < half; i++) {
        const mi = mod[i]!;
        const Mi = M / mi;
        let inv = 0;
        for (let t = 0; t < mi; t++) if ((Mi * t) % mi === 1 % mi) { inv = t; break; }
        const ri = ((rem[i]! % mi) + mi) % mi;
        ans = (ans + ri * Mi * inv) % M;
        trace.push({ msg: `Congruence i=${i}: r=${ri}, m=${mi}, M_i=${Mi}, inv=${inv} → ans = ${ans}.`, vars: { i, ri, mi, Mi, inv, ans }, arr: [ri, mi, ans], lineNumbers: { cpp: 21, python: 12 }, eventType: 'update' });
      }
      trace.push({ msg: `Smallest non-negative CRT solution x = ${ans}.`, vars: { x: ans }, arr: [ans], lineNumbers: { cpp: 23, python: 13 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },

  // --- Sorting (3) ---
  {
    id: 'recursive-bubble-sort', time: 'O(n^2)', space: 'O(n)', approach: 'Recursive Pass Bubble Sort',
    defaultNums: [5, 1, 4, 2, 8], exampleIn: '[5, 1, 4, 2, 8]', exampleOut: '1 2 4 5 8',
    explanation: 'Bubble largest element to end and recurse on prefix of size n-1.',
    kind: 'array',
    examples: [
      { input: 'nums = [5, 1, 4, 2, 8]', output: '1 2 4 5 8', explanation: 'Each recursive pass bubbles the largest unsorted element to index n - 1.' },
      { input: 'nums = [4, 3, 2, 1]', output: '1 2 3 4', explanation: 'Reverse-sorted array completes in n - 1 recursive passes.' },
    ],
    starterCode: {
      cpp: `void recBubble(vector<int>& a, int n) {\n    // TODO\n}`,
      python: `def rec_bubble(a: list[int], n: int) -> None:\n    # TODO\n    pass`,
    },
    run: (nums) => {
      const a = [...nums];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        swaps?: Array<[number, number]>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        range?: { start: number; end: number; label?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'swap' | 'update' | 'complete';
      }> = [
        { msg: `Start Recursive Bubble Sort on [${a.join(', ')}].`, vars: { n: a.length }, arr: [...a], lineNumbers: { cpp: 6, python: 5 }, eventType: 'init' },
      ];
      for (let size = a.length; size > 1; size--) {
        let swapped = false;
        for (let i = 0; i < size - 1; i++) {
          if (a[i]! > a[i + 1]!) {
            const tmp = a[i]!;
            a[i] = a[i + 1]!;
            a[i + 1] = tmp;
            swapped = true;
            trace.push({ msg: `Pass n=${size}: swap a[${i}]=${a[i + 1]} and a[${i + 1}]=${a[i]}.`, vars: { size, i, left: a[i]!, right: a[i + 1]! }, arr: [...a], swaps: [[i, i + 1]], pointers: [{ name: 'i', index: i, color: 'cyan' }, { name: 'i+1', index: i + 1, color: 'violet' }], range: { start: 0, end: size - 1, label: `Unsorted [0..${size - 1}]` }, lineNumbers: { cpp: 9, python: 9 }, eventType: 'swap' });
          }
        }
        if (!swapped) break;
        trace.push({ msg: `Max element ${a[size - 1]} settled at index ${size - 1}; recurse on n = ${size - 1}.`, vars: { settledIdx: size - 1, nextN: size - 1 }, arr: [...a], range: { start: 0, end: size - 2, label: `Recurse n=${size - 1}` }, lineNumbers: { cpp: 12, python: 12 }, eventType: 'update' });
      }
      trace.push({ msg: `Sorted array: [${a.join(', ')}].`, vars: { sorted: a.join(' ') }, arr: [...a], lineNumbers: { cpp: 18, python: 16 }, eventType: 'complete' });
      return { result: a.join(' '), trace };
    },
  },
  {
    id: 'recursive-insertion-sort', time: 'O(n^2)', space: 'O(n)', approach: 'Recursive Prefix Insertion',
    defaultNums: [12, 11, 13, 5, 6], exampleIn: '[12, 11, 13, 5, 6]', exampleOut: '5 6 11 12 13',
    explanation: 'Recursively sort first n-1 elements then insert arr[n-1].',
    kind: 'array',
    examples: [
      { input: 'nums = [12, 11, 13, 5, 6]', output: '5 6 11 12 13', explanation: 'Recursively sorts prefix of size n-1, then inserts a[n-1] into its sorted slot.' },
      { input: 'nums = [1, 2, 3]', output: '1 2 3', explanation: 'Already sorted array requires zero shifts.' },
    ],
    starterCode: {
      cpp: `void recInsertion(vector<int>& a, int n) {\n    // TODO\n}`,
      python: `def rec_insertion(a: list[int], n: int) -> None:\n    # TODO\n    pass`,
    },
    run: (nums) => {
      const a = [...nums];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        range?: { start: number; end: number; label?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Base case prefix [0..0] (${a[0]}) is trivially sorted.`, vars: { n: 1 }, arr: [...a], lineNumbers: { cpp: 6, python: 5 }, eventType: 'init' },
      ];
      for (let size = 2; size <= a.length; size++) {
        const key = a[size - 1]!;
        let j = size - 2;
        while (j >= 0 && a[j]! > key) {
          a[j + 1] = a[j]!;
          j--;
        }
        a[j + 1] = key;
        trace.push({ msg: `Unwind n=${size}: insert ${key} at index ${j + 1} → [${a.slice(0, size).join(', ')}].`, vars: { size, inserted: key, pos: j + 1 }, arr: [...a], pointers: [{ name: 'ins', index: j + 1, color: 'emerald' }], range: { start: 0, end: size - 1, label: `Sorted [0..${size - 1}]` }, lineNumbers: { cpp: 9, python: 9 }, eventType: 'update' });
      }
      trace.push({ msg: `Sorted array: [${a.join(', ')}].`, vars: { sorted: a.join(' ') }, arr: [...a], lineNumbers: { cpp: 17, python: 16 }, eventType: 'complete' });
      return { result: a.join(' '), trace };
    },
  },
  {
    id: 'bucket-sort', time: 'O(n + k)', space: 'O(n)', approach: 'Uniform Range Bucketing',
    defaultNums: [42, 32, 33, 52, 37, 47, 51], exampleIn: '[42,32,33,52,37,47,51]', exampleOut: '32 33 37 42 47 51 52',
    explanation: 'Distribute elements into value-range buckets, sort buckets, and concatenate.',
    kind: 'array',
    examples: [
      { input: 'nums = [42, 32, 33, 52, 37, 47, 51]', output: '32 33 37 42 47 51 52', explanation: 'Elements scatter into range buckets, sort locally, and concatenate.' },
      { input: 'nums = [5, 1, 5, 2, 1]', output: '1 1 2 5 5', explanation: 'Duplicate values land in the same bucket and sort cleanly.' },
    ],
    starterCode: {
      cpp: `vector<int> bucketSort(vector<int>& a) {\n    // TODO\n    return a;\n}`,
      python: `def bucket_sort(a: list[int]) -> list[int]:\n    # TODO\n    return a`,
    },
    run: (nums) => {
      const mn = Math.min(...nums);
      const mx = Math.max(...nums);
      const k = nums.length;
      const rng = mx - mn + 1;
      const buckets: number[][] = Array.from({ length: k }, () => []);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Range [${mn}..${mx}] across ${k} buckets.`, vars: { min: mn, max: mx, buckets: k }, arr: [...nums], lineNumbers: { cpp: 9, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((v, i) => {
        const bIdx = Math.min(k - 1, Math.floor(((v - mn) * k) / rng));
        buckets[bIdx]!.push(v);
        trace.push({ msg: `Place ${v} into bucket #${bIdx}.`, vars: { val: v, bucket: bIdx }, arr: [...nums], pointers: [{ name: 'v', index: i, color: 'cyan' }], lineNumbers: { cpp: 14, python: 10 }, eventType: 'update' });
      });
      const out: number[] = [];
      buckets.forEach((b, bIdx) => {
        if (b.length > 0) {
          b.sort((x, y) => x - y);
          out.push(...b);
          trace.push({ msg: `Sort bucket #${bIdx}: [${b.join(', ')}].`, vars: { bucket: bIdx, sortedPrefix: out.length }, arr: [...out], lineNumbers: { cpp: 18, python: 13 }, eventType: 'update' });
        }
      });
      trace.push({ msg: `Concatenated sorted output: [${out.join(', ')}].`, vars: { sorted: out.join(' ') }, arr: out, lineNumbers: { cpp: 21, python: 17 }, eventType: 'complete' });
      return { result: out.join(' '), trace };
    },
  },

  // --- Arrays (24) ---
  {
    id: 'check-sorted-rotated', time: 'O(n)', space: 'O(1)', approach: 'Circular Drop Count',
    defaultNums: [3, 4, 5, 1, 2], exampleIn: '[3, 4, 5, 1, 2]', exampleOut: 'true',
    explanation: 'Count indices where nums[i] > nums[(i + 1) % n]; must be <= 1.',
    examples: [
      { input: 'nums = [3, 4, 5, 1, 2]', output: 'true', explanation: 'Only 1 circular drop (5 > 1), so it is a rotation of [1, 2, 3, 4, 5].' },
      { input: 'nums = [2, 1, 3, 4]', output: 'false', explanation: '2 drops (2 > 1 and 4 > 2), so not sorted & rotated.' },
    ],
    starterCode: {
      cpp: `bool checkSortedRotated(const vector<int>& nums) {\n    // TODO\n    return false;\n}`,
      python: `def check_sorted_rotated(nums: list[int]) -> bool:\n    # TODO\n    return False`,
    },
    run: (nums) => {
      let drops = 0;
      const n = nums.length;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Initialize drops = 0 for array of length ${n}.`, vars: { n, drops: 0 }, arr: nums, lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
      ];
      for (let i = 0; i < n; i++) {
        const nxt = (i + 1) % n;
        const isDrop = nums[i]! > nums[nxt]!;
        if (isDrop) drops++;
        trace.push({
          msg: `Compare nums[${i}]=${nums[i]} vs nums[${nxt}]=${nums[nxt]}: ${isDrop ? `drop! drops = ${drops}` : 'non-decreasing'}.`,
          vars: { i, next: nxt, curr: nums[i]!, nextVal: nums[nxt]!, drops },
          idx: i,
          arr: nums,
          pointers: [{ name: 'i', index: i, color: 'cyan' }, { name: 'next', index: nxt, color: 'violet' }],
          lineNumbers: { cpp: 8, python: 5 },
          eventType: 'compare',
        });
      }
      const ok = drops <= 1;
      trace.push({ msg: `Total circular drops = ${drops} <= 1 → ${ok}.`, vars: { drops, isSortedRotated: ok }, arr: nums, lineNumbers: { cpp: 9, python: 6 }, eventType: 'complete' });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'union-sorted-arrays', time: 'O(n + m)', space: 'O(n + m)', approach: 'Two-Pointer Merge Deduplication',
    defaultNums: [1, 2, 3, 4, 2, 3, 5], exampleIn: 'a=[1,2,3,4], b=[2,3,5]', exampleOut: '1 2 3 4 5',
    explanation: 'Merge sorted arrays advancing smaller pointer and skipping duplicates.',
    examples: [
      { input: 'nums = [1, 2, 3, 4, 2, 3, 5]', output: '1 2 3 4 5', explanation: 'Duplicates 2 and 3 appear only once in the sorted union.' },
      { input: 'nums = [7, 7, 7]', output: '7', explanation: 'All identical elements collapse into a single 7.' },
    ],
    starterCode: {
      cpp: `vector<int> unionSorted(const vector<int>& a, const vector<int>& b) {\n    // TODO\n    return {};\n}`,
      python: `def union_sorted(a: list[int], b: list[int]) -> list[int]:\n    # TODO\n    return []`,
    },
    run: (nums) => {
      const seen = new Set<number>();
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize sorted set to deduplicate ${nums.length} elements.`, vars: { n: nums.length }, arr: nums, lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((v, idx) => {
        const added = !seen.has(v);
        seen.add(v);
        trace.push({
          msg: `Read ${v}: ${added ? 'insert into union set' : 'already present (skip duplicate)'}.`,
          vars: { idx, val: v, uniqueCount: seen.size },
          idx,
          arr: Array.from(seen).sort((a, b) => a - b),
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'update',
        });
      });
      const u = Array.from(seen).sort((a, b) => a - b);
      trace.push({ msg: `Sorted union: [${u.join(', ')}].`, vars: { count: u.length }, arr: u, lineNumbers: { cpp: 8, python: 5 }, eventType: 'complete' });
      return { result: u.join(' '), trace };
    },
  },
  {
    id: 'max-consecutive-ones', time: 'O(n)', space: 'O(1)', approach: 'Linear Streak Counter',
    defaultNums: [1, 1, 0, 1, 1, 1], exampleIn: '[1, 1, 0, 1, 1, 1]', exampleOut: '3',
    explanation: 'Increment streak on 1, reset on 0, track max streak.',
    examples: [
      { input: 'nums = [1, 1, 0, 1, 1, 1]', output: '3', explanation: 'Last three 1s form the longest streak of length 3.' },
      { input: 'nums = [0, 0, 0]', output: '0', explanation: 'No 1s present, so max streak is 0.' },
    ],
    starterCode: {
      cpp: `int findMaxConsecutiveOnes(const vector<int>& nums) {\n    // TODO\n    return 0;\n}`,
      python: `def find_max_consecutive_ones(nums: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let cur = 0;
      let best = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize cur = 0, best = 0.`, vars: { cur: 0, best: 0 }, arr: nums, lineNumbers: { cpp: 5, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        cur = x === 1 ? cur + 1 : 0;
        best = Math.max(best, cur);
        trace.push({
          msg: `nums[${idx}] = ${x}: ${x === 1 ? `extend streak cur = ${cur}` : 'reset cur = 0'}, best = ${best}.`,
          vars: { idx, val: x, cur, best },
          idx,
          arr: nums,
          lineNumbers: { cpp: 6, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({ msg: `Maximum consecutive 1s = ${best}.`, vars: { maxOnes: best }, arr: nums, lineNumbers: { cpp: 7, python: 8 }, eventType: 'complete' });
      return { result: String(best), trace };
    },
  },
  {
    id: 'single-number-once', time: 'O(n)', space: 'O(1)', approach: 'Bitwise XOR',
    defaultNums: [4, 1, 2, 1, 2], exampleIn: '[4, 1, 2, 1, 2]', exampleOut: '4',
    explanation: 'XOR all elements; duplicate pairs cancel out leaving the unique element.',
    examples: [
      { input: 'nums = [4, 1, 2, 1, 2]', output: '4', explanation: '1^1=0 and 2^2=0, leaving 4.' },
      { input: 'nums = [-3, 5, -3]', output: '5', explanation: '(-3)^(-3)=0, leaving 5.' },
    ],
    starterCode: {
      cpp: `int singleNumber(const vector<int>& nums) {\n    // TODO\n    return 0;\n}`,
      python: `def single_number(nums: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let ans = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize XOR accumulator ans = 0.`, vars: { ans: 0 }, arr: nums, lineNumbers: { cpp: 4, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        const prev = ans;
        ans ^= x;
        trace.push({
          msg: `ans = ${prev} ^ ${x} = ${ans}.`,
          vars: { idx, x, prevAns: prev, ans },
          idx,
          arr: nums,
          lineNumbers: { cpp: 5, python: 6 },
          eventType: 'update',
        });
      });
      trace.push({ msg: `All pairs cancelled; unique element = ${ans}.`, vars: { unique: ans }, arr: nums, lineNumbers: { cpp: 6, python: 7 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'longest-subarray-sum-k-pos', time: 'O(n)', space: 'O(1)', approach: 'Two-Pointer Sliding Window',
    defaultNums: [1, 2, 3, 1, 1, 1, 1], exampleIn: 'nums=[1,2,3,1,1,1,1], k=4', exampleOut: '4',
    explanation: 'Expand right; shrink left while window sum > k.',
    examples: [
      { input: 'nums = [1, 2, 3, 1, 1, 1, 1], k = 4', output: '4', explanation: 'Subarray [1, 1, 1, 1] has sum 4 and length 4.' },
      { input: 'nums = [1, 2, 3], k = 100', output: '0', explanation: 'No subarray reaches sum 100.' },
    ],
    starterCode: {
      cpp: `int longestSubarraySumK(const vector<int>& a, long long k) {\n    // TODO\n    return 0;\n}`,
      python: `def longest_subarray_sum_k(a: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const k = 4;
      let l = 0;
      let s = 0;
      let best = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        range?: { start: number; end: number; label?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize sliding window l = 0, sum = 0, best = 0 for target k = ${k}.`, vars: { k, l: 0, sum: 0, best: 0 }, arr: nums, lineNumbers: { cpp: 9, python: 6 }, eventType: 'init' },
      ];
      for (let r = 0; r < nums.length; r++) {
        s += nums[r]!;
        while (s > k && l <= r) s -= nums[l++]!;
        if (s === k) best = Math.max(best, r - l + 1);
        trace.push({
          msg: `r=${r} (+${nums[r]}): window [${l}..${r}], sum = ${s}${s === k ? ' == k!' : ''}, best = ${best}.`,
          vars: { l, r, sum: s, best },
          arr: nums,
          pointers: [{ name: 'L', index: Math.min(l, nums.length - 1), color: 'blue' }, { name: 'R', index: r, color: 'cyan' }],
          ...(l <= r ? { range: { start: l, end: r, label: `sum=${s}` } } : {}),
          lineNumbers: { cpp: s === k ? 13 : 11, python: s === k ? 12 : 8 },
          eventType: 'update',
        });
      }
      trace.push({ msg: `Longest subarray with sum ${k} has length ${best}.`, vars: { maxLen: best }, arr: nums, lineNumbers: { cpp: 15, python: 14 }, eventType: 'complete' });
      return { result: String(best), trace };
    },
  },
  {
    id: 'rearrange-by-sign', time: 'O(n)', space: 'O(n)', approach: 'Even/Odd Index Placement',
    defaultNums: [3, 1, -2, -5, 2, -4], exampleIn: '[3, 1, -2, -5, 2, -4]', exampleOut: '3 -2 1 -5 2 -4',
    explanation: 'Place positives at 0, 2, 4... and negatives at 1, 3, 5...',
    examples: [
      { input: 'nums = [3, 1, -2, -5, 2, -4]', output: '3 -2 1 -5 2 -4', explanation: 'Positives [3, 1, 2] sit at even indices 0, 2, 4; negatives [-2, -5, -4] at 1, 3, 5.' },
      { input: 'nums = [-1, 1]', output: '1 -1', explanation: 'Positive 1 moves to index 0 and negative -1 moves to index 1.' },
    ],
    starterCode: {
      cpp: `vector<int> rearrangeBySign(const vector<int>& nums) {\n    // TODO\n    return {};\n}`,
      python: `def rearrange_by_sign(nums: list[int]) -> list[int]:\n    # TODO\n    return []`,
    },
    run: (nums) => {
      const out = new Array<number>(nums.length).fill(0);
      let pos = 0;
      let neg = 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize even slot pos = 0 and odd slot neg = 1.`, vars: { pos: 0, neg: 1 }, arr: nums, lineNumbers: { cpp: 6, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        if (x >= 0 && pos < out.length) {
          out[pos] = x;
          trace.push({ msg: `${x} >= 0 → place at even index ${pos}, pos = ${pos + 2}.`, vars: { x, placedAt: pos, nextPos: pos + 2, neg }, idx: pos, arr: [...out], lineNumbers: { cpp: 11, python: 8 }, eventType: 'update' });
          pos += 2;
        } else if (neg < out.length) {
          out[neg] = x;
          trace.push({ msg: `${x} < 0 → place at odd index ${neg}, neg = ${neg + 2}.`, vars: { x, placedAt: neg, pos, nextNeg: neg + 2 }, idx: neg, arr: [...out], lineNumbers: { cpp: 12, python: 9 }, eventType: 'update' });
          neg += 2;
        }
      });
      trace.push({ msg: `Rearranged alternating array: [${out.join(', ')}].`, vars: { result: out.join(' ') }, arr: out, lineNumbers: { cpp: 14, python: 11 }, eventType: 'complete' });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'next-permutation', time: 'O(n)', space: 'O(1)', approach: 'Pivot Swap + Suffix Reverse',
    defaultNums: [1, 2, 3], exampleIn: '[1, 2, 3]', exampleOut: '1 3 2',
    explanation: 'Find rightmost dip i, swap with smallest element > a[i] in suffix, reverse suffix.',
    examples: [
      { input: 'nums = [1, 2, 3]', output: '1 3 2', explanation: 'Pivot at index 1 (2) swaps with 3, yielding [1, 3, 2].' },
      { input: 'nums = [3, 2, 1]', output: '1 2 3', explanation: 'No dip exists (largest permutation), so reverse entire array to [1, 2, 3].' },
    ],
    starterCode: {
      cpp: `void nextPermutation(vector<int>& nums) {\n    // TODO\n}`,
      python: `def next_permutation(nums: list[int]) -> None:\n    # TODO\n    pass`,
    },
    run: (nums) => {
      const a = [...nums];
      let i = a.length - 2;
      while (i >= 0 && a[i]! >= a[i + 1]!) i--;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        swaps?: Array<[number, number]>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'swap' | 'update' | 'complete';
      }> = [
        { msg: `Scan right-to-left for first dip a[i] < a[i+1]: pivot i = ${i}.`, vars: { pivot: i }, arr: [...a], ...(i >= 0 ? { pointers: [{ name: 'i', index: i, color: 'cyan' }] } : {}), lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      if (i >= 0) {
        let j = a.length - 1;
        while (a[j]! <= a[i]!) j--;
        [a[i], a[j]] = [a[j]!, a[i]!];
        trace.push({ msg: `Swap pivot a[${i}] with next larger a[${j}] → [${a.join(', ')}].`, vars: { i, j }, arr: [...a], swaps: [[i, j]], pointers: [{ name: 'i', index: i, color: 'cyan' }, { name: 'j', index: j, color: 'violet' }], lineNumbers: { cpp: 8, python: 10 }, eventType: 'swap' });
      }
      let l = i + 1;
      let r = a.length - 1;
      while (l < r) { [a[l], a[r]] = [a[r]!, a[l]!]; l++; r--; }
      trace.push({ msg: `Reverse suffix [${i + 1}..${a.length - 1}] → [${a.join(', ')}].`, vars: { next: a.join(' ') }, arr: a, lineNumbers: { cpp: 9, python: 12 }, eventType: 'complete' });
      return { result: a.join(' '), trace };
    },
  },
  {
    id: 'leaders-in-array', time: 'O(n)', space: 'O(n)', approach: 'Right-to-Left Suffix Max',
    defaultNums: [16, 17, 4, 3, 5, 2], exampleIn: '[16, 17, 4, 3, 5, 2]', exampleOut: '17 5 2',
    explanation: 'An element is a leader if it is >= all elements to its right.',
    examples: [
      { input: 'nums = [16, 17, 4, 3, 5, 2]', output: '17 5 2', explanation: '17 >= all to its right, 5 >= [2], and 2 is rightmost.' },
      { input: 'nums = [1, 2, 3]', output: '3', explanation: 'Only the last element 3 has no larger element to its right.' },
    ],
    starterCode: {
      cpp: `vector<int> leadersInArray(const vector<int>& a) {\n    // TODO\n    return {};\n}`,
      python: `def leaders_in_array(a: list[int]) -> list[int]:\n    # TODO\n    return []`,
    },
    run: (nums) => {
      const leaders: number[] = [];
      let mx = -Infinity;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Scan right-to-left with running suffix max = -INF.`, vars: { n: nums.length }, arr: nums, lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      for (let i = nums.length - 1; i >= 0; i--) {
        const isLeader = nums[i]! >= mx;
        if (isLeader) { leaders.push(nums[i]!); mx = nums[i]!; }
        trace.push({ msg: `i=${i} (val=${nums[i]}): ${isLeader ? `>= suffix max → new leader (mx=${mx})` : `< suffix max ${mx} (skip)`}.`, vars: { i, val: nums[i]!, suffixMax: mx, leaderCount: leaders.length }, idx: i, arr: nums, lineNumbers: { cpp: 10, python: 7 }, eventType: 'update' });
      }
      leaders.reverse();
      trace.push({ msg: `Leaders in left-to-right order: [${leaders.join(', ')}].`, vars: { leaders: leaders.join(' ') }, arr: leaders, lineNumbers: { cpp: 13, python: 10 }, eventType: 'complete' });
      return { result: leaders.join(' '), trace };
    },
  },
  {
    id: 'longest-consecutive-sequence', time: 'O(n)', space: 'O(n)', approach: 'HashSet Streak Roots',
    defaultNums: [100, 4, 200, 1, 3, 2], exampleIn: '[100, 4, 200, 1, 3, 2]', exampleOut: '4',
    explanation: 'Only expand streaks starting from x where (x - 1) is absent from the set.',
    examples: [
      { input: 'nums = [100, 4, 200, 1, 3, 2]', output: '4', explanation: 'Consecutive sequence [1, 2, 3, 4] has length 4.' },
      { input: 'nums = [0, 3, 7, 2, 5, 8, 4, 6, 0, 1]', output: '9', explanation: 'Consecutive sequence [0..8] has length 9.' },
    ],
    starterCode: {
      cpp: `int longestConsecutive(const vector<int>& nums) {\n    // TODO\n    return 0;\n}`,
      python: `def longest_consecutive(nums: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const set = new Set(nums);
      let best = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Insert ${set.size} unique values into HashSet.`, vars: { setSize: set.size, best: 0 }, arr: Array.from(set), lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
      ];
      for (const x of set) {
        if (!set.has(x - 1)) {
          let len = 1;
          while (set.has(x + len)) len++;
          best = Math.max(best, len);
          trace.push({ msg: `Start streak at root ${x} (${x - 1} absent): length = ${len}, best = ${best}.`, vars: { root: x, streakLen: len, best }, arr: Array.from({ length: len }, (_, k) => x + k), lineNumbers: { cpp: 13, python: 9 }, eventType: 'update' });
        }
      }
      trace.push({ msg: `Longest consecutive sequence length = ${best}.`, vars: { longest: best }, arr: [best], lineNumbers: { cpp: 17, python: 12 }, eventType: 'complete' });
      return { result: String(best), trace };
    },
  },
  {
    id: 'set-matrix-zeroes', time: 'O(m * n)', space: 'O(1)', approach: 'First Row/Col Markers',
    defaultNums: [1, 1, 1, 1, 0, 1, 1, 1, 1], exampleIn: '[[1,1,1],[1,0,1],[1,1,1]]', exampleOut: '1 0 1 0 0 0 1 0 1',
    explanation: 'Use row 0 and col 0 as in-place zero flags.',
    kind: 'grid2d',
    examples: [
      { input: 'matrix = [[1,1,1],[1,0,1],[1,1,1]]', output: '1 0 1 0 0 0 1 0 1', explanation: 'Zero at (1,1) zeroes out row 1 and column 1.' },
      { input: 'matrix = [[0,1],[2,3]]', output: '0 0 0 3', explanation: 'Zero at (0,0) zeroes out row 0 and column 0.' },
    ],
    starterCode: {
      cpp: `void setZeroes(vector<vector<int>>& matrix) {\n    // TODO\n}`,
      python: `def set_zeroes(matrix: list[list[int]]) -> None:\n    # TODO\n    pass`,
    },
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      const grid = [...nums];
      const toGrid = (g: number[], summary?: string) => ({
        kind: 'grid2d' as const,
        rowHeaders: Array.from({ length: n }, (_, r) => `r${r}`),
        colHeaders: Array.from({ length: n }, (_, c) => `c${c}`),
        rows: Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, c) => ({ id: `g-${r}-${c}`, value: g[r * n + c] ?? 0 })),
        ),
        ...(summary ? { resultSummary: summary } : {}),
      });
      const r0 = new Array<boolean>(n).fill(false);
      const c0 = new Array<boolean>(n).fill(false);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (grid[i * n + j] === 0) { r0[i] = true; c0[j] = true; }
        }
      }
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        visualState?: ReturnType<typeof toGrid>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Scan ${n}x${n} matrix: zero rows = [${r0.map((v, i) => (v ? i : -1)).filter((x) => x >= 0).join(',') || 'none'}], zero cols = [${c0.map((v, i) => (v ? i : -1)).filter((x) => x >= 0).join(',') || 'none'}].`, vars: { n }, visualState: toGrid(grid), lineNumbers: { cpp: 13, python: 9 }, eventType: 'init' },
      ];
      for (let i = 0; i < n; i++) {
        if (!r0[i] && !c0.some(Boolean)) continue;
        for (let j = 0; j < n; j++) {
          if (r0[i] || c0[j]) grid[i * n + j] = 0;
        }
        trace.push({ msg: `Apply zero markers to row ${i}.`, vars: { row: i }, visualState: toGrid(grid), lineNumbers: { cpp: 16, python: 12 }, eventType: 'update' });
      }
      const resStr = grid.slice(0, n * n).join(' ');
      trace.push({ msg: `Matrix zeroes applied: [${resStr}].`, vars: { result: resStr }, visualState: toGrid(grid, resStr), lineNumbers: { cpp: 17, python: 13 }, eventType: 'complete' });
      return { result: resStr, trace };
    },
  },
  {
    id: 'rotate-matrix-90', time: 'O(n^2)', space: 'O(1)', approach: 'Transpose + Reverse Rows',
    defaultNums: [1, 2, 3, 4], exampleIn: '[[1,2],[3,4]]', exampleOut: '3 1 4 2',
    explanation: 'Transpose across main diagonal then reverse each row.',
    kind: 'grid2d',
    examples: [
      { input: 'matrix = [[1,2],[3,4]]', output: '3 1 4 2', explanation: 'Transpose [[1,3],[2,4]] then reverse each row → [[3,1],[4,2]].' },
      { input: 'matrix = [[1,2,3],[4,5,6],[7,8,9]]', output: '7 4 1 8 5 2 9 6 3', explanation: '90-degree clockwise rotation maps (r, c) → (c, n-1-r).' },
    ],
    starterCode: {
      cpp: `void rotate90(vector<vector<int>>& matrix) {\n    // TODO\n}`,
      python: `def rotate_90(matrix: list[list[int]]) -> None:\n    # TODO\n    pass`,
    },
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      const toGrid = (g: number[], summary?: string) => ({
        kind: 'grid2d' as const,
        rowHeaders: Array.from({ length: n }, (_, r) => `r${r}`),
        colHeaders: Array.from({ length: n }, (_, c) => `c${c}`),
        rows: Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, c) => ({ id: `g-${r}-${c}`, value: g[r * n + c] ?? 0 })),
        ),
        ...(summary ? { resultSummary: summary } : {}),
      });
      const trans = [...nums];
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) trans[c * n + r] = nums[r * n + c]!;
      const rot = [...trans];
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) rot[r * n + (n - 1 - c)] = trans[r * n + c]!;
      }
      const resStr = rot.slice(0, n * n).join(' ');
      return {
        result: resStr,
        trace: [
          { msg: `Original ${n}x${n} matrix.`, vars: { n }, visualState: toGrid(nums), lineNumbers: { cpp: 9, python: 6 }, eventType: 'init' },
          { msg: `Step 1: Transpose across main diagonal.`, vars: { step: 'transpose' }, visualState: toGrid(trans), lineNumbers: { cpp: 11, python: 8 }, eventType: 'update' },
          { msg: `Step 2: Reverse each row → 90° clockwise rotation: [${resStr}].`, vars: { result: resStr }, visualState: toGrid(rot, resStr), lineNumbers: { cpp: 12, python: 9 }, eventType: 'complete' },
        ],
      };
    },
  },
  {
    id: 'spiral-matrix-traversal', time: 'O(m * n)', space: 'O(1)', approach: '4-Boundary Shrinking Walk',
    defaultNums: [1, 2, 3, 4, 5, 6, 7, 8, 9], exampleIn: '3x3 [1..9]', exampleOut: '1 2 3 6 9 8 7 4 5',
    explanation: 'Walk top, right, bottom, left boundaries inward.',
    kind: 'grid2d',
    examples: [
      { input: '3x3 [1..9]', output: '1 2 3 6 9 8 7 4 5', explanation: 'Walk top row, right col, bottom row, left col, then inner center 5.' },
      { input: '2x2 [1,2,3,4]', output: '1 2 4 3', explanation: 'Walks 1→2→4→3 clockwise.' },
    ],
    starterCode: {
      cpp: `vector<int> spiralOrder(const vector<vector<int>>& matrix) {\n    // TODO\n    return {};\n}`,
      python: `def spiral_order(matrix: list[list[int]]) -> list[int]:\n    # TODO\n    return []`,
    },
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      const gridState = {
        kind: 'grid2d' as const,
        rowHeaders: Array.from({ length: n }, (_, r) => `r${r}`),
        colHeaders: Array.from({ length: n }, (_, c) => `c${c}`),
        rows: Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, c) => ({ id: `g-${r}-${c}`, value: nums[r * n + c] ?? 0 })),
        ),
      };
      const res: number[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        visualState?: typeof gridState & { resultSummary?: string };
        highlights?: { active?: string[]; done?: string[] };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize 4 boundaries: top=0, bottom=${n - 1}, left=0, right=${n - 1}.`, vars: { top: 0, bottom: n - 1, left: 0, right: n - 1 }, visualState: gridState, lineNumbers: { cpp: 9, python: 6 }, eventType: 'init' },
      ];
      let top = 0, bot = n - 1, left = 0, right = n - 1;
      while (top <= bot && left <= right) {
        for (let c = left; c <= right; c++) res.push(nums[top * n + c]!);
        trace.push({ msg: `Traverse top row ${top}: [${res.join(', ')}].`, vars: { top, bot, left, right }, visualState: gridState, lineNumbers: { cpp: 12, python: 9 }, eventType: 'update' });
        top++;
        for (let r = top; r <= bot; r++) res.push(nums[r * n + right]!);
        if (top <= bot) {
          trace.push({ msg: `Traverse right col ${right}: [${res.join(', ')}].`, vars: { top, bot, left, right }, visualState: gridState, lineNumbers: { cpp: 14, python: 11 }, eventType: 'update' });
        }
        right--;
        if (top <= bot) {
          for (let c = right; c >= left; c--) res.push(nums[bot * n + c]!);
          bot--;
        }
        if (left <= right) {
          for (let r = bot; r >= top; r--) res.push(nums[r * n + left]!);
          left++;
        }
      }
      trace.push({ msg: `Spiral traversal complete: [${res.join(', ')}].`, vars: { spiral: res.join(' ') }, visualState: { ...gridState, resultSummary: res.join(' ') }, lineNumbers: { cpp: 19, python: 18 }, eventType: 'complete' });
      return { result: res.join(' '), trace };
    },
  },
  {
    id: 'subarray-sum-equals-k', time: 'O(n)', space: 'O(n)', approach: 'Prefix Sum HashMap',
    defaultNums: [1, 2, 3, -1, 1], exampleIn: 'nums=[1,2,3,-1,1], k=3', exampleOut: '3',
    explanation: 'Count occurrences of (currPrefix - k) in prefix frequency map.',
    examples: [
      { input: 'nums = [1, 2, 3, -1, 1], k = 3', output: '3', explanation: 'Subarrays [1,2], [3], and [3,-1,1] each sum to 3.' },
      { input: 'nums = [1, 2, 3], k = 3', output: '2', explanation: 'Subarrays [1, 2] and [3] sum to 3.' },
    ],
    starterCode: {
      cpp: `long long subarraySum(const vector<int>& nums, long long k) {\n    // TODO\n    return 0;\n}`,
      python: `def subarray_sum(nums: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const k = 3;
      const map = new Map<number, number>([[0, 1]]);
      let sum = 0;
      let ans = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Seed prefix sum map {0: 1} for target k = ${k}.`, vars: { k, pref: 0, ans: 0 }, arr: nums, lineNumbers: { cpp: 8, python: 7 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        sum += x;
        const hits = map.get(sum - k) ?? 0;
        ans += hits;
        map.set(sum, (map.get(sum) ?? 0) + 1);
        trace.push({ msg: `i=${idx} (${x}): pref=${sum}, need=${sum - k} (${hits} hit(s)) → ans=${ans}.`, vars: { idx, x, pref: sum, need: sum - k, hits, ans }, idx, arr: nums, lineNumbers: { cpp: 10, python: 11 }, eventType: 'update' });
      });
      trace.push({ msg: `Total subarrays summing to ${k} = ${ans}.`, vars: { count: ans }, arr: nums, lineNumbers: { cpp: 11, python: 13 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'pascals-triangle', time: 'O(n^2)', space: 'O(n^2)', approach: 'Row-by-Row Binomial DP',
    defaultNums: [5], exampleIn: 'rows = 5', exampleOut: '1 4 6 4 1',
    explanation: 'Each interior entry equals sum of two entries directly above it.',
    examples: [
      { input: 'rows = 5', output: '1 4 6 4 1', explanation: '5th row of Pascal’s Triangle is [1, 4, 6, 4, 1].' },
      { input: 'rows = 1', output: '1', explanation: '1st row is [1].' },
    ],
    starterCode: {
      cpp: `vector<unsigned long long> pascalRow(int n) {\n    // TODO\n    return {};\n}`,
      python: `def pascal_row(n: int) -> list[int]:\n    # TODO\n    return []`,
    },
    run: ([rows = 5]) => {
      const n = Math.max(1, Math.min(Math.trunc(rows), 10));
      let val = 1;
      const row: number[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Generate 1-indexed Pascal row n = ${n} starting with val = 1.`, vars: { n, val: 1 }, arr: [1], lineNumbers: { cpp: 6, python: 5 }, eventType: 'init' },
      ];
      for (let j = 0; j < n; j++) {
        if (j > 0) val = (val * (n - j)) / j;
        row.push(Math.round(val));
        trace.push({ msg: `Column j=${j}: C(${n - 1}, ${j}) = ${Math.round(val)}.`, vars: { j, coeff: Math.round(val) }, arr: [...row], lineNumbers: { cpp: 8, python: 9 }, eventType: 'update' });
      }
      trace.push({ msg: `Pascal row ${n}: [${row.join(', ')}].`, vars: { row: row.join(' ') }, arr: row, lineNumbers: { cpp: 11, python: 11 }, eventType: 'complete' });
      return { result: row.join(' '), trace };
    },
  },
  {
    id: 'majority-element-n3', time: 'O(n)', space: 'O(1)', approach: 'Extended Boyer-Moore Voting',
    defaultNums: [1, 1, 1, 3, 3, 2, 2, 2], exampleIn: '[1,1,1,3,3,2,2,2]', exampleOut: '1 2',
    explanation: 'Maintain two candidates and counters, then verify counts > n/3.',
    examples: [
      { input: 'nums = [1, 1, 1, 3, 3, 2, 2, 2]', output: '1 2', explanation: 'n=8, floor(8/3)=2; 1 and 2 each appear 3 times > 2.' },
      { input: 'nums = [1, 2, 3, 4]', output: 'NONE', explanation: 'Each value appears once (not > 1).' },
    ],
    starterCode: {
      cpp: `vector<int> majorityElementN3(const vector<int>& a) {\n    // TODO\n    return {};\n}`,
      python: `def majority_element_n3(a: list[int]) -> list[int]:\n    # TODO\n    return []`,
    },
    run: (nums) => {
      let c1 = 0, c2 = 0, v1 = 0, v2 = 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize two Boyer-Moore candidate slots (c1=0, c2=0) for threshold > ${Math.floor(nums.length / 3)}.`, vars: { threshold: Math.floor(nums.length / 3), c1: 0, c2: 0 }, arr: nums, lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((v, idx) => {
        if (v === v1) c1++;
        else if (v === v2) c2++;
        else if (c1 === 0) { v1 = v; c1 = 1; }
        else if (c2 === 0) { v2 = v; c2 = 1; }
        else { c1--; c2--; }
        trace.push({ msg: `Read ${v}: candidates (${v1}:${c1}, ${v2}:${c2}).`, vars: { idx, v, v1, c1, v2, c2 }, idx, arr: nums, lineNumbers: { cpp: 10, python: 8 }, eventType: 'update' });
      });
      const res = Array.from(new Set([v1, v2]))
        .filter((cand) => nums.filter((x) => x === cand).length > nums.length / 3)
        .sort((a, b) => a - b);
      trace.push({ msg: `Verified elements > n/3: ${res.length ? res.join(' ') : 'NONE'}.`, vars: { result: res.join(' ') || 'NONE' }, arr: res.length ? res : ['NONE'], lineNumbers: { cpp: 22, python: 14 }, eventType: 'complete' });
      return { result: res.join(' ') || 'NONE', trace };
    },
  },
  {
    id: 'four-sum', time: 'O(n^3)', space: 'O(1)', approach: 'Sorted Two-Fixed + Two Pointers',
    defaultNums: [1, 0, -1, 0, -2, 2], exampleIn: 'nums=[1,0,-1,0,-2,2], target=0', exampleOut: '3',
    explanation: 'Sort and fix i, j then scan k, l inward skipping duplicates.',
    examples: [
      { input: 'nums = [1, 0, -1, 0, -2, 2], target = 0', output: '3', explanation: '[-2,-1,1,2], [-2,0,0,2], and [-1,0,0,1] sum to 0.' },
      { input: 'nums = [2, 2, 2, 2, 2], target = 0', output: '0', explanation: 'No quadruplet sums to 0.' },
    ],
    starterCode: {
      cpp: `int fourSumCount(vector<int>& a, long long target) {\n    // TODO\n    return 0;\n}`,
      python: `def four_sum_count(a: list[int], target: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const a = [...nums].sort((x, y) => x - y);
      let cnt = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Sorted array [${a.join(', ')}] for 4Sum target = 0.`, vars: { n: a.length, target: 0 }, arr: a, lineNumbers: { cpp: 9, python: 5 }, eventType: 'init' },
      ];
      for (let i = 0; i < a.length; i++) {
        if (i > 0 && a[i] === a[i - 1]) continue;
        for (let j = i + 1; j < a.length; j++) {
          if (j > i + 1 && a[j] === a[j - 1]) continue;
          let l = j + 1, r = a.length - 1;
          while (l < r) {
            const s = a[i]! + a[j]! + a[l]! + a[r]!;
            if (s === 0) {
              cnt++;
              trace.push({ msg: `Quadruplet #${cnt}: [${a[i]}, ${a[j]}, ${a[l]}, ${a[r]}] == 0.`, vars: { i, j, l, r, count: cnt }, arr: a, pointers: [{ name: 'i', index: i, color: 'amber' }, { name: 'j', index: j, color: 'blue' }, { name: 'l', index: l, color: 'cyan' }, { name: 'r', index: r, color: 'violet' }], lineNumbers: { cpp: 17, python: 14 }, eventType: 'update' });
              l++; r--;
              while (l < r && a[l] === a[l - 1]) l++;
              while (l < r && a[r] === a[r + 1]) r--;
            } else if (s < 0) l++;
            else r--;
          }
        }
      }
      trace.push({ msg: `Total unique quadruplets summing to 0 = ${cnt}.`, vars: { count: cnt }, arr: a, lineNumbers: { cpp: 24, python: 20 }, eventType: 'complete' });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'largest-subarray-zero-sum', time: 'O(n)', space: 'O(n)', approach: 'Earliest Prefix Sum Map',
    defaultNums: [15, -2, 2, -8, 1, 7, 10, 23], exampleIn: '[15,-2,2,-8,1,7,10,23]', exampleOut: '5',
    explanation: 'Store first index of each prefix sum; repeated prefix sum marks a 0-sum span.',
    examples: [
      { input: 'nums = [15, -2, 2, -8, 1, 7, 10, 23]', output: '5', explanation: 'Subarray [-2, 2, -8, 1, 7] has sum 0 and length 5.' },
      { input: 'nums = [1, 2, 3]', output: '0', explanation: 'All positive values cannot form a zero-sum subarray.' },
    ],
    starterCode: {
      cpp: `int maxLenZeroSum(const vector<int>& a) {\n    // TODO\n    return 0;\n}`,
      python: `def max_len_zero_sum(a: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const first = new Map<number, number>([[0, -1]]);
      let sum = 0;
      let best = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Seed earliest prefix sum map {0: -1}.`, vars: { pref: 0, best: 0 }, arr: nums, lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((x, i) => {
        sum += x;
        if (first.has(sum)) {
          const span = i - first.get(sum)!;
          best = Math.max(best, span);
          trace.push({ msg: `i=${i} (${x}): pref=${sum} seen at ${first.get(sum)} → 0-sum span=${span}, best=${best}.`, vars: { i, x, pref: sum, span, best }, idx: i, arr: nums, lineNumbers: { cpp: 11, python: 8 }, eventType: 'update' });
        } else {
          first.set(sum, i);
          trace.push({ msg: `i=${i} (${x}): record first occurrence of pref=${sum} at index ${i}.`, vars: { i, x, pref: sum, best }, idx: i, arr: nums, lineNumbers: { cpp: 12, python: 10 }, eventType: 'update' });
        }
      });
      trace.push({ msg: `Longest zero-sum subarray length = ${best}.`, vars: { maxLen: best }, arr: nums, lineNumbers: { cpp: 15, python: 11 }, eventType: 'complete' });
      return { result: String(best), trace };
    },
  },
  {
    id: 'count-subarrays-xor-k', time: 'O(n)', space: 'O(n)', approach: 'Prefix XOR HashMap',
    defaultNums: [4, 2, 2, 6, 4], exampleIn: 'nums=[4,2,2,6,4], k=6', exampleOut: '4',
    explanation: 'Count occurrences of (currXor ^ k) in prefix XOR frequency map.',
    examples: [
      { input: 'nums = [4, 2, 2, 6, 4], k = 6', output: '4', explanation: '4 subarrays have bitwise XOR equal to 6.' },
      { input: 'nums = [5, 6, 7, 8, 9], k = 5', output: '2', explanation: 'Subarrays [5] and [5,6,7,8,9] have XOR 5.' },
    ],
    starterCode: {
      cpp: `long long subarraysWithXorK(const vector<int>& a, int k) {\n    // TODO\n    return 0;\n}`,
      python: `def subarrays_with_xor_k(a: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const k = 6;
      const map = new Map<number, number>([[0, 1]]);
      let xr = 0;
      let ans = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Seed prefix XOR map {0: 1} for target k = ${k}.`, vars: { k, xr: 0, ans: 0 }, arr: nums, lineNumbers: { cpp: 8, python: 7 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        xr ^= x;
        const hits = map.get(xr ^ k) ?? 0;
        ans += hits;
        map.set(xr, (map.get(xr) ?? 0) + 1);
        trace.push({ msg: `i=${idx} (${x}): xr=${xr}, need=${xr ^ k} (${hits} hit(s)) → ans=${ans}.`, vars: { idx, x, xr, need: xr ^ k, hits, ans }, idx, arr: nums, lineNumbers: { cpp: 10, python: 11 }, eventType: 'update' });
      });
      trace.push({ msg: `Total subarrays with XOR ${k} = ${ans}.`, vars: { count: ans }, arr: nums, lineNumbers: { cpp: 11, python: 13 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'merge-sorted-arrays-o1', time: 'O((n+m) log(n+m))', space: 'O(1)', approach: 'Gap Method / Two-Pointer Sort',
    defaultNums: [1, 3, 5, 7, 0, 2, 6, 8], exampleIn: 'a=[1,3,5,7], b=[0,2,6,8]', exampleOut: '0 1 2 3 5 6 7 8',
    explanation: 'Merge sorted halves in O(1) extra space using Shell-sort gap comparisons.',
    examples: [
      { input: 'nums = [1, 3, 5, 7, 0, 2, 6, 8]', output: '0 1 2 3 5 6 7 8', explanation: 'Shell-gap passes merge both halves in-place without extra memory.' },
      { input: 'nums = [10, 20, 1, 2]', output: '1 2 10 20', explanation: 'Larger gap swaps bring [1, 2] before [10, 20].' },
    ],
    starterCode: {
      cpp: `void mergeInPlace(vector<int>& a) {\n    // TODO\n}`,
      python: `def merge_in_place(a: list[int]) -> list[int]:\n    # TODO\n    return a`,
    },
    run: (nums) => {
      const a = [...nums];
      const n = a.length;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        swaps?: Array<[number, number]>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'swap' | 'complete';
      }> = [
        { msg: `Start Shell-gap in-place merge on ${n} elements.`, vars: { n }, arr: [...a], lineNumbers: { cpp: 6, python: 4 }, eventType: 'init' },
      ];
      let gap = Math.ceil(n / 2);
      while (gap > 0) {
        let l = 0;
        let r = gap;
        while (r < n) {
          if (a[l]! > a[r]!) {
            [a[l], a[r]] = [a[r]!, a[l]!];
            trace.push({ msg: `gap=${gap}: swap a[${l}]=${a[r]} and a[${r}]=${a[l]}.`, vars: { gap, l, r }, arr: [...a], swaps: [[l, r]], lineNumbers: { cpp: 8, python: 4 }, eventType: 'swap' });
          }
          l++; r++;
        }
        gap = gap === 1 ? 0 : Math.ceil(gap / 2);
      }
      trace.push({ msg: `Merged sorted sequence: [${a.join(', ')}].`, vars: { merged: a.join(' ') }, arr: a, lineNumbers: { cpp: 9, python: 5 }, eventType: 'complete' });
      return { result: a.join(' '), trace };
    },
  },
  {
    id: 'find-repeating-missing', time: 'O(n)', space: 'O(1)', approach: 'Sum & Square Equations',
    defaultNums: [3, 1, 2, 5, 3], exampleIn: '[3, 1, 2, 5, 3]', exampleOut: '3 4',
    explanation: 'Solve (rep - miss) and (rep^2 - miss^2) from expected [1..n] sums.',
    examples: [
      { input: 'nums = [3, 1, 2, 5, 3]', output: '3 4', explanation: 'Sum & square-sum equations give repeating = 3 and missing = 4.' },
      { input: 'nums = [2, 2]', output: '2 1', explanation: 'In [1, 2], 2 repeats and 1 is missing.' },
    ],
    starterCode: {
      cpp: `pair<long long, long long> findRepeatingMissing(const vector<long long>& a) {\n    // TODO\n    return {0, 0};\n}`,
      python: `def find_repeating_missing(a: list[int]) -> tuple[int, int]:\n    # TODO\n    return (0, 0)`,
    },
    run: (nums) => {
      const n = nums.length;
      let s = 0, s2 = 0;
      for (const v of nums) { s += v; s2 += v * v; }
      const sn = (n * (n + 1)) / 2;
      const s2n = (n * (n + 1) * (2 * n + 1)) / 6;
      const diff = s - sn;
      const diff2 = s2 - s2n;
      const sumRM = diff === 0 ? 0 : diff2 / diff;
      const rep = diff === 0 ? -1 : (diff + sumRM) / 2;
      const mis = diff === 0 ? -1 : rep - diff;
      return {
        result: `${rep} ${mis}`,
        trace: [
          { msg: `Actual sum S=${s}, S2=${s2} vs expected Sn=${sn}, S2n=${s2n}.`, vars: { n, S: s, Sn: sn, S2: s2, S2n: s2n }, arr: nums, lineNumbers: { cpp: 10, python: 6 }, eventType: 'init' },
          { msg: `diff (rep - mis) = ${diff}, diff2 (rep^2 - mis^2) = ${diff2} → rep + mis = ${sumRM}.`, vars: { diff, diff2, sumRM }, arr: [diff, sumRM], lineNumbers: { cpp: 12, python: 8 }, eventType: 'update' },
          { msg: `Repeating = ${rep}, Missing = ${mis}.`, vars: { repeating: rep, missing: mis }, arr: [rep, mis], lineNumbers: { cpp: 14, python: 11 }, eventType: 'complete' },
        ],
      };
    },
  },
  {
    id: 'reverse-pairs', time: 'O(n log n)', space: 'O(n)', approach: 'Merge Sort Counting',
    defaultNums: [1, 3, 2, 3, 1], exampleIn: '[1, 3, 2, 3, 1]', exampleOut: '2',
    explanation: 'Count pairs i < j with a[i] > 2 * a[j] before merging sorted halves.',
    examples: [
      { input: 'nums = [1, 3, 2, 3, 1]', output: '2', explanation: 'Pairs (3, 1) at (1,4) and (3, 1) at (3,4) satisfy nums[i] > 2 * nums[j].' },
      { input: 'nums = [2, 4, 3, 5, 1]', output: '3', explanation: 'Pairs (4,1), (3,1), and (5,1) satisfy nums[i] > 2 * nums[j].' },
    ],
    starterCode: {
      cpp: `long long reversePairs(vector<int>& nums) {\n    // TODO\n    return 0;\n}`,
      python: `def reverse_pairs(nums: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const a = [...nums];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        range?: { start: number; end: number; label?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Run Merge Sort reverse-pair counter on [${a.join(', ')}].`, vars: { n: a.length }, arr: [...a], lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
      ];
      const mergeCount = (l: number, r: number): number => {
        if (l >= r) return 0;
        const m = Math.floor((l + r) / 2);
        let cnt = mergeCount(l, m) + mergeCount(m + 1, r);
        let j = m + 1;
        let cross = 0;
        for (let i = l; i <= m; i++) {
          while (j <= r && a[i]! > 2 * a[j]!) j++;
          cross += j - (m + 1);
        }
        cnt += cross;
        const merged = a.slice(l, r + 1).sort((x, y) => x - y);
        for (let k = 0; k < merged.length; k++) a[l + k] = merged[k]!;
        trace.push({ msg: `Merge [${l}..${m}] & [${m + 1}..${r}]: +${cross} reverse pair(s) (subtotal = ${cnt}).`, vars: { left: l, mid: m, right: r, crossPairs: cross, subtotal: cnt }, arr: [...a], range: { start: l, end: r, label: `Merged [${l}..${r}]` }, lineNumbers: { cpp: 13, python: 12 }, eventType: 'update' });
        return cnt;
      };
      const total = mergeCount(0, a.length - 1);
      trace.push({ msg: `Total reverse pairs = ${total}.`, vars: { count: total }, arr: a, lineNumbers: { cpp: 20, python: 17 }, eventType: 'complete' });
      return { result: String(total), trace };
    },
  },
  {
    id: 'max-product-subarray', time: 'O(n)', space: 'O(1)', approach: 'Prefix & Suffix Products',
    defaultNums: [2, 3, -2, 4], exampleIn: '[2, 3, -2, 4]', exampleOut: '6',
    explanation: 'Track prefix and suffix products resetting on 0.',
    examples: [
      { input: 'nums = [2, 3, -2, 4]', output: '6', explanation: 'Subarray [2, 3] has maximum product 6.' },
      { input: 'nums = [-2, 0, -1]', output: '0', explanation: 'Zero separates negatives, so max subarray product is 0.' },
    ],
    starterCode: {
      cpp: `long long maxProduct(const vector<int>& nums) {\n    // TODO\n    return 0;\n}`,
      python: `def max_product(nums: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let mx = nums[0] ?? 0;
      let mn = nums[0] ?? 0;
      let ans = mx;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize mx = mn = ans = ${ans}.`, vars: { mx, mn, ans }, idx: 0, arr: nums, lineNumbers: { cpp: 9, python: 5 }, eventType: 'init' },
      ];
      for (let i = 1; i < nums.length; i++) {
        const v = nums[i]!;
        if (v < 0) [mx, mn] = [mn, mx];
        mx = Math.max(v, mx * v);
        mn = Math.min(v, mn * v);
        ans = Math.max(ans, mx);
        trace.push({ msg: `i=${i} (v=${v}): mx=${mx}, mn=${mn}, best ans=${ans}.`, vars: { i, v, mx, mn, ans }, idx: i, arr: nums, lineNumbers: { cpp: 14, python: 11 }, eventType: 'update' });
      }
      trace.push({ msg: `Maximum product subarray = ${ans}.`, vars: { maxProd: ans }, arr: nums, lineNumbers: { cpp: 16, python: 12 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'subarray-sums-divisible-k', time: 'O(n)', space: 'O(k)', approach: 'Modulo Prefix Remainder Map',
    defaultNums: [4, 5, 0, -2, -3, 1], exampleIn: 'nums=[4,5,0,-2,-3,1], k=5', exampleOut: '7',
    explanation: 'Two prefixes with identical remainder mod k enclose a divisible subarray.',
    examples: [
      { input: 'nums = [4, 5, 0, -2, -3, 1], k = 5', output: '7', explanation: '7 subarrays have sum divisible by 5.' },
      { input: 'nums = [5], k = 9', output: '0', explanation: '5 is not divisible by 9.' },
    ],
    starterCode: {
      cpp: `long long subarraysDivByK(const vector<int>& nums, int k) {\n    // TODO\n    return 0;\n}`,
      python: `def subarrays_div_by_k(nums: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const k = 5;
      const map = new Map<number, number>([[0, 1]]);
      let pref = 0, ans = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Seed remainder map {0: 1} for divisor k = ${k}.`, vars: { k, pref: 0, ans: 0 }, arr: nums, lineNumbers: { cpp: 8, python: 7 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        pref = ((pref + x) % k + k) % k;
        const hits = map.get(pref) ?? 0;
        ans += hits;
        map.set(pref, hits + 1);
        trace.push({ msg: `i=${idx} (${x}): mod=${pref}, prior=${hits} → ans=${ans}.`, vars: { idx, x, mod: pref, hits, ans }, idx, arr: nums, lineNumbers: { cpp: 10, python: 11 }, eventType: 'update' });
      });
      trace.push({ msg: `Total subarrays divisible by ${k} = ${ans}.`, vars: { count: ans }, arr: nums, lineNumbers: { cpp: 11, python: 13 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'first-missing-positive', time: 'O(n)', space: 'O(1)', approach: 'Cyclic Index Placement',
    defaultNums: [3, 4, -1, 1], exampleIn: '[3, 4, -1, 1]', exampleOut: '2',
    explanation: 'Place each value x in [1..n] at index x - 1, then scan for first mismatch.',
    examples: [
      { input: 'nums = [3, 4, -1, 1]', output: '2', explanation: '1 lands at index 0, 3 at index 2, 4 at index 3; index 1 holds -1 so 2 is missing.' },
      { input: 'nums = [1, 2, 3]', output: '4', explanation: '1..3 are all in place, so smallest missing positive is 4.' },
    ],
    starterCode: {
      cpp: `int firstMissingPositive(vector<int>& nums) {\n    // TODO\n    return 1;\n}`,
      python: `def first_missing_positive(nums: list[int]) -> int:\n    # TODO\n    return 1`,
    },
    run: (nums) => {
      const a = [...nums];
      const n = a.length;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        swaps?: Array<[number, number]>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'swap' | 'complete';
      }> = [
        { msg: `Place each value v in [1..${n}] at index v - 1.`, vars: { n }, arr: [...a], lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      for (let i = 0; i < n; i++) {
        while (a[i]! >= 1 && a[i]! <= n && a[a[i]! - 1]! !== a[i]!) {
          const target = a[i]! - 1;
          [a[i], a[target]] = [a[target]!, a[i]!];
          trace.push({ msg: `Swap index ${i} and ${target} to place ${a[target]} at slot ${target}.`, vars: { i, target, placed: a[target]! }, arr: [...a], swaps: [[i, target]], lineNumbers: { cpp: 10, python: 8 }, eventType: 'swap' });
        }
      }
      let ans = n + 1;
      for (let i = 0; i < n; i++) if (a[i] !== i + 1) { ans = i + 1; break; }
      trace.push({ msg: `First index with a[i] != i + 1 gives missing positive = ${ans}.`, vars: { missing: ans }, arr: a, lineNumbers: { cpp: 12, python: 10 }, eventType: 'complete' });
      return { result: String(ans), trace };
    },
  },

  // --- Binary Search (7) ---
  {
    id: 'floor-ceil-sorted', time: 'O(log n)', space: 'O(1)', approach: 'Binary Search Bounds',
    defaultNums: [3, 4, 4, 7, 8, 10], exampleIn: 'nums=[3,4,4,7,8,10], x=5', exampleOut: '4 7',
    explanation: 'Floor is largest <= x; Ceil is smallest >= x.',
    examples: [
      { input: 'nums = [3, 4, 4, 7, 8, 10], x = 5', output: '4 7', explanation: 'Largest <= 5 is 4; smallest >= 5 is 7.' },
      { input: 'nums = [3, 4, 4, 7, 8, 10], x = 4', output: '4 4', explanation: '4 is present, so both floor and ceil equal 4.' },
    ],
    starterCode: {
      cpp: `pair<int, int> floorAndCeil(const vector<int>& a, int x) {\n    // TODO\n    return {-1, -1};\n}`,
      python: `def floor_and_ceil(a: list[int], x: int) -> tuple[int, int]:\n    # TODO\n    return (-1, -1)`,
    },
    run: (nums) => {
      const a = [...nums].sort((x, y) => x - y);
      const target = 5;
      let fl = -1, ce = -1;
      let l = 0, r = a.length - 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Binary search floor & ceil of x = ${target} in [${a.join(', ')}].`, vars: { target, l, r }, arr: a, lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (a[m]! <= target) { fl = a[m]!; l = m + 1; } else r = m - 1;
        trace.push({ msg: `Floor pass mid=${m} (${a[m]}): floor candidate = ${fl}.`, vars: { mid: m, val: a[m]!, floor: fl, l, r }, arr: a, pointers: [{ name: 'mid', index: m, color: 'cyan' }], lineNumbers: { cpp: 11, python: 8 }, eventType: 'compare' });
      }
      l = 0; r = a.length - 1;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (a[m]! >= target) { ce = a[m]!; r = m - 1; } else l = m + 1;
        trace.push({ msg: `Ceil pass mid=${m} (${a[m]}): ceil candidate = ${ce}.`, vars: { mid: m, val: a[m]!, ceil: ce, l, r }, arr: a, pointers: [{ name: 'mid', index: m, color: 'violet' }], lineNumbers: { cpp: 15, python: 6 }, eventType: 'compare' });
      }
      trace.push({ msg: `Floor = ${fl}, Ceil = ${ce}.`, vars: { floor: fl, ceil: ce }, arr: a, lineNumbers: { cpp: 17, python: 10 }, eventType: 'complete' });
      return { result: `${fl} ${ce}`, trace };
    },
  },
  {
    id: 'count-occurrences-sorted', time: 'O(log n)', space: 'O(1)', approach: 'UpperBound - LowerBound',
    defaultNums: [1, 1, 2, 2, 2, 2, 3], exampleIn: 'nums=[1,1,2,2,2,2,3], x=2', exampleOut: '4',
    explanation: 'Subtract lowerBound(x) from upperBound(x).',
    examples: [
      { input: 'nums = [1, 1, 2, 2, 2, 2, 3], x = 2', output: '4', explanation: 'lowerBound(2) = 2 and upperBound(2) = 6 → 6 - 2 = 4.' },
      { input: 'nums = [1, 2, 3, 4], x = 5', output: '0', explanation: 'Both lowerBound and upperBound return 4 → 4 - 4 = 0.' },
    ],
    starterCode: {
      cpp: `int countOccurrences(const vector<int>& a, int x) {\n    // TODO\n    return 0;\n}`,
      python: `def count_occurrences(a: list[int], x: int) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const a = [...nums].sort((x, y) => x - y);
      const target = 2;
      let lo = 0, hi = a.length;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Find lowerBound and upperBound for x = ${target} in [${a.join(', ')}].`, vars: { target, n: a.length }, arr: a, lineNumbers: { cpp: 9, python: 6 }, eventType: 'init' },
      ];
      while (lo < hi) {
        const m = Math.floor((lo + hi) / 2);
        if (a[m]! >= target) hi = m; else lo = m + 1;
        trace.push({ msg: `lowerBound step: mid=${m} (${a[m]}), [lo..hi)=[${lo}..${hi}).`, vars: { mid: m, lo, hi }, arr: a, pointers: [{ name: 'mid', index: m, color: 'cyan' }], lineNumbers: { cpp: 9, python: 6 }, eventType: 'compare' });
      }
      const lb = lo;
      lo = 0; hi = a.length;
      while (lo < hi) {
        const m = Math.floor((lo + hi) / 2);
        if (a[m]! > target) hi = m; else lo = m + 1;
        trace.push({ msg: `upperBound step: mid=${m} (${a[m]}), [lo..hi)=[${lo}..${hi}).`, vars: { mid: m, lo, hi }, arr: a, pointers: [{ name: 'mid', index: m, color: 'violet' }], lineNumbers: { cpp: 10, python: 6 }, eventType: 'compare' });
      }
      const ub = lo;
      const cnt = ub - lb;
      trace.push({ msg: `upperBound (${ub}) - lowerBound (${lb}) = ${cnt} occurrences.`, vars: { lb, ub, count: cnt }, arr: a, lineNumbers: { cpp: 11, python: 6 }, eventType: 'complete' });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'search-rotated-array-ii', time: 'O(log n) avg', space: 'O(1)', approach: 'Duplicate-Trimmed Rotated BS',
    defaultNums: [2, 5, 6, 0, 0, 1, 2], exampleIn: 'nums=[2,5,6,0,0,1,2], target=0', exampleOut: 'true',
    explanation: 'When a[low] == a[mid] == a[high], shrink low++ and high--.',
    examples: [
      { input: 'nums = [2, 5, 6, 0, 0, 1, 2], target = 0', output: 'true', explanation: 'Trimming equal endpoints resolves duplicates and finds 0.' },
      { input: 'nums = [2, 5, 6, 0, 0, 1, 2], target = 3', output: 'false', explanation: '3 is absent from the rotated array.' },
    ],
    starterCode: {
      cpp: `bool searchRotatedII(const vector<int>& a, int target) {\n    // TODO\n    return false;\n}`,
      python: `def search_rotated_ii(a: list[int], target: int) -> bool:\n    # TODO\n    return False`,
    },
    run: (nums) => {
      const target = 0;
      let l = 0, r = nums.length - 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Search rotated array with duplicates for target = ${target}.`, vars: { target, l, r }, arr: nums, lineNumbers: { cpp: 8, python: 4 }, eventType: 'init' },
      ];
      let found = false;
      while (l <= r) {
        const m = Math.floor((l + r) / 2);
        if (nums[m] === target) {
          found = true;
          trace.push({ msg: `Check mid=${m} (nums[${m}]=${nums[m]}) == target ${target}.`, vars: { l, m, r, val: nums[m]! }, arr: nums, pointers: [{ name: 'l', index: l, color: 'blue' }, { name: 'm', index: m, color: 'cyan' }, { name: 'r', index: r, color: 'violet' }], lineNumbers: { cpp: 11, python: 7 }, eventType: 'compare' });
          trace.push({ msg: `Found target ${target} at index ${m} → return true.`, vars: { mid: m, found: true }, arr: nums, pointers: [{ name: 'ans', index: m, color: 'emerald' }], lineNumbers: { cpp: 11, python: 8 }, eventType: 'complete' });
          break;
        }
        if (nums[l] === nums[m] && nums[m] === nums[r]) {
          trace.push({ msg: `a[${l}]==a[${m}]==a[${r}] (${nums[m]}): trim duplicates l++, r--.`, vars: { l, m, r }, arr: nums, pointers: [{ name: 'l', index: l, color: 'blue' }, { name: 'm', index: m, color: 'cyan' }, { name: 'r', index: r, color: 'violet' }], lineNumbers: { cpp: 12, python: 10 }, eventType: 'compare' });
          l++; r--;
        } else if (nums[l]! <= nums[m]!) {
          const inLeft = nums[l]! <= target && target < nums[m]!;
          trace.push({ msg: `Left [${l}..${m}] sorted: ${inLeft ? 'target in left -> r=m-1' : 'go right -> l=m+1'}.`, vars: { l, m, r }, arr: nums, pointers: [{ name: 'm', index: m, color: 'cyan' }], lineNumbers: { cpp: 13, python: 12 }, eventType: 'compare' });
          if (inLeft) r = m - 1; else l = m + 1;
        } else {
          const inRight = nums[m]! < target && target <= nums[r]!;
          trace.push({ msg: `Right [${m}..${r}] sorted: ${inRight ? 'target in right -> l=m+1' : 'go left -> r=m-1'}.`, vars: { l, m, r }, arr: nums, pointers: [{ name: 'm', index: m, color: 'cyan' }], lineNumbers: { cpp: 14, python: 15 }, eventType: 'compare' });
          if (inRight) l = m + 1; else r = m - 1;
        }
      }
      if (!found) trace.push({ msg: `Target ${target} not found → false.`, vars: { found: false }, arr: nums, lineNumbers: { cpp: 16, python: 17 }, eventType: 'complete' });
      return { result: String(found), trace };
    },
  },
  {
    id: 'rotation-count-array', time: 'O(log n)', space: 'O(1)', approach: 'Index of Minimum Element',
    defaultNums: [4, 5, 6, 7, 0, 1, 2], exampleIn: '[4, 5, 6, 7, 0, 1, 2]', exampleOut: '4',
    explanation: 'Index of the minimum element equals the number of right rotations.',
    examples: [
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2]', output: '4', explanation: 'Minimum element 0 is at index 4, so array was rotated right 4 times.' },
      { input: 'nums = [1, 2, 3, 4]', output: '0', explanation: 'Minimum 1 is at index 0 (0 rotations).' },
    ],
    starterCode: {
      cpp: `int rotationCount(const vector<int>& a) {\n    // TODO\n    return 0;\n}`,
      python: `def rotation_count(a: list[int]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let l = 0, r = nums.length - 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Binary search minimum index in [${nums.join(', ')}].`, vars: { l, r }, arr: nums, lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      while (l < r) {
        const m = Math.floor((l + r) / 2);
        const goRight = nums[m]! > nums[r]!;
        trace.push({ msg: `mid=${m} (${nums[m]}) vs r=${r} (${nums[r]}): ${goRight ? 'pivot on right -> l=m+1' : 'min on left/mid -> r=m'}.`, vars: { l, m, r }, arr: nums, pointers: [{ name: 'l', index: l, color: 'blue' }, { name: 'm', index: m, color: 'cyan' }, { name: 'r', index: r, color: 'violet' }], lineNumbers: { cpp: goRight ? 11 : 12, python: goRight ? 9 : 11 }, eventType: 'compare' });
        if (goRight) l = m + 1; else r = m;
      }
      trace.push({ msg: `Minimum element ${nums[l]} at index ${l} → rotation count = ${l}.`, vars: { rotations: l, minVal: nums[l]! }, idx: l, arr: nums, pointers: [{ name: 'min', index: l, color: 'emerald' }], lineNumbers: { cpp: 14, python: 12 }, eventType: 'complete' });
      return { result: String(l), trace };
    },
  },
  {
    id: 'row-with-max-ones', time: 'O(m log n)', space: 'O(1)', approach: 'Lower Bound per Binary Row',
    defaultNums: [0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1], exampleIn: '3x4 binary rows', exampleOut: '1',
    explanation: 'Use lowerBound(1) in each sorted binary row to find row with earliest 1.',
    kind: 'grid2d',
    examples: [
      { input: '3x4 matrix [[0,0,1,1],[0,1,1,1],[0,0,0,1]]', output: '1', explanation: 'Row 1 has three 1s (first 1 at index 1).' },
      { input: '3x4 matrix of all 0s', output: '-1', explanation: 'No row contains any 1.' },
    ],
    starterCode: {
      cpp: `int rowWithMax1s(const vector<vector<int>>& mat) {\n    // TODO\n    return -1;\n}`,
      python: `def row_with_max_1s(mat: list[list[int]]) -> int:\n    # TODO\n    return -1`,
    },
    run: (nums) => {
      const cols = 4;
      const rows = Math.max(1, Math.floor(nums.length / cols));
      const gridState = {
        kind: 'grid2d' as const,
        rowHeaders: Array.from({ length: rows }, (_, r) => `r${r}`),
        colHeaders: Array.from({ length: cols }, (_, c) => `c${c}`),
        rows: Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => ({ id: `g-${r}-${c}`, value: nums[r * cols + c] ?? 0 })),
        ),
      };
      let bestRow = -1, maxOnes = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        visualState?: typeof gridState & { resultSummary?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Inspect ${rows}x${cols} sorted binary rows for earliest 1.`, vars: { rows, cols, bestRow: -1 }, visualState: gridState, lineNumbers: { cpp: 9, python: 7 }, eventType: 'init' },
      ];
      for (let r = 0; r < rows; r++) {
        const slice = nums.slice(r * cols, (r + 1) * cols);
        let lo = 0, hi = slice.length;
        while (lo < hi) {
          const m = Math.floor((lo + hi) / 2);
          if (slice[m] === 1) hi = m; else lo = m + 1;
        }
        const ones = slice.length - lo;
        if (ones > maxOnes) { maxOnes = ones; bestRow = r; }
        trace.push({ msg: `Row ${r}: first 1 at col ${lo} → ${ones} one(s); bestRow = ${bestRow}.`, vars: { row: r, firstOneCol: lo, ones, bestRow, maxOnes }, visualState: gridState, lineNumbers: { cpp: 13, python: 10 }, eventType: 'compare' });
      }
      trace.push({ msg: `Row with max 1s = ${bestRow} (${maxOnes} ones).`, vars: { bestRow, maxOnes }, visualState: { ...gridState, resultSummary: `Row = ${bestRow}` }, lineNumbers: { cpp: 15, python: 12 }, eventType: 'complete' });
      return { result: String(bestRow), trace };
    },
  },
  {
    id: 'peak-element-2d', time: 'O(m log n)', space: 'O(1)', approach: 'Column Binary Search',
    defaultNums: [10, 20, 15, 21, 30, 14, 7, 16, 32], exampleIn: '3x3 matrix', exampleOut: '32',
    explanation: 'Binary search mid column, pick its global row max, and move toward larger neighbor.',
    kind: 'grid2d',
    examples: [
      { input: '3x3 [[10,20,15],[21,30,14],[7,16,32]]', output: '30', explanation: 'Middle col max is 30 at (1,1), which is >= left (21) and right (14).' },
      { input: '2x2 [[1,4],[3,2]]', output: '3', explanation: 'Col 0 max is 3 at (1,0), which is >= right neighbor 2.' },
    ],
    starterCode: {
      cpp: `int findPeakGrid(const vector<vector<int>>& mat) {\n    // TODO\n    return 0;\n}`,
      python: `def find_peak_grid(mat: list[list[int]]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      const gridState = {
        kind: 'grid2d' as const,
        rowHeaders: Array.from({ length: n }, (_, r) => `r${r}`),
        colHeaders: Array.from({ length: n }, (_, c) => `c${c}`),
        rows: Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, c) => ({ id: `g-${r}-${c}`, value: nums[r * n + c] ?? 0 })),
        ),
      };
      let l = 0, r = n - 1, peak = nums[0] ?? 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        visualState?: typeof gridState & { resultSummary?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Binary search columns [0..${r}] on ${n}x${n} matrix.`, vars: { n, l, r }, visualState: gridState, lineNumbers: { cpp: 10, python: 6 }, eventType: 'init' },
      ];
      while (l <= r) {
        const mid = Math.floor((l + r) / 2);
        let maxRow = 0;
        for (let i = 1; i < n; i++) if ((nums[i * n + mid] ?? -Infinity) > (nums[maxRow * n + mid] ?? -Infinity)) maxRow = i;
        const cur = nums[maxRow * n + mid]!;
        const leftV = mid > 0 ? nums[maxRow * n + mid - 1]! : -Infinity;
        const rightV = mid + 1 < n ? nums[maxRow * n + mid + 1]! : -Infinity;
        if (cur >= leftV && cur >= rightV) {
          peak = cur;
          trace.push({ msg: `Col ${mid} max is ${cur} at (${maxRow},${mid}); compare with left (${leftV}) & right (${rightV}).`, vars: { mid, maxRow, cur, left: leftV, right: rightV }, visualState: gridState, lineNumbers: { cpp: 14, python: 9 }, eventType: 'compare' });
          trace.push({ msg: `${cur} >= both neighbors → 2D Peak found = ${peak}!`, vars: { mid, maxRow, peak }, visualState: { ...gridState, resultSummary: `Peak = ${peak}` }, lineNumbers: { cpp: 18, python: 13 }, eventType: 'complete' });
          break;
        }
        trace.push({ msg: `Col ${mid} max = ${cur} at row ${maxRow}: move ${rightV > cur ? 'right' : 'left'}.`, vars: { mid, maxRow, cur }, visualState: gridState, lineNumbers: { cpp: rightV > cur ? 19 : 20, python: rightV > cur ? 15 : 16 }, eventType: 'compare' });
        if (rightV > cur) l = mid + 1; else r = mid - 1;
      }
      return { result: String(peak), trace };
    },
  },
  {
    id: 'matrix-median', time: 'O(m log n * log Range)', space: 'O(1)', approach: 'Value-Range Binary Search',
    defaultNums: [1, 3, 5, 2, 6, 9, 3, 6, 9], exampleIn: '3x3 row-sorted', exampleOut: '5',
    explanation: 'Binary search value range counting elements <= mid using upperBound per row.',
    kind: 'grid2d',
    examples: [
      { input: '3x3 [[1,3,5],[2,6,9],[3,6,9]]', output: '5', explanation: 'Sorted values [1,2,3,3,5,6,6,9,9]; 5 is the 5th element (median).' },
      { input: '1x3 [1, 2, 10]', output: '2', explanation: 'Middle of 3 elements is 2.' },
    ],
    starterCode: {
      cpp: `int matrixMedian(const vector<vector<int>>& mat) {\n    // TODO\n    return 0;\n}`,
      python: `def matrix_median(mat: list[list[int]]) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const n = Math.max(1, Math.floor(Math.sqrt(nums.length)));
      const gridState = {
        kind: 'grid2d' as const,
        rowHeaders: Array.from({ length: n }, (_, r) => `r${r}`),
        colHeaders: Array.from({ length: n }, (_, c) => `c${c}`),
        rows: Array.from({ length: n }, (_, r) =>
          Array.from({ length: n }, (_, c) => ({ id: `g-${r}-${c}`, value: nums[r * n + c] ?? 0 })),
        ),
      };
      let lo = Math.min(...nums), hi = Math.max(...nums);
      const req = Math.floor(nums.length / 2) + 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        visualState?: typeof gridState & { resultSummary?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Binary search value range [${lo}..${hi}] for count <= mid >= ${req}.`, vars: { lo, hi, req }, visualState: gridState, lineNumbers: { cpp: 9, python: 5 }, eventType: 'init' },
      ];
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        const cnt = nums.filter((v) => v <= mid).length;
        trace.push({ msg: `mid=${mid}: ${cnt} element(s) <= ${mid} (need >= ${req}) → ${cnt < req ? 'lo=mid+1' : 'hi=mid'}.`, vars: { lo, mid, hi, countLE: cnt, req }, visualState: gridState, lineNumbers: { cpp: cnt < req ? 14 : 15, python: cnt < req ? 10 : 12 }, eventType: 'compare' });
        if (cnt < req) lo = mid + 1; else hi = mid;
      }
      trace.push({ msg: `Matrix median = ${lo}.`, vars: { median: lo }, visualState: { ...gridState, resultSummary: `Median = ${lo}` }, lineNumbers: { cpp: 17, python: 13 }, eventType: 'complete' });
      return { result: String(lo), trace };
    },
  },
];

export const PACK_1_ALGOS = SPECS.map(buildCompactAlgo);
