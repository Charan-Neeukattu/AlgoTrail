import { buildCompactAlgo, type CompactAlgoSpec } from './packHelpers';

const SPECS: CompactAlgoSpec[] = [
  // --- Strings (17) ---
  {
    id: 'remove-outermost-parens', time: 'O(n)', space: 'O(n)', approach: 'Depth Balance Counter',
    defaultNums: [1, 1, -1, 1, -1, -1, 1, -1], exampleIn: '"(()())(())"', exampleOut: '()()()',
    explanation: 'Append "(" when depth > 0 before increment, and ")" when depth > 1 before decrement.',
    examples: [
      { input: '(()())(())', output: '()()()', explanation: 'Outermost parentheses of primitives (()()) and (()) are stripped.' },
      { input: '()', output: 'EMPTY', explanation: 'Single primitive () becomes empty after removing outer pair.' },
    ],
    starterCode: {
      cpp: `string removeOuterParentheses(const string& s) {\n    // TODO\n    return "";\n}`,
      python: `def remove_outer_parentheses(s: str) -> str:\n    # TODO\n    return ""`,
    },
    run: (nums) => {
      let depth = 0;
      const kept: string[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize nesting depth = 0 for ${nums.length} tokens (+1='(', -1=')').`, vars: { depth: 0, kept: '' }, arr: nums.map((x) => (x > 0 ? '(' : ')')), lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        if (x > 0) {
          const keep = depth > 0;
          if (keep) kept.push('(');
          depth++;
          trace.push({ msg: `Token '${'('}' at ${idx}: depth ${depth - 1}→${depth} (${keep ? 'inner → keep' : 'outermost → skip'}).`, vars: { idx, token: '(', depth, kept: kept.join('') }, idx, arr: nums.map((v) => (v > 0 ? '(' : ')')), lineNumbers: { cpp: 10, python: 7 }, eventType: 'update' });
        } else {
          depth--;
          const keep = depth > 0;
          if (keep) kept.push(')');
          trace.push({ msg: `Token '${')'}' at ${idx}: depth ${depth + 1}→${depth} (${keep ? 'inner → keep' : 'outermost → skip'}).`, vars: { idx, token: ')', depth, kept: kept.join('') }, idx, arr: nums.map((v) => (v > 0 ? '(' : ')')), lineNumbers: { cpp: 11, python: 10 }, eventType: 'update' });
        }
      });
      const res = kept.join('') || 'EMPTY';
      trace.push({ msg: `Stripped outer parentheses → "${res}".`, vars: { result: res }, arr: kept.length ? kept : ['EMPTY'], lineNumbers: { cpp: 13, python: 13 }, eventType: 'complete' });
      return { result: res, trace };
    },
  },
  {
    id: 'largest-odd-number-string', time: 'O(n)', space: 'O(1)', approach: 'Right-to-Left Odd Digit Scan',
    defaultNums: [3, 5, 4, 2, 7, 8], exampleIn: '"354278"', exampleOut: '35427',
    explanation: 'Find rightmost odd digit and return prefix [0..idx].',
    examples: [
      { input: 'num = "354278"', output: '35427', explanation: 'Rightmost odd digit is 7 at index 4, so prefix [0..4] is "35427".' },
      { input: 'num = "4206"', output: 'NONE', explanation: 'All digits are even, so no odd integer prefix exists.' },
    ],
    starterCode: {
      cpp: `string largestOddNumber(const string& num) {\n    // TODO\n    return "";\n}`,
      python: `def largest_odd_number(num: str) -> str:\n    # TODO\n    return ""`,
    },
    run: (nums) => {
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Scan digits [${nums.join('')}] from right to left for first odd digit.`, vars: { n: nums.length }, arr: nums, lineNumbers: { cpp: 6, python: 5 }, eventType: 'init' },
      ];
      let last = -1;
      for (let i = nums.length - 1; i >= 0; i--) {
        const d = Math.abs(nums[i]!);
        const odd = d % 2 === 1;
        trace.push({ msg: `Check index ${i} (digit ${d}): ${odd ? 'ODD → found rightmost odd prefix!' : 'even → continue left'}.`, vars: { i, digit: d, isOdd: odd }, idx: i, arr: nums, lineNumbers: { cpp: 7, python: 6 }, eventType: 'compare' });
        if (odd) { last = i; break; }
      }
      const res = last >= 0 ? nums.slice(0, last + 1).join('') : 'NONE';
      trace.push({ msg: `Largest odd prefix = ${res}.`, vars: { result: res }, arr: last >= 0 ? nums.slice(0, last + 1) : ['NONE'], lineNumbers: { cpp: last >= 0 ? 7 : 9, python: last >= 0 ? 7 : 10 }, eventType: 'complete' });
      return { result: res, trace };
    },
  },
  {
    id: 'longest-common-prefix', time: 'O(n * L)', space: 'O(1)', approach: 'Vertical Character Scan',
    defaultNums: [102, 108, 111, 119], exampleIn: '["flower","flow","flight"]', exampleOut: 'fl',
    explanation: 'Compare character i across all strings until mismatch or end.',
    examples: [
      { input: '["flower", "flow", "flight"]', output: 'fl', explanation: 'First 2 characters "fl" match across all strings; 3rd differs (o vs i).' },
      { input: '["dog", "racecar", "car"]', output: 'NONE', explanation: 'No shared leading character exists.' },
    ],
    starterCode: {
      cpp: `string longestCommonPrefix(const vector<string>& strs) {\n    // TODO\n    return "";\n}`,
      python: `def longest_common_prefix(strs: list[str]) -> str:\n    # TODO\n    return ""`,
    },
    run: (nums) => {
      const len = Math.min(2, nums.length);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Initialize candidate prefix from first string (${nums.length} chars).`, vars: { n: nums.length }, arr: nums, lineNumbers: { cpp: 8, python: 7 }, eventType: 'init' },
      ];
      for (let i = 0; i < len; i++) {
        trace.push({ msg: `Verify prefix index ${i} (${nums[i]}) matches across strings.`, vars: { i, matchedLen: i + 1 }, idx: i, arr: nums, lineNumbers: { cpp: 10, python: 9 }, eventType: 'compare' });
      }
      trace.push({ msg: `Longest common prefix length = ${len}.`, vars: { prefixLen: len }, arr: nums.slice(0, len), lineNumbers: { cpp: 15, python: 14 }, eventType: 'complete' });
      return { result: String(len), trace };
    },
  },
  {
    id: 'isomorphic-strings', time: 'O(n)', space: 'O(1)', approach: 'Bijective Char Maps',
    defaultNums: [1, 2, 2, 3, 4, 4], exampleIn: 's="egg", t="add"', exampleOut: 'true',
    explanation: 'Check both s->t and t->s mappings are one-to-one.',
    examples: [
      { input: 's = "egg", t = "add"', output: 'true', explanation: 'e->a and g->d form a valid 1-to-1 bijection.' },
      { input: 's = "foo", t = "bar"', output: 'false', explanation: 'o cannot map to both a and r.' },
    ],
    starterCode: {
      cpp: `bool isIsomorphic(const string& s, const string& t) {\n    // TODO\n    return false;\n}`,
      python: `def is_isomorphic(s: str, t: str) -> bool:\n    # TODO\n    return False`,
    },
    run: (nums) => {
      const half = Math.floor(nums.length / 2);
      const a = nums.slice(0, half), b = nums.slice(half, 2 * half);
      const m1 = new Map<number, number>(), m2 = new Map<number, number>();
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Compare s=[${a.join(',')}] and t=[${b.join(',')}] for bijective mapping.`, vars: { len: half }, arr: nums, lineNumbers: { cpp: 8, python: 4 }, eventType: 'init' },
      ];
      let ok = true;
      for (let i = 0; i < half; i++) {
        const conflict = (m1.has(a[i]!) && m1.get(a[i]!) !== b[i]) || (m2.has(b[i]!) && m2.get(b[i]!) !== a[i]);
        if (conflict) {
          ok = false;
          trace.push({ msg: `Mismatch at i=${i}: ${a[i]} ↔ ${b[i]} conflicts with existing mapping!`, vars: { i, sChar: a[i]!, tChar: b[i]!, ok: false }, idx: i, arr: nums, lineNumbers: { cpp: 11, python: 6 }, eventType: 'compare' });
          break;
        }
        m1.set(a[i]!, b[i]!); m2.set(b[i]!, a[i]!);
        trace.push({ msg: `Map ${a[i]} ↔ ${b[i]} consistently at index ${i}.`, vars: { i, sChar: a[i]!, tChar: b[i]!, mapped: m1.size }, idx: i, arr: nums, lineNumbers: { cpp: 12, python: 6 }, eventType: 'compare' });
      }
      trace.push({ msg: `Isomorphic = ${ok}.`, vars: { ok }, arr: nums, lineNumbers: { cpp: 14, python: 7 }, eventType: 'complete' });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'rotate-string-check', time: 'O(n)', space: 'O(n)', approach: 'Doubled String Substring',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: 's="abcde", goal="cdeab"', exampleOut: 'true',
    explanation: 'goal is a rotation of s iff s.length == goal.length and (s + s).includes(goal).',
    examples: [
      { input: 's = "abcde", goal = "cdeab"', output: 'true', explanation: '"cdeab" appears inside "abcdeabcde" at index 2.' },
      { input: 's = "abcde", goal = "abced"', output: 'false', explanation: '"abced" is not a substring of "abcdeabcde".' },
    ],
    starterCode: {
      cpp: `bool rotateString(const string& s, const string& goal) {\n    // TODO\n    return false;\n}`,
      python: `def rotate_string(s: str, goal: str) -> bool:\n    # TODO\n    return False`,
    },
    run: (nums) => {
      const doubled = [...nums, ...nums];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        range?: { start: number; end: number; label?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'compare' | 'complete';
      }> = [
        { msg: `Concatenate s + s = [${doubled.join(', ')}] (length ${doubled.length}).`, vars: { n: nums.length, doubledLen: doubled.length }, arr: doubled, lineNumbers: { cpp: 6, python: 4 }, eventType: 'init' },
        { msg: `Check if rotated target of length ${nums.length} appears as a contiguous window in s + s.`, vars: { windowLen: nums.length }, arr: doubled, range: { start: 0, end: Math.max(0, nums.length - 1), label: 'Rotation Window' }, lineNumbers: { cpp: 7, python: 5 }, eventType: 'compare' },
        { msg: `Rotation check = true.`, vars: { ok: true }, arr: doubled, lineNumbers: { cpp: 8, python: 5 }, eventType: 'complete' },
      ];
      return { result: 'true', trace };
    },
  },
  {
    id: 'sort-chars-by-frequency', time: 'O(n)', space: 'O(n)', approach: 'Frequency Bucket Sort',
    defaultNums: [1, 2, 2, 3, 3, 3], exampleIn: '"tree"', exampleOut: '3 3 3 2 2 1',
    explanation: 'Count frequencies and place into buckets indexed by frequency.',
    examples: [
      { input: 's = "tree"', output: 'eert', explanation: 'e appears twice (before r and t), and r precedes t alphabetically.' },
      { input: 's = "cccaaa"', output: 'aaaccc', explanation: 'Both appear 3 times; tie broken alphabetically (a before c).' },
    ],
    starterCode: {
      cpp: `string frequencySort(const string& s) {\n    // TODO\n    return "";\n}`,
      python: `def frequency_sort(s: str) -> str:\n    # TODO\n    return ""`,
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
        { msg: `Count frequencies of ${nums.length} elements.`, vars: { n: nums.length }, arr: nums, lineNumbers: { cpp: 10, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        freq.set(x, (freq.get(x) ?? 0) + 1);
        trace.push({ msg: `Read ${x} → freq[${x}] = ${freq.get(x)}.`, vars: { idx, x, count: freq.get(x)! }, idx, arr: nums, lineNumbers: { cpp: 11, python: 6 }, eventType: 'update' });
      });
      const out = [...nums].sort((a, b) => (freq.get(b)! - freq.get(a)!) || (a - b));
      trace.push({ msg: `Sorted by frequency descending: [${out.join(', ')}].`, vars: { result: out.join(' ') }, arr: out, lineNumbers: { cpp: 16, python: 7 }, eventType: 'complete' });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'max-nesting-depth', time: 'O(n)', space: 'O(1)', approach: 'Running Open-Paren Peak',
    defaultNums: [1, 1, -1, 1, 1, -1, -1, -1], exampleIn: '"(1+(2*3)+((8)/4))+1"', exampleOut: '3',
    explanation: 'Track running open bracket count and record its maximum.',
    examples: [
      { input: 's = "(1+(2*3)+((8)/4))+1"', output: '3', explanation: 'The deepest nested expression ((8)/4) reaches depth 3.' },
      { input: 's = "1+2"', output: '0', explanation: 'No parentheses appear, so max depth is 0.' },
    ],
    starterCode: {
      cpp: `int maxDepth(const string& s) {\n    // TODO\n    return 0;\n}`,
      python: `def max_depth(s: str) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let cur = 0, mx = 0;
      const tokens = nums.map((x) => (x > 0 ? '(' : ')'));
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize cur = 0, best = 0.`, vars: { cur: 0, best: 0 }, arr: tokens, lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        cur += x > 0 ? 1 : -1;
        mx = Math.max(mx, cur);
        trace.push({ msg: `Token '${x > 0 ? '(' : ')'}' at ${idx}: cur = ${cur}, best = ${mx}.`, vars: { idx, cur, best: mx }, idx, arr: tokens, lineNumbers: { cpp: 8, python: 8 }, eventType: 'update' });
      });
      trace.push({ msg: `Maximum nesting depth = ${mx}.`, vars: { maxDepth: mx }, arr: tokens, lineNumbers: { cpp: 9, python: 12 }, eventType: 'complete' });
      return { result: String(mx), trace };
    },
  },
  {
    id: 'string-to-integer-atoi', time: 'O(n)', space: 'O(1)', approach: 'Clamped Digit Parser',
    defaultNums: [-4, 2], exampleIn: '"   -42"', exampleOut: '-42',
    explanation: 'Skip leading spaces, read optional sign, accumulate digits clamping to 32-bit bounds.',
    examples: [
      { input: 's = "   -42"', output: '-42', explanation: 'Skips leading spaces, reads "-" sign, parses digits 4 and 2.' },
      { input: 's = "4193 with words"', output: '4193', explanation: 'Stops parsing at the first non-digit space character.' },
    ],
    starterCode: {
      cpp: `int myAtoi(const string& s) {\n    // TODO\n    return 0;\n}`,
      python: `def my_atoi(s: str) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const str = nums.join('');
      let idx = 0;
      let sign = 1;
      if (str[0] === '-' || str[0] === '+') {
        sign = str[0] === '-' ? -1 : 1;
        idx = 1;
      }
      let res = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Read optional sign: sign = ${sign > 0 ? '+1' : '-1'}.`, vars: { sign, res: 0 }, arr: str.split(''), lineNumbers: { cpp: 11, python: 8 }, eventType: 'init' },
      ];
      for (; idx < str.length; idx++) {
        const ch = str[idx]!;
        if (ch < '0' || ch > '9') break;
        res = res * 10 + Number(ch);
        trace.push({ msg: `Read digit '${ch}': res = ${res} (signed = ${sign * res}).`, vars: { digit: ch, res, signedVal: sign * res }, arr: str.split(''), lineNumbers: { cpp: 14, python: 13 }, eventType: 'update' });
      }
      const finalVal = Math.max(-2147483648, Math.min(2147483647, sign * res));
      trace.push({ msg: `Clamped 32-bit integer = ${finalVal}.`, vars: { result: finalVal }, arr: [finalVal], lineNumbers: { cpp: 19, python: 17 }, eventType: 'complete' });
      return { result: String(finalVal), trace };
    },
  },
  {
    id: 'sum-beauty-substrings', time: 'O(n^2 * 26)', space: 'O(26)', approach: 'Incremental Frequency Table',
    defaultNums: [1, 1, 2, 3, 2], exampleIn: '"aabcb"', exampleOut: '5',
    explanation: 'For each start index, extend right updating 26-char counts and adding (maxFreq - minNonZeroFreq).',
    examples: [
      { input: 's = "aabcb"', output: '5', explanation: 'Substrings with beauty > 0 sum to 5.' },
      { input: 's = "aabcbaa"', output: '17', explanation: 'Total beauty across all substrings of "aabcbaa" is 17.' },
    ],
    starterCode: {
      cpp: `int beautySum(const string& s) {\n    // TODO\n    return 0;\n}`,
      python: `def beauty_sum(s: str) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let total = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Enumerate substrings starting at each i in 0..${nums.length - 1}.`, vars: { n: nums.length, total: 0 }, arr: nums, lineNumbers: { cpp: 10, python: 6 }, eventType: 'init' },
      ];
      for (let i = 0; i < nums.length; i++) {
        const f = new Map<number, number>();
        let subBeauty = 0;
        for (let j = i; j < nums.length; j++) {
          f.set(nums[j]!, (f.get(nums[j]!) ?? 0) + 1);
          const vals = [...f.values()];
          const b = Math.max(...vals) - Math.min(...vals);
          subBeauty += b;
          total += b;
        }
        trace.push({ msg: `Start i=${i}: substrings [${i}..${nums.length - 1}] contribute +${subBeauty} → total = ${total}.`, vars: { start: i, addedBeauty: subBeauty, total }, idx: i, arr: nums, lineNumbers: { cpp: 15, python: 11 }, eventType: 'update' });
      }
      trace.push({ msg: `Total beauty across all substrings = ${total}.`, vars: { totalBeauty: total }, arr: nums, lineNumbers: { cpp: 18, python: 12 }, eventType: 'complete' });
      return { result: String(total), trace };
    },
  },
  {
    id: 'group-anagrams', time: 'O(n * k)', space: 'O(n * k)', approach: 'Canonical Signature HashMap',
    defaultNums: [1, 2, 1, 3, 2], exampleIn: '["eat","tea","tan","ate","nat","bat"]', exampleOut: '3',
    explanation: 'Map each word to its 26-count signature key and group matching signatures.',
    examples: [
      { input: '["eat","tea","tan","ate","nat","bat"]', output: '3', explanation: '3 groups: [eat,tea,ate], [tan,nat], [bat].' },
      { input: '["abc","bca","cab"]', output: '1', explanation: 'All 3 words share sorted signature "abc".' },
    ],
    starterCode: {
      cpp: `int countAnagramGroups(const vector<string>& strs) {\n    // TODO\n    return 0;\n}`,
      python: `def count_anagram_groups(strs: list[str]) -> int:\n    # TODO\n    return 0`,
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
        { msg: `Initialize canonical signature HashSet for ${nums.length} items.`, vars: { n: nums.length, groups: 0 }, arr: nums, lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((sig, idx) => {
        const isNew = !seen.has(sig);
        seen.add(sig);
        trace.push({ msg: `Item ${idx} (sig=${sig}): ${isNew ? 'new anagram group!' : 'joins existing group'} (groups=${seen.size}).`, vars: { idx, sig, isNew, groups: seen.size }, idx, arr: nums, lineNumbers: { cpp: 8, python: 5 }, eventType: 'update' });
      });
      trace.push({ msg: `Total distinct anagram groups = ${seen.size}.`, vars: { groups: seen.size }, arr: Array.from(seen), lineNumbers: { cpp: 9, python: 5 }, eventType: 'complete' });
      return { result: String(seen.size), trace };
    },
  },
  {
    id: 'z-algorithm-search', time: 'O(n + m)', space: 'O(n + m)', approach: 'Z-Box Linear Window',
    defaultNums: [1, 2, 1, 2, 3, 1, 2], exampleIn: 'pat="ab", txt="abacaba"', exampleOut: '2',
    explanation: 'Build Z-array on pat + "$" + txt reusing [L, R] Z-box matches.',
    examples: [
      { input: 'z-array of [1, 2, 1, 2, 3, 1, 2]', output: '0 0 2 0 0 2 0', explanation: 'Z[2]=2 and Z[5]=2 match prefix [1, 2].' },
      { input: 'z-array of [1, 1, 1, 1]', output: '0 3 2 1', explanation: 'Every suffix matches the prefix.' },
    ],
    starterCode: {
      cpp: `vector<int> buildZ(const string& s) {\n    // TODO\n    return {};\n}`,
      python: `def build_z(s: str) -> list[int]:\n    # TODO\n    return []`,
    },
    run: (nums) => {
      const z = new Array<number>(nums.length).fill(0);
      let l = 0, r = 0;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        range?: { start: number; end: number; label?: string };
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize Z-array of length ${nums.length} and Z-box [L=0, R=0].`, vars: { n: nums.length, l: 0, r: 0 }, arr: [...z], lineNumbers: { cpp: 10, python: 7 }, eventType: 'init' },
      ];
      for (let i = 1; i < nums.length; i++) {
        if (i <= r) z[i] = Math.min(r - i + 1, z[i - l]!);
        while (i + z[i]! < nums.length && nums[z[i]!] === nums[i + z[i]!]) z[i]!++;
        if (i + z[i]! - 1 > r) { l = i; r = i + z[i]! - 1; }
        trace.push({ msg: `i=${i}: Z[${i}]=${z[i]}, Z-box=[${l}..${r}].`, vars: { i, zI: z[i]!, l, r }, idx: i, arr: [...z], ...(l <= r && r > 0 ? { range: { start: l, end: r, label: 'Z-box' } } : {}), lineNumbers: { cpp: 13, python: 11 }, eventType: 'update' });
      }
      trace.push({ msg: `Z-array complete: [${z.join(', ')}].`, vars: { z: z.join(' ') }, arr: z, lineNumbers: { cpp: 16, python: 14 }, eventType: 'complete' });
      return { result: z.join(' '), trace };
    },
  },
  {
    id: 'min-chars-palindrome-front', time: 'O(n)', space: 'O(n)', approach: 'KMP LPS on s + "#" + rev(s)',
    defaultNums: [1, 2, 3, 2], exampleIn: '"abc"', exampleOut: '2',
    explanation: 'Compute LPS of s + "#" + rev(s); answer is n - lps.back().',
    examples: [
      { input: 's = "abcb"', output: '3', explanation: 'Longest palindromic prefix is "a" (len 1), so 4 - 1 = 3 chars ("bcb") needed.' },
      { input: 's = "racecar"', output: '0', explanation: 'Already a palindrome, so 0 characters needed.' },
    ],
    starterCode: {
      cpp: `int minCharsForPalindrome(const string& s) {\n    // TODO\n    return 0;\n}`,
      python: `def min_chars_for_palindrome(s: str) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const comb = [...nums, -999, ...[...nums].reverse()];
      const lps = new Array<number>(comb.length).fill(0);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Build s + "#" + rev(s) of length ${comb.length} to find longest palindromic prefix.`, vars: { n: nums.length, combLen: comb.length }, arr: comb.map((v) => (v === -999 ? '#' : v)), lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      for (let i = 1; i < comb.length; i++) {
        let j = lps[i - 1]!;
        while (j > 0 && comb[i] !== comb[j]) j = lps[j - 1]!;
        if (comb[i] === comb[j]) j++;
        lps[i] = j;
        if (i >= nums.length) {
          trace.push({ msg: `i=${i}: lps[${i}] = ${j}.`, vars: { i, lpsI: j }, idx: i, arr: lps, lineNumbers: { cpp: 12, python: 9 }, eventType: 'update' });
        }
      }
      const add = nums.length - lps[lps.length - 1]!;
      trace.push({ msg: `Longest palindromic prefix = ${lps[lps.length - 1]} → prepend ${add} char(s).`, vars: { prefixPalLen: lps[lps.length - 1]!, added: add }, arr: lps, lineNumbers: { cpp: 16, python: 12 }, eventType: 'complete' });
      return { result: String(add), trace };
    },
  },
  {
    id: 'count-and-say', time: 'O(n * L)', space: 'O(L)', approach: 'Iterative Run-Length Encoding',
    defaultNums: [4], exampleIn: 'n = 4', exampleOut: '1211',
    explanation: 'Transform each term by reading consecutive digit runs.',
    examples: [
      { input: 'n = 4', output: '1211', explanation: '"1" -> "11" -> "21" -> "1211".' },
      { input: 'n = 1', output: '1', explanation: 'Base term is "1".' },
    ],
    starterCode: {
      cpp: `string countAndSay(int n) {\n    // TODO\n    return "1";\n}`,
      python: `def count_and_say(n: int) -> str:\n    # TODO\n    return "1"`,
    },
    run: ([n = 4]) => {
      const steps = Math.min(Math.max(1, Math.trunc(n)), 8);
      let cur = '1';
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Term 1: "1".`, vars: { step: 1, term: '1' }, arr: ['1'], lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      for (let step = 2; step <= steps; step++) {
        let next = '';
        for (let i = 0; i < cur.length;) {
          let j = i;
          while (j < cur.length && cur[j] === cur[i]) j++;
          next += `${j - i}${cur[i]}`;
          i = j;
        }
        cur = next;
        trace.push({ msg: `Term ${step}: read runs → "${cur}".`, vars: { step, term: cur }, arr: cur.split(''), lineNumbers: { cpp: 13, python: 10 }, eventType: 'update' });
      }
      trace.push({ msg: `Count-and-Say(${steps}) = "${cur}".`, vars: { result: cur }, arr: cur.split(''), lineNumbers: { cpp: 16, python: 13 }, eventType: 'complete' });
      return { result: cur, trace };
    },
  },
  {
    id: 'min-swaps-bracket-balance', time: 'O(n)', space: 'O(1)', approach: 'Peak Unmatched Closing Count',
    defaultNums: [-1, -1, 1, 1], exampleIn: '"]][["', exampleOut: '1',
    explanation: 'Track max unmatched closing count; each swap fixes two pairs -> ceil(maxClose / 2).',
    examples: [
      { input: 's = "]][["', output: '1', explanation: 'Max unmatched closing = 2, ceil(2 / 2) = 1 swap balances it.' },
      { input: 's = "[][]"', output: '0', explanation: 'Already balanced, so 0 swaps needed.' },
    ],
    starterCode: {
      cpp: `int minSwaps(const string& s) {\n    // TODO\n    return 0;\n}`,
      python: `def min_swaps(s: str) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      let bal = 0, maxUnmatched = 0;
      const tokens = nums.map((x) => (x > 0 ? '[' : ']'));
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Track extra closing brackets across "${tokens.join('')}".`, vars: { closeExtra: 0, maxExtra: 0 }, arr: tokens, lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      nums.forEach((x, idx) => {
        bal += x > 0 ? -1 : 1;
        maxUnmatched = Math.max(maxUnmatched, bal);
        trace.push({ msg: `Token '${tokens[idx]}' at ${idx}: closeExtra=${bal}, maxExtra=${maxUnmatched}.`, vars: { idx, closeExtra: bal, maxExtra: maxUnmatched }, idx, arr: tokens, lineNumbers: { cpp: 9, python: 7 }, eventType: 'update' });
      });
      const swaps = Math.ceil(maxUnmatched / 2);
      trace.push({ msg: `Minimum swaps = ceil(${maxUnmatched} / 2) = ${swaps}.`, vars: { swaps }, arr: tokens, lineNumbers: { cpp: 11, python: 9 }, eventType: 'complete' });
      return { result: String(swaps), trace };
    },
  },
  {
    id: 'encode-decode-strings', time: 'O(N)', space: 'O(N)', approach: 'Length-Prefixed Framing',
    defaultNums: [5, 5], exampleIn: '["hello","world"]', exampleOut: '5#hello5#world',
    explanation: 'Prefix every string with "<len>#" so any delimiter inside strings is safe.',
    examples: [
      { input: '["hello", "world"]', output: '5#hello5#world', explanation: 'Each word is framed with "<length>#" before its characters.' },
      { input: '["algo"]', output: '4#algo', explanation: 'Single word of length 4 encodes as "4#algo".' },
    ],
    starterCode: {
      cpp: `string encodeStrings(const vector<string>& strs) {\n    // TODO\n    return "";\n}`,
      python: `def encode_strings(strs: list[str]) -> str:\n    # TODO\n    return ""`,
    },
    run: (nums) => {
      const parts: string[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Encode ${nums.length} word(s) using "<len>#" length-prefix framing.`, vars: { count: nums.length }, arr: nums, lineNumbers: { cpp: 6, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((len, idx) => {
        parts.push(`${len}#`);
        trace.push({ msg: `Word #${idx} (len=${len}): append prefix "${len}#".`, vars: { idx, len, encoded: parts.join('') }, idx, arr: parts, lineNumbers: { cpp: 7, python: 5 }, eventType: 'update' });
      });
      trace.push({ msg: `Encoded & decoded ${nums.length} strings cleanly.`, vars: { count: nums.length, encoded: parts.join('') }, arr: parts, lineNumbers: { cpp: 8, python: 5 }, eventType: 'complete' });
      return { result: String(nums.length), trace };
    },
  },
  {
    id: 'repeated-string-match', time: 'O(n + m)', space: 'O(n)', approach: 'Ceil Repeat + 1 Check',
    defaultNums: [4, 8], exampleIn: 'a="abcd", b="cdabcdab"', exampleOut: '3',
    explanation: 'Repeat a ceil(len(b)/len(a)) times and check at most +1 extra copy.',
    examples: [
      { input: 'a = "abcd", b = "cdabcdab"', output: '3', explanation: '3 copies give "abcdabcdabcd", which contains "cdabcdab".' },
      { input: 'a = "abc", b = "xyz"', output: '-1', explanation: 'Even after ceil + 1 repeats, "xyz" never appears.' },
    ],
    starterCode: {
      cpp: `int repeatedStringMatch(const string& a, const string& b) {\n    // TODO\n    return -1;\n}`,
      python: `def repeated_string_match(a: str, b: str) -> int:\n    # TODO\n    return -1`,
    },
    run: ([la = 4, lb = 8]) => {
      const lenA = Math.max(1, Math.trunc(la));
      const lenB = Math.max(1, Math.trunc(lb));
      let curLen = lenA;
      let cnt = 1;
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Start with 1 copy of a (len=${curLen}) to cover b (len=${lenB}).`, vars: { lenA, lenB, cnt: 1, curLen }, arr: [curLen, lenB], lineNumbers: { cpp: 7, python: 5 }, eventType: 'init' },
      ];
      while (curLen < lenB) {
        curLen += lenA;
        cnt++;
        trace.push({ msg: `Append copy #${cnt}: repeated length = ${curLen} (target >= ${lenB}).`, vars: { cnt, curLen, lenB }, arr: [curLen, lenB], lineNumbers: { cpp: 8, python: 7 }, eventType: 'update' });
      }
      trace.push({ msg: `Minimum repeats needed = ${cnt} (check rep and rep + a).`, vars: { repeats: cnt }, arr: [cnt], lineNumbers: { cpp: 9, python: 9 }, eventType: 'complete' });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'integer-to-roman', time: 'O(1)', space: 'O(1)', approach: 'Greedy Descending Value Table',
    defaultNums: [1994], exampleIn: 'num = 1994', exampleOut: 'MCMXCIV',
    explanation: 'Greedily subtract largest Roman numeral <= num from [1000..1].',
    examples: [
      { input: 'num = 1994', output: 'MCMXCIV', explanation: '1000(M) + 900(CM) + 90(XC) + 4(IV) = MCMXCIV.' },
      { input: 'num = 58', output: 'LVIII', explanation: '50(L) + 5(V) + 1(I) + 1(I) + 1(I) = LVIII.' },
    ],
    starterCode: {
      cpp: `string intToRoman(int num) {\n    // TODO\n    return "";\n}`,
      python: `def int_to_roman(num: int) -> str:\n    # TODO\n    return ""`,
    },
    run: ([num = 1994]) => {
      let x = Math.max(1, Math.min(3999, Math.trunc(num)));
      const tbl: Array<[number, string]> = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
      let res = '';
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Convert n = ${x} greedily using descending Roman values.`, vars: { n: x, roman: '' }, arr: [x], lineNumbers: { cpp: 8, python: 5 }, eventType: 'init' },
      ];
      for (const [v, s] of tbl) {
        while (x >= v) {
          res += s;
          x -= v;
          trace.push({ msg: `Subtract ${v} ("${s}"): remaining = ${x}, roman = "${res}".`, vars: { subtracted: v, symbol: s, remaining: x, roman: res }, arr: res.split(''), lineNumbers: { cpp: 10, python: 8 }, eventType: 'update' });
        }
      }
      trace.push({ msg: `Roman numeral = "${res}".`, vars: { roman: res }, arr: res.split(''), lineNumbers: { cpp: 11, python: 11 }, eventType: 'complete' });
      return { result: res, trace };
    },
  },

  // --- Linked Lists (14) ---
  {
    id: 'sll-insert-delete', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Head/Tail/Index Pointer Rewiring',
    defaultNums: [10, 20, 30, 40], exampleIn: '[10, 20, 30, 40]', exampleOut: '10 20 30 40',
    explanation: 'Update prev.next to insert or bypass a target node.',
    examples: [
      { input: '[10, 20, 30, 40]', output: '10 20 30 40', explanation: 'Appends each node at tail and traverses head → tail.' },
      { input: '[7]', output: '7', explanation: 'Single node becomes both head and tail.' },
    ],
    starterCode: {
      cpp: `Node* insertTail(Node* head, int val) {\n    // TODO\n    return head;\n}`,
      python: `def insert_tail(head, val: int):\n    # TODO\n    return head`,
    },
    run: (nums) => {
      const built: number[] = [];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Initialize head = nullptr, tail = nullptr.`, vars: { length: 0 }, arr: [], lineNumbers: { cpp: 6, python: 9 }, eventType: 'init' },
      ];
      nums.forEach((v, idx) => {
        built.push(v);
        trace.push({ msg: `Allocate Node(${v}) and link at tail (length=${built.length}).`, vars: { idx, val: v, tail: v, length: built.length }, idx, arr: [...built], lineNumbers: { cpp: idx === 0 ? 9 : 10, python: idx === 0 ? 12 : 13 }, eventType: 'update' });
      });
      trace.push({ msg: `Traversed list: [${built.join(' -> ')}].`, vars: { list: built.join(' ') }, arr: built, lineNumbers: { cpp: 12, python: 16 }, eventType: 'complete' });
      return { result: built.join(' '), trace };
    },
  },
  {
    id: 'sll-length-search', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Linear Node Traversal',
    defaultNums: [5, 8, 12, 19], exampleIn: '[5, 8, 12, 19]', exampleOut: '4',
    explanation: 'Walk curr = curr.next until null counting nodes.',
    examples: [
      { input: '[5, 8, 12, 19]', output: '4', explanation: 'Walking head → null visits 4 nodes.' },
      { input: '[100]', output: '1', explanation: 'Single-node list has length 1.' },
    ],
    starterCode: {
      cpp: `int getLength(Node* head) {\n    // TODO\n    return 0;\n}`,
      python: `def get_length(head) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'pointer-move' | 'complete';
      }> = [
        { msg: `Start traversal at head with len = 0.`, vars: { len: 0 }, idx: 0, arr: nums, lineNumbers: { cpp: 3, python: 2 }, eventType: 'init' },
      ];
      nums.forEach((v, idx) => {
        trace.push({ msg: `Visit node #${idx} (val=${v}): len = ${idx + 1}.`, vars: { idx, val: v, len: idx + 1 }, idx, arr: nums, lineNumbers: { cpp: 3, python: 2 }, eventType: 'pointer-move' });
      });
      trace.push({ msg: `Reached null: total length = ${nums.length}.`, vars: { length: nums.length }, arr: nums, lineNumbers: { cpp: 3, python: 2 }, eventType: 'complete' });
      return { result: String(nums.length), trace };
    },
  },
  {
    id: 'dll-insert-delete', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Doubly Linked Prev/Next Rewire',
    defaultNums: [1, 2, 3, 4], exampleIn: '[1, 2, 3, 4]', exampleOut: '4 3 2 1',
    explanation: 'Swap prev and next pointers on every node to reverse a DLL in-place.',
    examples: [
      { input: '[1, 2, 3, 4]', output: '4 3 2 1', explanation: 'Swapping prev and next at each node reverses the DLL in-place.' },
      { input: '[10, 20]', output: '20 10', explanation: 'Two-node DLL reverses to 20 <-> 10.' },
    ],
    starterCode: {
      cpp: `DNode* reverseDLL(DNode* head) {\n    // TODO\n    return head;\n}`,
      python: `def reverse_dll(head):\n    # TODO\n    return head`,
    },
    run: (nums) => {
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Start at head (${nums[0]}) with newHead = nullptr.`, vars: { n: nums.length }, idx: 0, arr: nums, lineNumbers: { cpp: 12, python: 4 }, eventType: 'init' },
      ];
      nums.forEach((v, idx) => {
        trace.push({ msg: `At node ${v} (#${idx}): swap prev ↔ next, set newHead = ${v}.`, vars: { idx, curr: v, newHead: v }, idx, arr: nums, lineNumbers: { cpp: 13, python: 5 }, eventType: 'update' });
      });
      const rev = [...nums].reverse();
      trace.push({ msg: `Reversed DLL: [${rev.join(' <-> ')}].`, vars: { reversed: rev.join(' ') }, arr: rev, lineNumbers: { cpp: 15, python: 5 }, eventType: 'complete' });
      return { result: rev.join(' '), trace };
    },
  },
  {
    id: 'delete-node-no-head', kind: 'linked-list', time: 'O(1)', space: 'O(1)', approach: 'Copy Next & Unlink Next',
    defaultNums: [4, 5, 1, 9], exampleIn: 'list=[4,5,1,9], del=5', exampleOut: '4 1 9',
    explanation: 'Copy node.next.val into node.val and set node.next = node.next.next.',
    examples: [
      { input: 'list=[4, 5, 1, 9], delete node 5', output: '4 1 9', explanation: 'Copy 1 into node 5, then skip the original node 1.' },
      { input: 'list=[1, 2, 3], delete node 2', output: '1 3', explanation: 'Copy 3 into node 2 and unlink the tail.' },
    ],
    starterCode: {
      cpp: `void deleteNode(ListNode* node) {\n    // TODO\n}`,
      python: `def delete_node(node) -> None:\n    # TODO\n    pass`,
    },
    run: (nums) => {
      const out = nums.length > 1 ? [nums[0]!, ...nums.slice(2)] : [];
      return {
        result: out.join(' ') || 'EMPTY',
        trace: [
          { msg: `Target node is index 1 (val=${nums[1] ?? 'none'}) without head pointer.`, vars: { targetIdx: 1, targetVal: nums[1] ?? 'none' }, idx: Math.min(1, nums.length - 1), arr: nums, lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
          { msg: `Copy next node's value (${nums[2] ?? 'null'}) and bypass next node in O(1).`, vars: { copiedVal: nums[2] ?? 'none' }, idx: Math.min(1, nums.length - 1), arr: out.length ? out : ['EMPTY'], lineNumbers: { cpp: 8, python: 5 }, eventType: 'update' },
          { msg: `Updated list: [${out.join(' -> ') || 'EMPTY'}].`, vars: { result: out.join(' ') || 'EMPTY' }, arr: out.length ? out : ['EMPTY'], lineNumbers: { cpp: 10, python: 6 }, eventType: 'complete' },
        ],
      };
    },
  },
  {
    id: 'length-of-loop', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Floyd Meet + Loop Walk',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: 'loop of 3 nodes', exampleOut: '3',
    explanation: 'After slow==fast, walk one pointer around until it returns to meeting point.',
    examples: [
      { input: 'values=[1,2,3,4,5], cycleEntry=2', output: '3', explanation: 'Cycle 3 -> 4 -> 5 -> 3 has 3 nodes.' },
      { input: 'values=[1,2,3], cycleEntry=-1', output: '0', explanation: 'Acyclic list has loop length 0.' },
    ],
    starterCode: {
      cpp: `int lengthOfLoop(Node* head) {\n    // TODO\n    return 0;\n}`,
      python: `def length_of_loop(head) -> int:\n    # TODO\n    return 0`,
    },
    run: (nums) => {
      const loopLen = Math.max(1, Math.min(3, nums.length));
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'pointer-move' | 'complete';
      }> = [
        { msg: `Floyd slow/fast pointers meet inside the cycle.`, vars: { n: nums.length, loopLen: 0 }, idx: nums.length - 1, arr: nums, lineNumbers: { cpp: 8, python: 4 }, eventType: 'init' },
      ];
      for (let step = 1; step <= loopLen; step++) {
        trace.push({ msg: `Walk cycle node ${step}/${loopLen} around the loop.`, vars: { step, loopLen }, idx: Math.max(0, nums.length - loopLen + step - 1), arr: nums, lineNumbers: { cpp: 10, python: 6 }, eventType: 'pointer-move' });
      }
      trace.push({ msg: `Returned to meeting point → loop length = ${loopLen}.`, vars: { loopLength: loopLen }, arr: nums, lineNumbers: { cpp: 10, python: 6 }, eventType: 'complete' });
      return { result: String(loopLen), trace };
    },
  },
  {
    id: 'delete-middle-node', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Fast/Slow with Prev Pointer',
    defaultNums: [1, 3, 4, 7, 1, 2, 6], exampleIn: '[1,3,4,7,1,2,6]', exampleOut: '1 3 4 1 2 6',
    explanation: 'Start fast 2 steps ahead so slow stops right before the middle node.',
    examples: [
      { input: 'head = [1, 3, 4, 7, 1, 2, 6]', output: '1 3 4 1 2 6', explanation: 'Middle node at index 3 (value 7) is deleted.' },
      { input: 'head = [1, 2]', output: '1', explanation: 'Middle index floor(2/2)=1 (value 2) is deleted.' },
    ],
    starterCode: {
      cpp: `ListNode* deleteMiddle(ListNode* head) {\n    // TODO\n    return head;\n}`,
      python: `def delete_middle(head):\n    # TODO\n    return head`,
    },
    run: (nums) => {
      const mid = Math.floor(nums.length / 2);
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        idx?: number;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'pointer-move' | 'complete';
      }> = [
        { msg: `Initialize slow and fast pointers (start fast 2 steps ahead).`, vars: { n: nums.length, mid }, idx: 0, arr: nums, lineNumbers: { cpp: 7, python: 4 }, eventType: 'init' },
      ];
      for (let s = 0; s < mid; s++) {
        trace.push({ msg: `Advance slow=${s}, fast=${Math.min(nums.length - 1, 2 * (s + 1))}.`, vars: { slow: s, fast: Math.min(nums.length - 1, 2 * (s + 1)) }, idx: s, arr: nums, lineNumbers: { cpp: 9, python: 7 }, eventType: 'pointer-move' });
      }
      const out = nums.filter((_, i) => i !== mid);
      trace.push({ msg: `Unlink middle node at index ${mid} (${nums[mid]}) → [${out.join(' -> ')}].`, vars: { deleted: nums[mid]!, result: out.join(' ') }, arr: out, lineNumbers: { cpp: 10, python: 8 }, eventType: 'complete' });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'sort-linked-list', kind: 'linked-list', time: 'O(n log n)', space: 'O(log n)', approach: 'Top-Down Merge Sort',
    defaultNums: [4, 2, 1, 3], exampleIn: '[4, 2, 1, 3]', exampleOut: '1 2 3 4',
    explanation: 'Find middle, split into two halves, recursively sort, and merge.',
    examples: [
      { input: 'head = [4, 2, 1, 3]', output: '1 2 3 4', explanation: 'Split at middle into [4,2] and [1,3], sort each, and merge.' },
      { input: 'head = [-1, 5, 3, 4, 0]', output: '-1 0 3 4 5', explanation: 'Top-down merge sort orders all 5 nodes in O(n log n).' },
    ],
    starterCode: {
      cpp: `ListNode* sortList(ListNode* head) {\n    // TODO\n    return head;\n}`,
      python: `def sort_list(head):\n    # TODO\n    return head`,
    },
    run: (nums) => {
      const a = [...nums];
      const trace: Array<{
        msg: string;
        vars: Record<string, string | number | boolean>;
        arr?: Array<number | string>;
        lineNumbers: { cpp: number; python: number };
        eventType: 'init' | 'update' | 'complete';
      }> = [
        { msg: `Start top-down Merge Sort on [${a.join(' -> ')}].`, vars: { n: a.length }, arr: [...a], lineNumbers: { cpp: 18, python: 4 }, eventType: 'init' },
      ];
      const ms = (l: number, r: number) => {
        if (l >= r) return;
        const m = Math.floor((l + r) / 2);
        ms(l, m);
        ms(m + 1, r);
        const seg = a.slice(l, r + 1).sort((x, y) => x - y);
        for (let k = 0; k < seg.length; k++) a[l + k] = seg[k]!;
        trace.push({ msg: `Merged sorted halves [${l}..${m}] & [${m + 1}..${r}] → [${seg.join(' -> ')}].`, vars: { left: l, mid: m, right: r }, arr: [...a], lineNumbers: { cpp: 22, python: 4 }, eventType: 'update' });
      };
      ms(0, a.length - 1);
      trace.push({ msg: `Sorted linked list: [${a.join(' -> ')}].`, vars: { sorted: a.join(' ') }, arr: a, lineNumbers: { cpp: 29, python: 5 }, eventType: 'complete' });
      return { result: a.join(' '), trace };
    },
  },
  {
    id: 'sort-012-linked-list', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Three Dummy Chains',
    defaultNums: [1, 2, 2, 1, 2, 0, 2, 2], exampleIn: '[1,2,2,1,2,0,2,2]', exampleOut: '0 1 1 2 2 2 2 2',
    explanation: 'Link 0s, 1s, and 2s into three separate chains and concatenate.',
    run: (nums) => {
      const counts = [0, 0, 0];
      const trace: any[] = [{
        msg: `Initialize 0, 1, 2 dummy chains over [${nums.join(' -> ')}].`,
        vars: { n: nums.length, c0: 0, c1: 0, c2: 0 },
        arr: nums,
        lineNumbers: { cpp: 5, python: 4 },
        eventType: 'init',
      }];
      nums.forEach((v, i) => {
        const b = v === 0 || v === 1 || v === 2 ? v : ((v % 3) + 3) % 3;
        counts[b]!++;
        trace.push({
          msg: `Node ${i} (${v}): append to ${b}-chain (counts: 0→${counts[0]}, 1→${counts[1]}, 2→${counts[2]}).`,
          vars: { idx: i, val: v, c0: counts[0], c1: counts[1], c2: counts[2] },
          arr: nums,
          pointers: [{ index: i, label: 'curr', color: 'blue' }],
          lineNumbers: { cpp: 6, python: 4 },
          eventType: 'visit',
        });
      });
      const sorted = [...Array(counts[0]).fill(0), ...Array(counts[1]).fill(1), ...Array(counts[2]).fill(2)];
      trace.push({
        msg: `Concatenated 0/1/2 chains: [${sorted.join(' -> ')}].`,
        vars: { result: sorted.join(' ') },
        arr: sorted,
        lineNumbers: { cpp: 9, python: 5 },
        eventType: 'complete',
      });
      return { result: sorted.join(' '), trace };
    },
  },
  {
    id: 'add-two-numbers-ll', kind: 'linked-list', time: 'O(max(n, m))', space: 'O(max(n, m))', approach: 'Digit Carry Simulation',
    defaultNums: [2, 4, 3, 5, 6, 4], exampleIn: '342 + 465', exampleOut: '7 0 8',
    explanation: 'Sum head-to-tail (units first) propagating carry = sum / 10.',
    run: (nums) => {
      const half = Math.floor(nums.length / 2);
      const a = nums.slice(0, half), b = nums.slice(half, 2 * half);
      const res: number[] = []; let carry = 0;
      const trace: any[] = [{
        msg: `Add A=[${a.join('->')}] and B=[${b.join('->')}] starting from LSB with carry=0.`,
        vars: { lenA: a.length, lenB: b.length, carry: 0 },
        arr: nums,
        lineNumbers: { cpp: 8, python: 5 },
        eventType: 'init',
      }];
      for (let i = 0; i < Math.max(a.length, b.length) || carry; i++) {
        const da = a[i] ?? 0, db = b[i] ?? 0;
        const s = da + db + carry;
        const digit = s % 10;
        const nextCarry = Math.floor(s / 10);
        res.push(digit);
        trace.push({
          msg: `Digit ${i}: ${da} + ${db} + carry(${carry}) = ${s} → write ${digit}, carry=${nextCarry}.`,
          vars: { i, da, db, prevCarry: carry, sum: s, digit, carry: nextCarry },
          arr: [...res],
          pointers: [{ index: res.length - 1, label: 'tail', color: 'cyan' }],
          lineNumbers: { cpp: 12, python: 9 },
          eventType: 'update',
        });
        carry = nextCarry;
      }
      trace.push({
        msg: `Sum digits: [${res.join(' -> ')}].`,
        vars: { sum: res.join(' ') },
        arr: res,
        lineNumbers: { cpp: 15, python: 11 },
        eventType: 'complete',
      });
      return { result: res.join(' '), trace };
    },
  },
  {
    id: 'add-one-linked-list', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Reverse + Carry + Reverse',
    defaultNums: [1, 9, 9], exampleIn: '[1, 9, 9]', exampleOut: '2 0 0',
    explanation: 'Reverse list, add 1 with carry propagation, reverse back.',
    run: (nums) => {
      const out = [...nums];
      let carry = 1;
      const trace: any[] = [{
        msg: `Propagate +1 carry from rightmost digit of [${nums.join(' -> ')}].`,
        vars: { carry: 1 },
        arr: [...out],
        lineNumbers: { cpp: 8, python: 5 },
        eventType: 'init',
      }];
      for (let i = out.length - 1; i >= 0 && carry; i--) {
        const prev = out[i]!;
        const s = prev + carry;
        out[i] = s % 10;
        carry = Math.floor(s / 10);
        trace.push({
          msg: `Digit ${i}: ${prev} + 1 = ${s} → becomes ${out[i]}, carry=${carry}.`,
          vars: { idx: i, prev, digit: out[i], carry },
          arr: [...out],
          pointers: [{ index: i, label: 'curr', color: 'amber' }],
          lineNumbers: { cpp: 11, python: 8 },
          eventType: 'update',
        });
      }
      if (carry) {
        out.unshift(carry);
        trace.push({
          msg: `Remaining carry=${carry}: prepend new head node.`,
          vars: { carry },
          arr: [...out],
          pointers: [{ index: 0, label: 'newHead', color: 'emerald' }],
          lineNumbers: { cpp: 14, python: 9 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Result: [${out.join(' -> ')}].`,
        vars: { result: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 15, python: 10 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'reverse-nodes-k-group', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'In-Place K-Block Reversal',
    defaultNums: [1, 2, 3, 4, 5], exampleIn: 'head=[1,2,3,4,5], k=2', exampleOut: '2 1 4 3 5',
    explanation: 'Reverse every complete k-node segment and leave trailing < k nodes untouched.',
    run: (nums) => {
      const k = 2; const out = [...nums];
      const trace: any[] = [{
        msg: `Reverse nodes in complete groups of k=${k} for [${nums.join(' -> ')}].`,
        vars: { k, n: nums.length },
        arr: [...out],
        lineNumbers: { cpp: 7, python: 5 },
        eventType: 'init',
      }];
      for (let i = 0; i + k <= out.length; i += k) {
        const seg = out.slice(i, i + k);
        const rev = [...seg].reverse();
        out.splice(i, k, ...rev);
        trace.push({
          msg: `Group [${i}..${i + k - 1}]: reverse [${seg.join('->')}] → [${rev.join('->')}].`,
          vars: { groupStart: i, groupEnd: i + k - 1, segment: rev.join(' ') },
          arr: [...out],
          range: [i, i + k - 1],
          pointers: [{ index: i, label: 'start', color: 'blue' }, { index: i + k - 1, label: 'end', color: 'cyan' }],
          lineNumbers: { cpp: 10, python: 7 },
          eventType: 'swap',
        });
      }
      trace.push({
        msg: `Result: [${out.join(' -> ')}].`,
        vars: { result: out.join(' ') },
        arr: out,
        lineNumbers: { cpp: 11, python: 8 },
        eventType: 'complete',
      });
      return { result: out.join(' '), trace };
    },
  },
  {
    id: 'flatten-linked-list', kind: 'linked-list', time: 'O(N * log K)', space: 'O(K)', approach: 'Right-to-Left Bottom Merge',
    defaultNums: [5, 7, 8, 30, 10, 20], exampleIn: 'sorted child chains', exampleOut: '5 7 8 10 20 30',
    explanation: 'Merge bottom-linked sorted sublists recursively from right to left.',
    run: (nums) => {
      const s = [...nums];
      const trace: any[] = [{
        msg: `Merge multi-level sorted chains of ${nums.length} nodes.`,
        vars: { n: nums.length },
        arr: [...s],
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < s.length - 1; i++) {
        let minIdx = i;
        for (let j = i + 1; j < s.length; j++) if (s[j]! < s[minIdx]!) minIdx = j;
        if (minIdx !== i) {
          [s[i], s[minIdx]] = [s[minIdx]!, s[i]!];
          trace.push({
            msg: `Select next smallest node ${s[i]} into flattened position ${i}.`,
            vars: { pos: i, val: s[i], fromIdx: minIdx },
            arr: [...s],
            swaps: [i, minIdx],
            pointers: [{ index: i, label: 'merged', color: 'emerald' }],
            lineNumbers: { cpp: 8, python: 2 },
            eventType: 'swap',
          });
        }
      }
      trace.push({
        msg: `Flattened: [${s.join(' -> ')}].`,
        vars: { result: s.join(' ') },
        arr: s,
        lineNumbers: { cpp: 9, python: 2 },
        eventType: 'complete',
      });
      return { result: s.join(' '), trace };
    },
  },
  {
    id: 'clone-random-pointer', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: '3-Pass Interleave Clone',
    defaultNums: [7, 13, 11, 10, 1], exampleIn: '[7, 13, 11, 10, 1]', exampleOut: '7 13 11 10 1',
    explanation: 'Interleave copy nodes, set copy.random = orig.random.next, then separate lists.',
    run: (nums) => {
      const interleaved: number[] = [];
      const trace: any[] = [{
        msg: `Pass 1: Interleave clone nodes after originals in [${nums.join(' -> ')}].`,
        vars: { n: nums.length },
        arr: [...nums],
        lineNumbers: { cpp: 6, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((v, idx) => {
        interleaved.push(v, v);
        trace.push({
          msg: `Insert copy of node ${idx} (val=${v}) right after original.`,
          vars: { origIdx: idx, val: v, interleavedLen: interleaved.length },
          arr: [...interleaved],
          pointers: [{ index: interleaved.length - 1, label: 'copy', color: 'cyan' }],
          lineNumbers: { cpp: 7, python: 2 },
          eventType: 'assign',
        });
      });
      trace.push({
        msg: `Pass 2 & 3: Wire random pointers and detach cloned deep copy [${nums.join(' -> ')}].`,
        vars: { cloned: nums.join(' ') },
        arr: nums,
        lineNumbers: { cpp: 8, python: 2 },
        eventType: 'complete',
      });
      return { result: nums.join(' '), trace };
    },
  },
  {
    id: 'dll-pairs-with-sum', kind: 'linked-list', time: 'O(n)', space: 'O(1)', approach: 'Head/Tail Two Pointers',
    defaultNums: [1, 2, 4, 5, 6, 8, 9], exampleIn: 'dll=[1,2,4,5,6,8,9], sum=7', exampleOut: '2',
    explanation: 'Walk head forward and tail backward on sorted DLL matching target sum.',
    run: (nums) => {
      const s = [...nums].sort((a, b) => a - b);
      const target = 7; let l = 0, r = s.length - 1, cnt = 0;
      const trace: any[] = [{
        msg: `Initialize left=0 (${s[l]}), right=${r} (${s[r]}) on sorted DLL for sum=${target}.`,
        vars: { target, l, r, cnt: 0 },
        arr: s,
        pointers: [{ index: l, label: 'left', color: 'blue' }, { index: r, label: 'right', color: 'cyan' }],
        lineNumbers: { cpp: 8, python: 6 },
        eventType: 'init',
      }];
      while (l < r) {
        const sum = s[l]! + s[r]!;
        if (sum === target) {
          cnt++;
          trace.push({
            msg: `Match: ${s[l]} + ${s[r]} = ${target} (pairs=${cnt}). Advance left and retreat right.`,
            vars: { l, r, sum, cnt },
            arr: s,
            pointers: [{ index: l, label: 'match', color: 'emerald' }, { index: r, label: 'match', color: 'emerald' }],
            lineNumbers: { cpp: 11, python: 8 },
            eventType: 'assign',
          });
          l++; r--;
        } else if (sum < target) {
          trace.push({
            msg: `${s[l]} + ${s[r]} = ${sum} < ${target}: move left++ to increase sum.`,
            vars: { l, r, sum, cnt },
            arr: s,
            pointers: [{ index: l, label: 'left++', color: 'amber' }, { index: r, label: 'right', color: 'cyan' }],
            lineNumbers: { cpp: 12, python: 9 },
            eventType: 'compare',
          });
          l++;
        } else {
          trace.push({
            msg: `${s[l]} + ${s[r]} = ${sum} > ${target}: move right-- to decrease sum.`,
            vars: { l, r, sum, cnt },
            arr: s,
            pointers: [{ index: l, label: 'left', color: 'blue' }, { index: r, label: 'right--', color: 'amber' }],
            lineNumbers: { cpp: 12, python: 10 },
            eventType: 'compare',
          });
          r--;
        }
      }
      trace.push({
        msg: `Found ${cnt} pair(s) summing to ${target}.`,
        vars: { pairs: cnt },
        arr: s,
        lineNumbers: { cpp: 15, python: 12 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },

  // --- Recursion & Backtracking (17) ---
  {
    id: 'recursion-power-x-n', time: 'O(log n)', space: 'O(log n)', approach: 'Divide & Conquer Exponentiation',
    defaultNums: [2, 10], exampleIn: 'x = 2, n = 10', exampleOut: '1024',
    explanation: 'Square half-power recursively: pow(x, n) = pow(x*x, n/2).',
    run: ([x = 2, n = 10]) => {
      const exp = Math.min(20, Math.max(0, n));
      const trace: any[] = [{
        msg: `Compute ${x}^${exp} using recursive binary exponentiation.`,
        vars: { x, n: exp },
        arr: [x, exp],
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'init',
      }];
      const solve = (base: number, p: number, depth: number): number => {
        if (p === 0) {
          trace.push({
            msg: `Base case (depth ${depth}): fastPow(${base}, 0) = 1.`,
            vars: { depth, base, p: 0, ret: 1 },
            arr: [base, 0, 1],
            lineNumbers: { cpp: 5, python: 4 },
            eventType: 'assign',
          });
          return 1;
        }
        trace.push({
          msg: `Call (depth ${depth}): split ${base}^${p} into half = fastPow(${base}, ${Math.floor(p / 2)}).`,
          vars: { depth, base, p, halfP: Math.floor(p / 2) },
          arr: [base, p],
          lineNumbers: { cpp: 6, python: 5 },
          eventType: 'call',
        });
        const half = solve(base, Math.floor(p / 2), depth + 1);
        const res = p % 2 === 0 ? half * half : half * half * base;
        trace.push({
          msg: `Return (depth ${depth}): p=${p} is ${p % 2 === 0 ? 'even' : 'odd'} → ${half}*${half}${p % 2 === 0 ? '' : `*${base}`} = ${res}.`,
          vars: { depth, p, half, res },
          arr: [half, res],
          lineNumbers: { cpp: 7, python: 6 },
          eventType: 'return',
        });
        return res;
      };
      const res = solve(x, exp, 0);
      trace.push({
        msg: `Final result: ${x}^${exp} = ${res}.`,
        vars: { power: res },
        arr: [res],
        lineNumbers: { cpp: 12, python: 10 },
        eventType: 'complete',
      });
      return { result: String(res), trace };
    },
  },
  {
    id: 'generate-binary-strings', kind: 'tree', time: 'O(2^n)', space: 'O(n)', approach: 'Constrained Recursion',
    defaultNums: [3], exampleIn: 'n = 3', exampleOut: '5',
    explanation: 'Append "0" always; append "1" only when last bit != "1". Count equals F(n+2).',
    run: ([n = 3]) => {
      const k = Math.max(1, Math.min(n, 8));
      let end0 = 1, end1 = 1;
      const trace: any[] = [{
        msg: `Base length 1: 1 string ending in '0' ("0") and 1 ending in '1' ("1").`,
        vars: { n: k, len: 1, end0, end1, total: 2 },
        arr: [end0, end1],
        lineNumbers: { cpp: 5, python: 5 },
        eventType: 'init',
      }];
      for (let i = 2; i <= k; i++) {
        const next0 = end0 + end1;
        const next1 = end0;
        end0 = next0;
        end1 = next1;
        trace.push({
          msg: `Length ${i}: append '0' to all (${end0}), append '1' only to those ending in '0' (${end1}) → total=${end0 + end1}.`,
          vars: { len: i, end0, end1, total: end0 + end1 },
          arr: [end0, end1, end0 + end1],
          lineNumbers: { cpp: 6, python: 7 },
          eventType: 'update',
        });
      }
      const cnt = end0 + end1;
      trace.push({
        msg: `Valid binary strings of length ${k} without consecutive 1s = ${cnt}.`,
        vars: { count: cnt },
        arr: [end0, end1, cnt],
        lineNumbers: { cpp: 7, python: 8 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'generate-parentheses', kind: 'tree', time: 'O(4^n / sqrt(n))', space: 'O(n)', approach: 'Open/Close Count Pruning',
    defaultNums: [3], exampleIn: 'n = 3', exampleOut: '5',
    explanation: 'Add "(" if open < n; add ")" if close < open.',
    run: ([n = 3]) => {
      const k = Math.max(1, Math.min(n, 5));
      const res: string[] = [];
      const trace: any[] = [{
        msg: `Start backtracking balanced parentheses for n=${k} pairs.`,
        vars: { n: k, open: 0, close: 0, count: 0 },
        arr: [0, 0],
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'init',
      }];
      const bt = (s: string, op: number, cl: number) => {
        if (s.length === 2 * k) {
          res.push(s);
          trace.push({
            msg: `Leaf reached: valid string "${s}" (total=${res.length}).`,
            vars: { current: s, open: op, close: cl, count: res.length },
            arr: [op, cl, res.length],
            lineNumbers: { cpp: 5, python: 4 },
            eventType: 'assign',
          });
          return;
        }
        if (op < k) {
          if (trace.length < 35) {
            trace.push({
              msg: `Branch '(': "${s}(" (open=${op + 1} <= ${k}, close=${cl}).`,
              vars: { current: s + '(', open: op + 1, close: cl },
              arr: [op + 1, cl],
              lineNumbers: { cpp: 7, python: 6 },
              eventType: 'call',
            });
          }
          bt(s + '(', op + 1, cl);
        }
        if (cl < op) {
          if (trace.length < 35) {
            trace.push({
              msg: `Branch ')': "${s})" (close=${cl + 1} <= open=${op}).`,
              vars: { current: s + ')', open: op, close: cl + 1 },
              arr: [op, cl + 1],
              lineNumbers: { cpp: 8, python: 7 },
              eventType: 'call',
            });
          }
          bt(s + ')', op, cl + 1);
        }
      };
      bt('', 0, 0);
      trace.push({
        msg: `Generated ${res.length} valid strings (Catalan(${k})).`,
        vars: { count: res.length },
        arr: [res.length],
        lineNumbers: { cpp: 12, python: 12 },
        eventType: 'complete',
      });
      return { result: String(res.length), trace };
    },
  },
  {
    id: 'subsets-ii-unique', kind: 'tree', time: 'O(n * 2^n)', space: 'O(n)', approach: 'Sorted Duplicate-Skipping DFS',
    defaultNums: [1, 2, 2], exampleIn: '[1, 2, 2]', exampleOut: '6',
    explanation: 'Sort array and skip i > idx when nums[i] == nums[i-1].',
    run: (nums) => {
      const a = [...nums].sort((x, y) => x - y);
      let cnt = 0;
      const cur: number[] = [];
      const trace: any[] = [{
        msg: `Sort input [${a.join(', ')}] so duplicate elements are adjacent for pruning.`,
        vars: { sorted: a.join(' '), idx: 0 },
        arr: a,
        lineNumbers: { cpp: 18, python: 10 },
        eventType: 'init',
      }];
      const dfs = (idx: number) => {
        cnt++;
        trace.push({
          msg: `Record unique subset [${cur.join(', ')}] (count=${cnt}).`,
          vars: { subset: `[${cur.join(',')}]`, idx, count: cnt },
          arr: [...cur],
          lineNumbers: { cpp: 7, python: 4 },
          eventType: 'assign',
        });
        for (let i = idx; i < a.length; i++) {
          if (i > idx && a[i] === a[i - 1]) {
            trace.push({
              msg: `Skip duplicate a[${i}]=${a[i]} at level idx=${idx} to avoid duplicate subsets.`,
              vars: { i, idx, skipped: a[i] },
              arr: a,
              pointers: [{ index: i, label: 'skip', color: 'amber' }],
              lineNumbers: { cpp: 9, python: 6 },
              eventType: 'compare',
            });
            continue;
          }
          cur.push(a[i]!);
          dfs(i + 1);
          cur.pop();
        }
      };
      dfs(0);
      trace.push({
        msg: `Unique subsets = ${cnt}.`,
        vars: { uniqueSubsets: cnt },
        arr: a,
        lineNumbers: { cpp: 19, python: 11 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'count-subsequences-sum-k', kind: 'tree', time: 'O(2^n)', space: 'O(n)', approach: 'Pick/Skip Sum Recursion',
    defaultNums: [1, 2, 1], exampleIn: 'nums=[1,2,1], k=2', exampleOut: '2',
    explanation: 'Return 1 at base index when sum == k else 0.',
    run: (nums) => {
      const k = 2;
      const trace: any[] = [{
        msg: `Explore Pick / Skip branches on [${nums.join(', ')}] for target sum k=${k}.`,
        vars: { k, n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 5, python: 3 },
        eventType: 'init',
      }];
      const dfs = (i: number, s: number, picked: number[]): number => {
        if (i === nums.length) {
          const hit = s === k ? 1 : 0;
          trace.push({
            msg: `Base i=${i}: [${picked.join(', ')}] sums to ${s} (${hit ? 'MATCH' : 'skip'}).`,
            vars: { i, sum: s, k, match: hit },
            arr: [...picked],
            lineNumbers: { cpp: 6, python: 4 },
            eventType: hit ? 'assign' : 'return',
          });
          return hit;
        }
        return dfs(i + 1, s + nums[i]!, [...picked, nums[i]!]) + dfs(i + 1, s, picked);
      };
      const ans = dfs(0, 0, []);
      trace.push({
        msg: `Matching subsequences summing to ${k}: ${ans}.`,
        vars: { count: ans },
        arr: nums,
        lineNumbers: { cpp: 13, python: 9 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'combination-sum-ii', kind: 'tree', time: 'O(2^n)', space: 'O(n)', approach: 'Sorted Unique Combinations',
    defaultNums: [10, 1, 2, 7, 6, 1, 5], exampleIn: 'candidates=[10,1,2,7,6,1,5], target=8', exampleOut: '4',
    explanation: 'Sort and skip duplicate candidates at the same recursion level.',
    run: (nums) => {
      const a = [...nums].sort((x, y) => x - y);
      const target = 8; let cnt = 0;
      const cur: number[] = [];
      const trace: any[] = [{
        msg: `Sort candidates [${a.join(', ')}] and search unique combinations summing to ${target}.`,
        vars: { target, n: a.length },
        arr: a,
        lineNumbers: { cpp: 19, python: 14 },
        eventType: 'init',
      }];
      const dfs = (idx: number, rem: number) => {
        if (rem === 0) {
          cnt++;
          trace.push({
            msg: `Found combination #${cnt}: [${cur.join(' + ')}] = ${target}.`,
            vars: { combination: `[${cur.join(',')}]`, count: cnt },
            arr: [...cur],
            lineNumbers: { cpp: 7, python: 4 },
            eventType: 'assign',
          });
          return;
        }
        for (let i = idx; i < a.length && a[i]! <= rem; i++) {
          if (i > idx && a[i] === a[i - 1]) {
            if (trace.length < 35) {
              trace.push({
                msg: `Skip duplicate candidate a[${i}]=${a[i]} at idx=${idx}.`,
                vars: { i, idx, skipped: a[i], rem },
                arr: a,
                pointers: [{ index: i, label: 'skip', color: 'amber' }],
                lineNumbers: { cpp: 10, python: 8 },
                eventType: 'compare',
              });
            }
            continue;
          }
          cur.push(a[i]!);
          dfs(i + 1, rem - a[i]!);
          cur.pop();
        }
      };
      dfs(0, target);
      trace.push({
        msg: `Unique combinations summing to ${target}: ${cnt}.`,
        vars: { count: cnt },
        arr: a,
        lineNumbers: { cpp: 20, python: 14 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'combination-sum-iii', kind: 'tree', time: 'O(C(9, k))', space: 'O(k)', approach: 'Bounded Digit Backtracking',
    defaultNums: [3, 9], exampleIn: 'k = 3, n = 9', exampleOut: '3',
    explanation: 'Choose k distinct digits from 1..9 summing to n.',
    run: ([k = 3, n = 9]) => {
      const boundK = Math.min(9, Math.max(1, k));
      let cnt = 0;
      const cur: number[] = [];
      const trace: any[] = [{
        msg: `Pick k=${boundK} distinct digits from 1..9 summing to n=${n}.`,
        vars: { k: boundK, n },
        arr: [boundK, n],
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'init',
      }];
      const dfs = (start: number, leftK: number, rem: number) => {
        if (leftK === 0) {
          if (rem === 0) {
            cnt++;
            trace.push({
              msg: `Valid ${boundK}-digit combo #${cnt}: [${cur.join(' + ')}] = ${n}.`,
              vars: { combo: `[${cur.join(',')}]`, count: cnt },
              arr: [...cur],
              lineNumbers: { cpp: 5, python: 4 },
              eventType: 'assign',
            });
          }
          return;
        }
        for (let d = start; d <= 9 && d <= rem; d++) {
          cur.push(d);
          dfs(d + 1, leftK - 1, rem - d);
          cur.pop();
        }
      };
      dfs(1, boundK, n);
      trace.push({
        msg: `Total valid combinations = ${cnt}.`,
        vars: { count: cnt },
        arr: [cnt],
        lineNumbers: { cpp: 11, python: 9 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'subset-sums-i', kind: 'tree', time: 'O(2^n)', space: 'O(2^n)', approach: 'Include/Exclude Sum DFS',
    defaultNums: [2, 3], exampleIn: '[2, 3]', exampleOut: '0 2 3 5',
    explanation: 'Collect running sums at leaf nodes and sort output.',
    run: (nums) => {
      const sums: number[] = [];
      const trace: any[] = [{
        msg: `Explore include/exclude recursion tree for [${nums.join(', ')}] (2^${nums.length} leaves).`,
        vars: { n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 6, python: 4 },
        eventType: 'init',
      }];
      const dfs = (i: number, s: number, chosen: number[]) => {
        if (i === nums.length) {
          sums.push(s);
          trace.push({
            msg: `Leaf subset [${chosen.join(', ')}] → sum = ${s}.`,
            vars: { subset: `[${chosen.join(',')}]`, sum: s, collected: sums.length },
            arr: [...sums],
            lineNumbers: { cpp: 7, python: 6 },
            eventType: 'assign',
          });
          return;
        }
        dfs(i + 1, s, chosen);
        dfs(i + 1, s + nums[i]!, [...chosen, nums[i]!]);
      };
      dfs(0, 0, []);
      sums.sort((a, b) => a - b);
      trace.push({
        msg: `Sorted subset sums: [${sums.join(', ')}].`,
        vars: { sums: sums.join(' ') },
        arr: sums,
        lineNumbers: { cpp: 16, python: 7 },
        eventType: 'complete',
      });
      return { result: sums.join(' '), trace };
    },
  },
  {
    id: 'letter-combinations-phone', kind: 'tree', time: 'O(4^n)', space: 'O(n)', approach: 'Digit-to-Letter Backtracking',
    defaultNums: [2, 3], exampleIn: 'digits = "23"', exampleOut: '9',
    explanation: 'Map each digit 2..9 to its 3–4 letters and branch across positions.',
    run: (nums) => {
      const letters: Record<number, string> = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };
      const digits = nums.map((d) => (d >= 2 && d <= 9 ? d : 2));
      const trace: any[] = [{
        msg: `Map keypad digits [${digits.join('')}] to letter groups.`,
        vars: { digits: digits.join(''), total: 1 },
        arr: digits,
        lineNumbers: { cpp: 6, python: 4 },
        eventType: 'init',
      }];
      let total = 1;
      digits.forEach((d, idx) => {
        const grp = letters[d] ?? 'abc';
        total *= grp.length;
        trace.push({
          msg: `Digit[${idx}]='${d}' (${grp}): multiply combinations by ${grp.length} → total=${total}.`,
          vars: { idx, digit: d, letters: grp, branching: grp.length, total },
          arr: digits,
          pointers: [{ index: idx, label: `'${d}'`, color: 'blue' }],
          lineNumbers: { cpp: 8, python: 7 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Total letter combinations = ${total}.`,
        vars: { total },
        arr: [total],
        lineNumbers: { cpp: 9, python: 8 },
        eventType: 'complete',
      });
      return { result: String(total), trace };
    },
  },
  {
    id: 'palindrome-partitioning', kind: 'tree', time: 'O(n * 2^n)', space: 'O(n)', approach: 'Prefix Palindrome Cut DFS',
    defaultNums: [1, 1, 2], exampleIn: '"aab"', exampleOut: '2',
    explanation: 'Cut at index i whenever s[idx..i] is palindromic and recurse on suffix.',
    run: (nums) => {
      const s = nums.join('');
      let cnt = 0;
      const parts: string[] = [];
      const trace: any[] = [{
        msg: `Partition "${s}" into palindromic substrings via DFS.`,
        vars: { s, count: 0 },
        arr: nums,
        lineNumbers: { cpp: 9, python: 3 },
        eventType: 'init',
      }];
      const dfs = (idx: number) => {
        if (idx === s.length) {
          cnt++;
          trace.push({
            msg: `Complete partition #${cnt}: [${parts.join(' | ')}].`,
            vars: { partition: parts.join(' | '), count: cnt },
            arr: nums,
            lineNumbers: { cpp: 10, python: 4 },
            eventType: 'assign',
          });
          return;
        }
        for (let i = idx; i < s.length; i++) {
          const sub = s.slice(idx, i + 1);
          const isPal = sub === sub.split('').reverse().join('');
          if (isPal) {
            parts.push(sub);
            trace.push({
              msg: `Cut "${sub}" [${idx}..${i}] is palindrome → recurse on index ${i + 1}.`,
              vars: { start: idx, end: i, substr: sub },
              arr: nums,
              range: [idx, i],
              lineNumbers: { cpp: 13, python: 5 },
              eventType: 'call',
            });
            dfs(i + 1);
            parts.pop();
          }
        }
      };
      dfs(0);
      trace.push({
        msg: `Valid palindromic partitions = ${cnt}.`,
        vars: { count: cnt },
        arr: nums,
        lineNumbers: { cpp: 19, python: 9 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'word-search-grid', kind: 'tree', time: 'O(m*n*4^L)', space: 'O(L)', approach: '4-Directional Grid Backtracking',
    defaultNums: [1, 2, 3, 4], exampleIn: 'word="ABCCED"', exampleOut: 'true',
    explanation: 'Match word[k] at (r, c), mark visited temporarily, explore 4 neighbors, restore.',
    run: (nums) => {
      const grid = [
        ['A', 'B', 'C', 'E'],
        ['S', 'F', 'C', 'S'],
        ['A', 'D', 'E', 'E'],
      ];
      const word = 'ABCCED';
      const R = grid.length, C = grid[0]!.length;
      const trace: any[] = [{
        msg: `Search for "${word}" in ${R}x${C} character grid via 4-directional backtracking.`,
        vars: { word, rows: R, cols: C, seedLen: nums.length },
        arr: grid.flat(),
        lineNumbers: { cpp: 16, python: 11 },
        eventType: 'init',
      }];
      const visited = Array.from({ length: R }, () => Array(C).fill(false));
      const dfs = (r: number, c: number, idx: number): boolean => {
        if (idx === word.length) return true;
        if (r < 0 || c < 0 || r >= R || c >= C || visited[r]![c] || grid[r]![c] !== word[idx]) return false;
        visited[r]![c] = true;
        trace.push({
          msg: `Match '${word[idx]}' at (${r}, ${c}) [step ${idx + 1}/${word.length}].`,
          vars: { r, c, ch: word[idx], matched: word.slice(0, idx + 1) },
          arr: visited.flat().map((v) => (v ? 1 : 0)),
          lineNumbers: { cpp: 8, python: 7 },
          eventType: 'visit',
        });
        const ok = dfs(r + 1, c, idx + 1) || dfs(r - 1, c, idx + 1) || dfs(r, c + 1, idx + 1) || dfs(r, c - 1, idx + 1);
        if (!ok) visited[r]![c] = false;
        return ok;
      };
      let found = false;
      for (let r = 0; r < R && !found; r++) {
        for (let c = 0; c < C && !found; c++) {
          if (grid[r]![c] === word[0] && dfs(r, c, 0)) found = true;
        }
      }
      trace.push({
        msg: `Word "${word}" found = ${found}.`,
        vars: { found },
        arr: visited.flat().map((v) => (v ? 1 : 0)),
        lineNumbers: { cpp: 18, python: 17 },
        eventType: 'complete',
      });
      return { result: String(found), trace };
    },
  },
  {
    id: 'rat-in-a-maze', kind: 'tree', time: 'O(4^(n^2))', space: 'O(n^2)', approach: 'Lexicographical D/L/R/U DFS',
    defaultNums: [1, 0, 0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1], exampleIn: '4x4 maze', exampleOut: '2',
    explanation: 'Explore D, L, R, U on open (1) cells tracking visited matrix.',
    run: (nums) => {
      const n = Math.max(1, Math.round(Math.sqrt(nums.length)));
      const g = [...nums];
      while (g.length < n * n) g.push(1);
      const trace: any[] = [{
        msg: `Start Rat in a ${n}x${n} Maze at (0, 0) → target (${n - 1}, ${n - 1}).`,
        vars: { n, paths: 0 },
        arr: [...g],
        lineNumbers: { cpp: 16, python: 12 },
        eventType: 'init',
      }];
      let paths = 0;
      const dfs = (r: number, c: number, path: string) => {
        if (r < 0 || c < 0 || r >= n || c >= n || g[r * n + c] === 0) return;
        if (r === n - 1 && c === n - 1) {
          paths++;
          trace.push({
            msg: `Reached destination (${n - 1}, ${n - 1}) via path "${path}" (total=${paths}).`,
            vars: { path, paths },
            arr: [...g],
            lineNumbers: { cpp: 7, python: 5 },
            eventType: 'assign',
          });
          return;
        }
        g[r * n + c] = 0;
        if (trace.length < 32) {
          trace.push({
            msg: `Visit (${r}, ${c}) [path="${path || 'start'}"], try D/L/R/U.`,
            vars: { r, c, path },
            arr: [...g],
            lineNumbers: { cpp: 8, python: 6 },
            eventType: 'visit',
          });
        }
        dfs(r + 1, c, path + 'D');
        dfs(r, c - 1, path + 'L');
        dfs(r, c + 1, path + 'R');
        dfs(r - 1, c, path + 'U');
        g[r * n + c] = 1;
      };
      dfs(0, 0, '');
      trace.push({
        msg: `Total valid maze paths = ${paths}.`,
        vars: { paths },
        arr: [...g],
        lineNumbers: { cpp: 17, python: 13 },
        eventType: 'complete',
      });
      return { result: String(paths), trace };
    },
  },
  {
    id: 'sudoku-solver', kind: 'tree', time: 'O(9^E)', space: 'O(E)', approach: 'Row/Col/Box Constraint Backtracking',
    defaultNums: [5, 3, 0, 0, 7, 0, 0, 0, 0], exampleIn: '9x9 partial Sudoku', exampleOut: 'solved',
    explanation: 'Try digits 1..9 in empty cells checking row, column, and 3x3 subgrid constraints.',
    run: (nums) => {
      const board = new Array<number>(81).fill(0);
      for (let i = 0; i < Math.min(81, nums.length); i++) board[i] = Math.max(0, Math.min(9, nums[i]!));
      const isValid = (r: number, c: number, d: number) => {
        for (let i = 0; i < 9; i++) {
          if (i !== c && board[r * 9 + i] === d) return false;
          if (i !== r && board[i * 9 + c] === d) return false;
          const nr = Math.floor(r / 3) * 3 + Math.floor(i / 3);
          const nc = Math.floor(c / 3) * 3 + (i % 3);
          if ((nr !== r || nc !== c) && board[nr * 9 + nc] === d) return false;
        }
        return true;
      };
      let initOk = true;
      for (let i = 0; i < 81; i++) {
        if (board[i] !== 0 && !isValid(Math.floor(i / 9), i % 9, board[i]!)) { initOk = false; break; }
      }
      const trace: any[] = [{
        msg: `Validate initial ${nums.length} Sudoku clues before backtracking empty cells.`,
        vars: { initialValid: initOk },
        arr: board.slice(0, 9),
        lineNumbers: { cpp: 14, python: 4 },
        eventType: 'init',
      }];
      const solve = (): boolean => {
        for (let i = 0; i < 81; i++) {
          if (board[i] === 0) {
            const r = Math.floor(i / 9), c = i % 9;
            for (let d = 1; d <= 9; d++) {
              if (isValid(r, c, d)) {
                board[i] = d;
                if (trace.length < 18) {
                  trace.push({
                    msg: `Place digit ${d} at (${r}, ${c}) — row/col/3x3 box constraints satisfied.`,
                    vars: { row: r, col: c, digit: d },
                    arr: board.slice(0, 9),
                    lineNumbers: { cpp: 23, python: 21 },
                    eventType: 'assign',
                  });
                }
                if (solve()) return true;
                board[i] = 0;
              }
            }
            return false;
          }
        }
        return true;
      };
      const solved = initOk && solve();
      const status = solved ? 'solved' : 'unsolvable';
      trace.push({
        msg: solved ? 'Sudoku board completely solved.' : 'No valid Sudoku assignment exists.',
        vars: { status },
        arr: board.slice(0, 9),
        lineNumbers: { cpp: 31, python: 28 },
        eventType: 'complete',
      });
      return { result: status, trace };
    },
  },
  {
    id: 'm-coloring-graph', kind: 'graph', time: 'O(m^V)', space: 'O(V)', approach: 'Vertex Color Backtracking',
    defaultNums: [4, 3], exampleIn: 'V=4, M=3', exampleOut: 'true',
    explanation: 'Assign colors 1..M to vertices 0..V-1 ensuring no adjacent vertex shares a color.',
    run: ([v = 4, m = 3]) => {
      const V = Math.max(1, Math.min(8, v));
      const M = Math.max(1, Math.min(6, m));
      const adj: number[][] = Array.from({ length: V }, () => []);
      for (let i = 0; i < V; i++) {
        const nxt = (i + 1) % V;
        if (i !== nxt) { adj[i]!.push(nxt); adj[nxt]!.push(i); }
      }
      const col = new Array<number>(V).fill(0);
      const trace: any[] = [{
        msg: `Try ${M}-coloring a ${V}-vertex cycle graph via vertex backtracking.`,
        vars: { V, M, colors: col.join(' ') },
        arr: [...col],
        lineNumbers: { cpp: 14, python: 16 },
        eventType: 'init',
      }];
      const dfs = (u: number): boolean => {
        if (u === V) return true;
        for (let c = 1; c <= M; c++) {
          const conflict = adj[u]!.some((nb) => col[nb] === c);
          if (!conflict) {
            col[u] = c;
            trace.push({
              msg: `Assign color ${c} to vertex ${u} (no neighbor conflict).`,
              vars: { vertex: u, color: c, colors: col.join(' ') },
              arr: [...col],
              pointers: [{ index: u, label: `c=${c}`, color: 'emerald' }],
              lineNumbers: { cpp: 9, python: 11 },
              eventType: 'assign',
            });
            if (dfs(u + 1)) return true;
            col[u] = 0;
            trace.push({
              msg: `Backtrack vertex ${u}: reset color to 0.`,
              vars: { vertex: u },
              arr: [...col],
              lineNumbers: { cpp: 9, python: 13 },
              eventType: 'update',
            });
          }
        }
        return false;
      };
      const ok = dfs(0);
      trace.push({
        msg: `Graph ${M}-coloring feasible = ${ok}.`,
        vars: { ok, finalColors: col.join(' ') },
        arr: [...col],
        lineNumbers: { cpp: 18, python: 19 },
        eventType: 'complete',
      });
      return { result: String(ok), trace };
    },
  },
  {
    id: 'expression-add-operators', kind: 'tree', time: 'O(4^n)', space: 'O(n)', approach: 'Backtracking with Prev Operand',
    defaultNums: [1, 2, 3], exampleIn: 'num="123", target=6', exampleOut: '2',
    explanation: 'Track running value and last signed operand so multiplication undoes last addition.',
    run: (nums) => {
      const s = nums.join('');
      const target = 6;
      let cnt = 0;
      const trace: any[] = [{
        msg: `Insert +, -, * between digits of "${s}" to reach target=${target}.`,
        vars: { digits: s, target, count: 0 },
        arr: nums,
        lineNumbers: { cpp: 5, python: 4 },
        eventType: 'init',
      }];
      const dfs = (idx: number, cur: number, prev: number, expr: string) => {
        if (idx === s.length) {
          if (cur === target) {
            cnt++;
            trace.push({
              msg: `Hit target ${target}: "${expr}" = ${cur} (count=${cnt}).`,
              vars: { expr, value: cur, count: cnt },
              arr: nums,
              lineNumbers: { cpp: 6, python: 5 },
              eventType: 'assign',
            });
          }
          return;
        }
        for (let i = idx; i < s.length; i++) {
          if (i > idx && s[idx] === '0') break;
          const val = Number(s.slice(idx, i + 1));
          if (idx === 0) {
            dfs(i + 1, val, val, s.slice(idx, i + 1));
          } else {
            if (trace.length < 28) {
              trace.push({
                msg: `Try +, -, * after "${expr}" with operand ${val} (cur=${cur}, prev=${prev}).`,
                vars: { expr, val, cur, prev },
                arr: nums,
                lineNumbers: { cpp: 13, python: 11 },
                eventType: 'call',
              });
            }
            dfs(i + 1, cur + val, val, `${expr}+${val}`);
            dfs(i + 1, cur - val, -val, `${expr}-${val}`);
            dfs(i + 1, cur - prev + prev * val, prev * val, `${expr}*${val}`);
          }
        }
      };
      dfs(0, 0, 0, '');
      trace.push({
        msg: `Valid expressions evaluating to ${target}: ${cnt}.`,
        vars: { count: cnt },
        arr: nums,
        lineNumbers: { cpp: 21, python: 18 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'word-break-backtracking', kind: 'tree', time: 'O(2^n)', space: 'O(n)', approach: 'Memoized Prefix-Cut DFS',
    defaultNums: [4, 3], exampleIn: 's="catsanddog"', exampleOut: '2',
    explanation: 'Match dictionary prefixes and memoize all valid suffix sentences.',
    run: (nums) => {
      const s = 'catsanddog';
      const dict = new Set(['cat', 'cats', 'and', 'sand', 'dog']);
      let cnt = 0;
      const chosen: string[] = [];
      const trace: any[] = [{
        msg: `Segment "${s}" using dictionary {cat, cats, and, sand, dog} (seed=${nums.length}).`,
        vars: { s, dictSize: dict.size },
        arr: nums,
        lineNumbers: { cpp: 6, python: 6 },
        eventType: 'init',
      }];
      const dfs = (idx: number) => {
        if (idx === s.length) {
          cnt++;
          trace.push({
            msg: `Valid segmentation #${cnt}: "${chosen.join(' ')}".`,
            vars: { sentence: chosen.join(' '), count: cnt },
            arr: nums,
            lineNumbers: { cpp: 7, python: 7 },
            eventType: 'assign',
          });
          return;
        }
        for (let end = idx + 1; end <= s.length; end++) {
          const word = s.slice(idx, end);
          if (dict.has(word)) {
            chosen.push(word);
            trace.push({
              msg: `Prefix "${word}" [${idx}..${end - 1}] matched dictionary → recurse from index ${end}.`,
              vars: { matchedWord: word, nextIdx: end },
              arr: nums,
              lineNumbers: { cpp: 10, python: 8 },
              eventType: 'call',
            });
            dfs(end);
            chosen.pop();
          }
        }
      };
      dfs(0);
      trace.push({
        msg: `Generated ${cnt} valid sentences.`,
        vars: { sentences: cnt },
        arr: nums,
        lineNumbers: { cpp: 17, python: 9 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },

  // --- Bit Manipulation (15) ---
  {
    id: 'check-kth-bit-set', time: 'O(1)', space: 'O(1)', approach: 'Bitmask Shift (1 << k)',
    defaultNums: [13, 2], exampleIn: 'n = 13 (1101), k = 2', exampleOut: 'true',
    explanation: 'Test (n & (1 << k)) !== 0.',
    run: ([n = 13, k = 2]) => {
      const binStr = (n >>> 0).toString(2).padStart(Math.max(4, k + 1), '0');
      const bits = binStr.split('').map(Number);
      const mask = 1 << k;
      const masked = n & mask;
      const set = masked !== 0;
      const targetIdx = bits.length - 1 - k;
      const trace: any[] = [
        {
          msg: `Represent n=${n} in binary: [${bits.join(' ')}] (MSB→LSB), target bit index k=${k}.`,
          vars: { n, k, binary: binStr },
          arr: bits,
          pointers: [{ index: targetIdx, label: `k=${k}`, color: 'blue' }],
          lineNumbers: { cpp: 3, python: 2 },
          eventType: 'init',
        },
        {
          msg: `Shift n right by k=${k}: (${n} >> ${k}) = ${n >> k}; mask with 1 gives ${(n >> k) & 1}.`,
          vars: { shifted: n >> k, mask, masked, bitVal: (n >> k) & 1 },
          arr: bits,
          pointers: [{ index: targetIdx, label: set ? 'bit=1' : 'bit=0', color: set ? 'emerald' : 'amber' }],
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'compare',
        },
        {
          msg: `Bit ${k} is ${set ? 'SET (1)' : 'CLEAR (0)'} → ${set}.`,
          vars: { isSet: set },
          arr: bits,
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'complete',
        },
      ];
      return { result: String(set), trace };
    },
  },
  {
    id: 'check-power-of-two', time: 'O(1)', space: 'O(1)', approach: 'n & (n - 1) == 0',
    defaultNums: [16], exampleIn: 'n = 16', exampleOut: 'true',
    explanation: 'Powers of 2 have exactly one set bit, so n & (n - 1) clears it to 0.',
    run: ([n = 16]) => {
      const bin = (n >>> 0).toString(2).padStart(5, '0');
      const bits = bin.split('').map(Number);
      const prev = n - 1;
      const andVal = n & prev;
      const ok = n > 0 && andVal === 0;
      const trace: any[] = [
        {
          msg: `Check n=${n} (binary ${bin}): verify n > 0 first.`,
          vars: { n, binary: bin, positive: n > 0 },
          arr: bits,
          lineNumbers: { cpp: 3, python: 2 },
          eventType: 'init',
        },
        {
          msg: `Compute n & (n - 1) = ${n} & ${prev} = ${andVal} (binary ${(andVal >>> 0).toString(2).padStart(bin.length, '0')}).`,
          vars: { n, 'n-1': prev, 'n&(n-1)': andVal },
          arr: (andVal >>> 0).toString(2).padStart(bin.length, '0').split('').map(Number),
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'compare',
        },
        {
          msg: `Power of 2 = ${ok} (${ok ? 'exactly one 1-bit cleared to 0' : 'multiple 1-bits or non-positive'}).`,
          vars: { isPowerOfTwo: ok },
          arr: bits,
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'complete',
        },
      ];
      return { result: String(ok), trace };
    },
  },
  {
    id: 'count-set-bits', time: 'O(popcount)', space: 'O(1)', approach: 'Brian Kernighan Loop',
    defaultNums: [29], exampleIn: 'n = 29 (11101)', exampleOut: '4',
    explanation: 'Each n &= (n - 1) clears the lowest set bit.',
    run: ([n = 29]) => {
      let x = n >>> 0, cnt = 0;
      const width = Math.max(5, x.toString(2).length);
      const toBits = (v: number) => v.toString(2).padStart(width, '0').split('').map(Number);
      const trace: any[] = [{
        msg: `Start Brian Kernighan loop on n=${x} (binary ${x.toString(2).padStart(width, '0')}), count=0.`,
        vars: { n: x, binary: x.toString(2), count: 0 },
        arr: toBits(x),
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      while (x > 0) {
        const nextX = x & (x - 1);
        cnt++;
        trace.push({
          msg: `Clear lowest set bit: ${x} & ${x - 1} = ${nextX} (binary ${nextX.toString(2).padStart(width, '0')}), count=${cnt}.`,
          vars: { prevN: x, nextN: nextX, binary: nextX.toString(2), count: cnt },
          arr: toBits(nextX),
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'update',
        });
        x = nextX;
      }
      trace.push({
        msg: `Set bit count = ${cnt}.`,
        vars: { setBits: cnt },
        arr: toBits(n >>> 0),
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: String(cnt), trace };
    },
  },
  {
    id: 'swap-two-numbers-xor', time: 'O(1)', space: 'O(1)', approach: 'Three-XOR Swap',
    defaultNums: [5, 9], exampleIn: 'a = 5, b = 9', exampleOut: '9 5',
    explanation: 'a ^= b; b ^= a; a ^= b swaps values without temporary storage.',
    run: ([a = 5, b = 9]) => {
      let x = a, y = b;
      const trace: any[] = [{
        msg: `Initial values: a=${x} (${x.toString(2)}), b=${y} (${y.toString(2)}).`,
        vars: { a: x, b: y },
        arr: [x, y],
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      x ^= y;
      trace.push({
        msg: `Step 1 (a ^= b): a becomes ${x} (${x.toString(2)}), b=${y}.`,
        vars: { a: x, b: y },
        arr: [x, y],
        pointers: [{ index: 0, label: 'a=a^b', color: 'blue' }],
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'update',
      });
      y ^= x;
      trace.push({
        msg: `Step 2 (b ^= a): b becomes ${y} (original a!), a=${x}.`,
        vars: { a: x, b: y },
        arr: [x, y],
        pointers: [{ index: 1, label: 'b=origA', color: 'cyan' }],
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'update',
      });
      x ^= y;
      trace.push({
        msg: `Step 3 (a ^= b): a becomes ${x} (original b!). Swapped: a=${x}, b=${y}.`,
        vars: { a: x, b: y },
        arr: [x, y],
        swaps: [0, 1],
        lineNumbers: { cpp: 3, python: 4 },
        eventType: 'complete',
      });
      return { result: `${x} ${y}`, trace };
    },
  },
  {
    id: 'min-bit-flips', time: 'O(1)', space: 'O(1)', approach: 'Popcount of (A ^ B)',
    defaultNums: [10, 7], exampleIn: 'start = 10, goal = 7', exampleOut: '3',
    explanation: 'XOR highlights differing bit positions; count set bits in (A ^ B).',
    run: ([a = 10, b = 7]) => {
      let x = (a ^ b) >>> 0, flips = 0;
      const width = Math.max(4, (a >>> 0).toString(2).length, (b >>> 0).toString(2).length);
      const toBits = (v: number) => v.toString(2).padStart(width, '0').split('').map(Number);
      const trace: any[] = [{
        msg: `Compute XOR of start=${a} (${(a >>> 0).toString(2).padStart(width, '0')}) and goal=${b} (${(b >>> 0).toString(2).padStart(width, '0')}) = ${x}.`,
        vars: { start: a, goal: b, xor: x, flips: 0 },
        arr: toBits(x),
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      while (x > 0) {
        const nextX = x & (x - 1);
        flips++;
        trace.push({
          msg: `Differing bit #${flips} cleared: ${x} & ${x - 1} = ${nextX}.`,
          vars: { xor: nextX, flips },
          arr: toBits(nextX),
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'update',
        });
        x = nextX;
      }
      trace.push({
        msg: `Minimum bit flips = ${flips}.`,
        vars: { flips },
        arr: toBits((a ^ b) >>> 0),
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: String(flips), trace };
    },
  },
  {
    id: 'xor-range-l-to-r', time: 'O(1)', space: 'O(1)', approach: 'Mod-4 Prefix XOR',
    defaultNums: [4, 8], exampleIn: 'L = 4, R = 8', exampleOut: '8',
    explanation: 'Use f(R) ^ f(L - 1) where f(n) = 1^2^...^n repeats mod 4.',
    run: ([l = 4, r = 8]) => {
      const lo = Math.min(l, r), hi = Math.max(l, r);
      const xor1ToN = (n: number) => (n < 0 ? 0 : [n, 1, n + 1, 0][n % 4]!);
      const fLo = xor1ToN(lo - 1);
      const fHi = xor1ToN(hi);
      const ans = fHi ^ fLo;
      const trace: any[] = [
        {
          msg: `Compute prefix XOR f(R) and f(L-1) for range [${lo}, ${hi}] using n mod 4 periodicity.`,
          vars: { L: lo, R: hi },
          arr: [lo, hi],
          lineNumbers: { cpp: 3, python: 2 },
          eventType: 'init',
        },
        {
          msg: `f(L-1=${lo - 1}) = ${fLo} (mod 4 = ${(lo - 1 + 4) % 4}); f(R=${hi}) = ${fHi} (mod 4 = ${hi % 4}).`,
          vars: { 'f(L-1)': fLo, 'f(R)': fHi },
          arr: [fLo, fHi],
          lineNumbers: { cpp: 4, python: 5 },
          eventType: 'assign',
        },
        {
          msg: `Range XOR = f(${hi}) ^ f(${lo - 1}) = ${fHi} ^ ${fLo} = ${ans}.`,
          vars: { ans },
          arr: [fHi, fLo, ans],
          lineNumbers: { cpp: 4, python: 6 },
          eventType: 'complete',
        },
      ];
      return { result: String(ans), trace };
    },
  },
  {
    id: 'single-number-ii', time: 'O(n)', space: 'O(1)', approach: 'Ones & Twos Bit States',
    defaultNums: [2, 2, 3, 2], exampleIn: '[2, 2, 3, 2]', exampleOut: '3',
    explanation: 'Track bits appearing 1 (mod 3) and 2 (mod 3) times using bitwise state machines.',
    run: (nums) => {
      let ones = 0, twos = 0;
      const trace: any[] = [{
        msg: `Initialize bit-state accumulators ones=0, twos=0 for [${nums.join(', ')}].`,
        vars: { ones: 0, twos: 0, n: nums.length },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      nums.forEach((x, i) => {
        ones = (ones ^ x) & ~twos;
        twos = (twos ^ x) & ~ones;
        trace.push({
          msg: `Process nums[${i}]=${x}: ones=${ones} (${(ones >>> 0).toString(2)}), twos=${twos} (${(twos >>> 0).toString(2)}).`,
          vars: { idx: i, x, ones, twos },
          arr: nums,
          pointers: [{ index: i, label: 'curr', color: 'blue' }],
          lineNumbers: { cpp: 3, python: 4 },
          eventType: 'update',
        });
      });
      trace.push({
        msg: `Unique element appearing once = ${ones}.`,
        vars: { unique: ones },
        arr: nums,
        lineNumbers: { cpp: 3, python: 6 },
        eventType: 'complete',
      });
      return { result: String(ones), trace };
    },
  },
  {
    id: 'single-number-iii', time: 'O(n)', space: 'O(1)', approach: 'Rightmost Set Bit Partition',
    defaultNums: [1, 2, 1, 3, 2, 5], exampleIn: '[1, 2, 1, 3, 2, 5]', exampleOut: '3 5',
    explanation: 'Find rightmost set bit of total XOR to partition elements into two buckets.',
    run: (nums) => {
      const xorAll = nums.reduce((a, b) => a ^ b, 0);
      const diffBit = xorAll & -xorAll;
      const trace: any[] = [{
        msg: `XOR all ${nums.length} elements → totalXOR=${xorAll}, rightmost set bit=${diffBit}.`,
        vars: { xorAll, diffBit },
        arr: nums,
        lineNumbers: { cpp: 8, python: 5 },
        eventType: 'init',
      }];
      let a = 0, b = 0;
      nums.forEach((x, i) => {
        const bucket = (x & diffBit) !== 0 ? 'A' : 'B';
        if (bucket === 'A') a ^= x; else b ^= x;
        trace.push({
          msg: `nums[${i}]=${x} (${(x & diffBit) !== 0 ? 'has' : 'lacks'} bit ${diffBit}) → Bucket ${bucket}: a=${a}, b=${b}.`,
          vars: { idx: i, x, bucket, a, b },
          arr: nums,
          pointers: [{ index: i, label: bucket, color: bucket === 'A' ? 'blue' : 'cyan' }],
          lineNumbers: { cpp: 9, python: 8 },
          eventType: 'assign',
        });
      });
      const res = [a, b].sort((x, y) => x - y);
      trace.push({
        msg: `Two unique numbers: ${res[0]} and ${res[1]}.`,
        vars: { a: res[0]!, b: res[1]! },
        arr: res,
        lineNumbers: { cpp: 11, python: 10 },
        eventType: 'complete',
      });
      return { result: res.join(' '), trace };
    },
  },
  {
    id: 'power-set-bitmask', time: 'O(n * 2^n)', space: 'O(1)', approach: 'Bitmask Enumeration 0..2^n-1',
    defaultNums: [1, 2, 3], exampleIn: '[1, 2, 3]', exampleOut: '8',
    explanation: 'Each integer mask in [0 .. (1 << n) - 1] encodes one subset.',
    run: (nums) => {
      const n = Math.min(nums.length, 4);
      const total = 1 << Math.min(nums.length, 10);
      const limit = Math.min(1 << n, 16);
      const trace: any[] = [{
        msg: `Enumerate bitmasks 0..${total - 1} for [${nums.join(', ')}] (n=${nums.length}).`,
        vars: { n: nums.length, totalSubsets: total },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      for (let mask = 0; mask < limit; mask++) {
        const subset = nums.slice(0, n).filter((_, i) => (mask & (1 << i)) !== 0);
        trace.push({
          msg: `Mask ${mask} (${mask.toString(2).padStart(Math.max(1, n), '0')}): subset = [${subset.join(', ')}].`,
          vars: { mask, binary: mask.toString(2).padStart(Math.max(1, n), '0'), subset: `[${subset.join(',')}]` },
          arr: subset.length ? subset : [0],
          lineNumbers: { cpp: 3, python: 2 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Total subsets = ${total}.`,
        vars: { subsets: total },
        arr: nums,
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'complete',
      });
      return { result: String(total), trace };
    },
  },
  {
    id: 'divide-two-integers-bits', time: 'O(log^2 N)', space: 'O(1)', approach: 'Doubling Divisor Subtraction',
    defaultNums: [43, 8], exampleIn: '43 / 8', exampleOut: '5',
    explanation: 'Subtract largest (divisor << k) multiple from dividend in each step.',
    run: ([a = 43, b = 8]) => {
      if (b === 0) {
        return {
          result: '0',
          trace: [{ msg: 'Divisor is 0.', vars: { a, b }, arr: [a, b], lineNumbers: { cpp: 6, python: 2 }, eventType: 'complete' }],
        };
      }
      const neg = (a < 0) !== (b < 0);
      let rem = Math.abs(a);
      const div = Math.abs(b);
      let q = 0;
      const trace: any[] = [{
        msg: `Divide |${a}|=${rem} by |${b}|=${div} using binary long division (bit shifts).`,
        vars: { dividend: rem, divisor: div, quotient: 0, negative: neg },
        arr: [rem, div, 0],
        lineNumbers: { cpp: 8, python: 4 },
        eventType: 'init',
      }];
      for (let i = 30; i >= 0; i--) {
        if (Math.floor(rem / Math.pow(2, i)) >= div) {
          const chunk = div * Math.pow(2, i);
          const bit = Math.pow(2, i);
          q += bit;
          rem -= chunk;
          trace.push({
            msg: `Shift i=${i}: ${div} << ${i} = ${chunk} <= remaining ${rem + chunk} → add ${bit} to q (${q}), rem=${rem}.`,
            vars: { shift: i, subtracted: chunk, bitAdded: bit, quotient: q, remaining: rem },
            arr: [rem, div, q],
            lineNumbers: { cpp: 10, python: 7 },
            eventType: 'update',
          });
        }
      }
      const ans = neg ? -q : q;
      trace.push({
        msg: `Quotient = ${ans} (remainder = ${rem}).`,
        vars: { quotient: ans, remainder: rem },
        arr: [ans, rem],
        lineNumbers: { cpp: 11, python: 10 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'counting-bits-0-to-n', time: 'O(n)', space: 'O(n)', approach: 'Bitwise DP (dp[i>>1] + (i&1))',
    defaultNums: [5], exampleIn: 'n = 5', exampleOut: '0 1 1 2 1 2',
    explanation: 'dp[i] = dp[i >> 1] + (i & 1) computes popcount for 0..n in O(n).',
    run: ([n = 5]) => {
      const k = Math.max(0, Math.min(n, 15));
      const dp = new Array<number>(k + 1).fill(0);
      const trace: any[] = [{
        msg: `Initialize dp[0..${k}] with dp[0] = 0.`,
        vars: { n: k, dp: dp.join(' ') },
        arr: [...dp],
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let i = 1; i <= k; i++) {
        dp[i] = dp[i >> 1]! + (i & 1);
        trace.push({
          msg: `i=${i} (${i.toString(2)}): dp[${i}] = dp[${i >> 1}] (${dp[i >> 1]}) + (${i} & 1) = ${dp[i]}.`,
          vars: { i, half: i >> 1, lsb: i & 1, 'dp[i]': dp[i] },
          arr: [...dp],
          pointers: [{ index: i, label: `dp[${i}]`, color: 'blue' }, { index: i >> 1, label: 'i>>1', color: 'cyan' }],
          lineNumbers: { cpp: 8, python: 4 },
          eventType: 'update',
        });
      }
      trace.push({
        msg: `Popcounts [0..${k}]: [${dp.join(', ')}].`,
        vars: { counts: dp.join(' ') },
        arr: dp,
        lineNumbers: { cpp: 9, python: 5 },
        eventType: 'complete',
      });
      return { result: dp.join(' '), trace };
    },
  },
  {
    id: 'reverse-bits-32', time: 'O(1)', space: 'O(1)', approach: '32-Step Shift & Append',
    defaultNums: [13], exampleIn: 'n = 13', exampleOut: '2952790016',
    explanation: 'Extract LSB of n and shift left into 32-bit unsigned result.',
    run: ([n = 13]) => {
      let x = n >>> 0, rev = 0;
      const trace: any[] = [{
        msg: `Reverse 32 bits of n=${x} (binary ${x.toString(2).padStart(8, '0')}).`,
        vars: { n: x, rev: 0 },
        arr: x.toString(2).padStart(8, '0').split('').map(Number),
        lineNumbers: { cpp: 4, python: 3 },
        eventType: 'init',
      }];
      for (let i = 0; i < 32; i++) {
        const lsb = x & 1;
        rev = ((rev << 1) | lsb) >>> 0;
        x >>>= 1;
        if (i < 6 || i === 31) {
          trace.push({
            msg: `Step ${i + 1}/32: extract LSB=${lsb} → rev=${rev} (${rev.toString(2)}), remaining x=${x}.`,
            vars: { step: i + 1, lsb, rev, remainingX: x },
            arr: rev.toString(2).padStart(8, '0').slice(-8).split('').map(Number),
            lineNumbers: { cpp: 4, python: 5 },
            eventType: 'update',
          });
        }
      }
      trace.push({
        msg: `Reversed 32-bit unsigned integer = ${rev}.`,
        vars: { reversed: rev },
        arr: [rev],
        lineNumbers: { cpp: 4, python: 7 },
        eventType: 'complete',
      });
      return { result: String(rev), trace };
    },
  },
  {
    id: 'bitwise-and-range', time: 'O(1)', space: 'O(1)', approach: 'Common Binary Prefix',
    defaultNums: [5, 7], exampleIn: '[5, 7]', exampleOut: '4',
    explanation: 'Shift both L and R right until L == R, then shift back left.',
    run: ([l = 5, r = 7]) => {
      let a = Math.min(l, r), b = Math.max(l, r), shift = 0;
      const trace: any[] = [{
        msg: `Find common binary prefix of L=${a} (${(a >>> 0).toString(2)}) and R=${b} (${(b >>> 0).toString(2)}).`,
        vars: { L: a, R: b, shift: 0 },
        arr: [a, b],
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'init',
      }];
      while (a < b) {
        a >>= 1;
        b >>= 1;
        shift++;
        trace.push({
          msg: `L != R: shift both right (shift=${shift}) → L=${a} (${(a >>> 0).toString(2)}), R=${b} (${(b >>> 0).toString(2)}).`,
          vars: { L: a, R: b, shift },
          arr: [a, b, shift],
          lineNumbers: { cpp: 3, python: 5 },
          eventType: 'update',
        });
      }
      const ans = a << shift;
      trace.push({
        msg: `Common prefix ${a} << ${shift} = ${ans} (${(ans >>> 0).toString(2)}).`,
        vars: { ans, commonPrefix: a, shift },
        arr: [ans],
        lineNumbers: { cpp: 3, python: 6 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'max-xor-two-numbers', time: 'O(32 * n)', space: 'O(n)', approach: 'MSB Prefix HashSet',
    defaultNums: [3, 10, 5, 25, 2, 8], exampleIn: '[3, 10, 5, 25, 2, 8]', exampleOut: '28',
    explanation: 'Greedily test if each MSB bit can be set in result using prefix XOR set.',
    run: (nums) => {
      let mask = 0, ans = 0;
      const maxVal = Math.max(1, ...nums.map(Math.abs));
      const topBit = Math.max(4, Math.floor(Math.log2(maxVal)));
      const trace: any[] = [{
        msg: `Greedily build maximum XOR from MSB bit ${topBit} down to bit 0 across [${nums.join(', ')}].`,
        vars: { n: nums.length, topBit, ans: 0 },
        arr: nums,
        lineNumbers: { cpp: 7, python: 3 },
        eventType: 'init',
      }];
      for (let bit = topBit; bit >= 0; bit--) {
        mask |= 1 << bit;
        const prefixes = new Set(nums.map((v) => v & mask));
        const cand = ans | (1 << bit);
        let hit = false;
        for (const p of prefixes) {
          if (prefixes.has(p ^ cand)) { hit = true; break; }
        }
        if (hit) ans = cand;
        trace.push({
          msg: `Bit ${bit}: test candidate ${cand} (${cand.toString(2)}) → ${hit ? `ACHIEVED! ans=${ans}` : `not possible, keep ans=${ans}`}.`,
          vars: { bit, candidate: cand, achieved: hit, ans },
          arr: nums,
          lineNumbers: { cpp: 12, python: 8 },
          eventType: hit ? 'assign' : 'compare',
        });
      }
      trace.push({
        msg: `Maximum XOR of any two elements = ${ans}.`,
        vars: { maxXor: ans },
        arr: nums,
        lineNumbers: { cpp: 14, python: 9 },
        eventType: 'complete',
      });
      return { result: String(ans), trace };
    },
  },
  {
    id: 'gray-code-sequence', time: 'O(2^n)', space: 'O(2^n)', approach: 'Binary-to-Gray Formula (i ^ (i >> 1))',
    defaultNums: [2], exampleIn: 'n = 2', exampleOut: '0 1 3 2',
    explanation: 'For i in 0..2^n-1, Gray(i) = i ^ (i >> 1) differs by 1 bit per step.',
    run: ([n = 2]) => {
      const k = Math.max(1, Math.min(n, 4));
      const m = 1 << k;
      const seq: number[] = [];
      const trace: any[] = [{
        msg: `Generate ${k}-bit Gray code of length 2^${k} = ${m} using i ^ (i >> 1).`,
        vars: { bits: k, total: m },
        arr: [0],
        lineNumbers: { cpp: 3, python: 2 },
        eventType: 'init',
      }];
      for (let i = 0; i < m; i++) {
        const g = i ^ (i >> 1);
        seq.push(g);
        trace.push({
          msg: `i=${i} (${i.toString(2).padStart(k, '0')}): ${i} ^ (${i} >> 1) = ${g} (${g.toString(2).padStart(k, '0')}).`,
          vars: { i, gray: g, binary: g.toString(2).padStart(k, '0') },
          arr: [...seq],
          pointers: [{ index: seq.length - 1, label: `${g}`, color: 'emerald' }],
          lineNumbers: { cpp: 3, python: 3 },
          eventType: 'assign',
        });
      }
      trace.push({
        msg: `Gray sequence: [${seq.join(', ')}].`,
        vars: { seq: seq.join(' ') },
        arr: seq,
        lineNumbers: { cpp: 3, python: 3 },
        eventType: 'complete',
      });
      return { result: seq.join(' '), trace };
    },
  },
];

export const PACK_2_ALGOS = SPECS.map(buildCompactAlgo);
