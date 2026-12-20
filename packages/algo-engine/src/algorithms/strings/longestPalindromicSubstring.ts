import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const lpsSchema = z.object({
  s: z.string().trim().min(1).max(16),
});

type LpsInput = z.infer<typeof lpsSchema>;

const LPS_CODE = `function longestPalindrome(s: string): string {
  let start = 0, maxLen = 1;
  const expand = (l: number, r: number) => {
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l + 1 > maxLen) { start = l; maxLen = r - l + 1; }
      l--; r++;
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
  }
  return s.slice(start, start + maxLen);
}`;

function generateLpsTrace({ s }: LpsInput): VisualizationTrace {
  const items = s.split('').map((ch, index) => ({ id: `a-${index}`, index, value: ch }));
  let start = 0;
  let maxLen = 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Expand around odd and even centers on "${s}".`,
      variables: { best: s[0]!, maxLen: 1 },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  const expand = (lInit: number, rInit: number) => {
    let l = lInit;
    let r = rInit;
    while (l >= 0 && r < s.length && s[l] === s[r]) {
      if (r - l + 1 > maxLen) {
        start = l;
        maxLen = r - l + 1;
      }
      l--;
      r++;
    }
  };

  for (let i = 0; i < s.length; i++) {
    expand(i, i);
    expand(i, i + 1);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 10,
      lineNumbers: { cpp: 8, python: 10, typescript: 10 },
      eventType: 'compare',
      explanation: `Centered at i=${i} ('${s[i]}'): best palindrome so far is "${s.slice(start, start + maxLen)}" (len=${maxLen}).`,
      variables: { center: i, best: s.slice(start, start + maxLen), maxLen },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'center', index: i, color: 'cyan' }],
        range: { start, end: start + maxLen - 1, label: 'Best Palindrome' },
      },
      highlights: { done: Array.from({ length: maxLen }, (_, k) => `a-${start + k}`) },
    });
  }

  const ans = s.slice(start, start + maxLen);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 9, python: 11, typescript: 13 },
    eventType: 'complete',
    explanation: `Longest palindromic substring = "${ans}".`,
    variables: { result: ans, length: maxLen },
    visualState: { kind: 'array', items, pointers: [], resultSummary: ans },
    highlights: { solutionPath: Array.from({ length: maxLen }, (_, k) => `a-${start + k}`) },
  });

  return { algorithmId: 'longest-palindromic-substring', approachId: 'expand-center', frames, finalResult: ans };
}

export const longestPalindromicSubstringAlgorithm: AlgorithmDefinition<LpsInput> = {
  id: 'longest-palindromic-substring',
  slug: 'longest-palindromic-substring',
  title: 'Longest Palindromic Substring',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Palindromes & Center Expansion',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Valid Palindrome'],
  shortDescription: 'Find the longest contiguous palindromic substring in O(n^2) time and O(1) space.',
  problemStatement: 'Given a string s, return the longest palindromic substring in s.',
  inputFormat: 'Single string s.',
  outputFormat: 'Longest palindromic substring.',
  visualExplanation: 'Every palindrome mirrors around either a single center character (odd length) or between two adjacent characters (even length). Expand outward from all 2n - 1 centers.',
  examples: [
    { input: 's = "babad"', output: '"bab"', explanation: '"bab" (or "aba") has length 3.' },
    { input: 's = "cbbd"', output: '"bb"', explanation: 'Even-length center between indices 1 and 2 yields "bb".' },
  ],
  constraints: ['1 <= s.length <= 1000'],
  intuition: ['Center expansion avoids the O(n^2) space table of 2D DP.'],
  keyTakeaways: ['Always check both odd (i, i) and even (i, i+1) centers.'],
  edgeCases: [{ label: 'Even-length palindrome', input: 's = "cbbd"', expected: 'bb' }],
  commonMistakes: ['Forgetting even-length centers like "bb".'],
  interviewFollowUps: ['Can this be solved in O(n) time? (Manacher’s Algorithm).'],
  defaultInput: { s: 'babad' },
  rawDefaultInputs: { s: 'babad' },
  inputFields: [{ key: 's', label: 'String s', placeholder: 'babad', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = lpsSchema.safeParse({ s: raw.s ?? '' });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'String must be 1–16 chars.' };
  },
  inputSchema: lpsSchema,
  approaches: [
    {
      id: 'expand-center',
      name: 'Expand Around Centers (O(1) Space)',
      tier: 'optimal',
      description: 'Expand odd and even centers across all indices.',
      intuition: '2n - 1 candidate centers cover every possible palindrome.',
      pseudocode: 'for i=0..n-1: expand(i,i); expand(i,i+1)',
      timeComplexity: 'O(n^2)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(n) expansion per center.',
      codeLanguage: 'typescript',
      displayCode: LPS_CODE,
      generateTrace: generateLpsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n  string s; if (!(cin >> s)) return 0;\n  int st = 0, mx = 1, n = s.size();\n  auto exp = [&](int l, int r) { while (l >= 0 && r < n && s[l] == s[r]) { if (r - l + 1 > mx) { st = l; mx = r - l + 1; } l--; r++; } };\n  for (int i = 0; i < n; i++) { exp(i, i); exp(i, i + 1); }\n  cout << s.substr(st, mx);\n  return 0;\n}`,
    python: `import sys\ns = sys.stdin.read().strip().split()[0]\nst, mx = 0, 1\ndef exp(l, r):\n    global st, mx\n    while l >= 0 and r < len(s) and s[l] == s[r]:\n        if r - l + 1 > mx:\n            st, mx = l, r - l + 1\n        l -= 1; r += 1\nfor i in range(len(s)):\n    exp(i, i); exp(i, i + 1)\nprint(s[st:st+mx])`,
  },
  starterCode: {
    cpp: `#include <string>\nusing namespace std;\nstring longestPalindrome(string s) { return ""; }`,
    python: `def longest_palindrome(s: str) -> str:\n    return ""`,
    typescript: LPS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Odd Palindrome', inputSummary: 'babad', expectedOutput: 'bab' },
    { id: 'tc-2', label: 'Even Palindrome', inputSummary: 'cbbd', expectedOutput: 'bb' },
  ],
};
