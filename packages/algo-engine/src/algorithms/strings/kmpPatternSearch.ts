import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const kmpSchema = z.object({
  text: z.string().trim().min(1).max(14),
  pattern: z.string().trim().min(1).max(8),
});

type KmpInput = z.infer<typeof kmpSchema>;

const KMP_CODE = `function kmpSearch(text: string, pat: string): number {
  const lps = buildLps(pat);
  let i = 0, j = 0;
  while (i < text.length) {
    if (text[i] === pat[j]) {
      i++; j++;
      if (j === pat.length) return i - j;
    } else if (j > 0) {
      j = lps[j - 1];
    } else {
      i++;
    }
  }
  return -1;
}`;

function generateKmpTrace({ text, pattern }: KmpInput): VisualizationTrace {
  const lps = new Array<number>(pattern.length).fill(0);
  for (let i = 1, len = 0; i < pattern.length; ) {
    if (pattern[i] === pattern[len]) {
      lps[i++] = ++len;
    } else if (len > 0) {
      len = lps[len - 1]!;
    } else {
      lps[i++] = 0;
    }
  }

  const items = text.split('').map((ch, idx) => ({ id: `t-${idx}`, index: idx, value: ch }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 4, python: 5, typescript: 2 },
      explanation: `Built LPS table for "${pattern}": [${lps.join(', ')}].`,
      variables: { pattern, lps: `[${lps.join(',')}]`, i: 0, j: 0 },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  let i = 0;
  let j = 0;
  while (i < text.length) {
    const match = text[i] === pattern[j];
    frames.push({
      stepIndex: frames.length,
      lineNumber: match ? 5 : j > 0 ? 9 : 11,
      lineNumbers: match ? { cpp: 11, python: 20, typescript: 5 } : j > 0 ? { cpp: 14, python: 24, typescript: 9 } : { cpp: 15, python: 26, typescript: 11 },
      explanation: match
        ? `Match text[${i}]='${text[i]}' === pat[${j}] → advance i and j.`
        : j > 0
        ? `Mismatch text[${i}]='${text[i]}' !== pat[${j}] → fallback j = lps[${j - 1}] = ${lps[j - 1]}.`
        : `Mismatch at j=0 → advance i to ${i + 1}.`,
      variables: { i, j, 'text[i]': text[i]!, 'pat[j]': pattern[j]!, lps: `[${lps.join(',')}]` },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: `i (j=${j})`, index: i, color: match ? 'emerald' : 'amber' }],
      },
      highlights: match ? { done: [`t-${i}`] } : { active: [`t-${i}`] },
    });

    if (match) {
      i++;
      j++;
      if (j === pattern.length) {
        const startIdx = i - j;
        frames.push({
          stepIndex: frames.length,
          lineNumber: 7,
          lineNumbers: { cpp: 13, python: 22, typescript: 7 },
          explanation: `Pattern "${pattern}" found starting at index ${startIdx}!`,
          variables: { matchIndex: startIdx },
          visualState: {
            kind: 'array',
            items,
            pointers: [{ name: 'match', index: startIdx, color: 'emerald' }],
            resultSummary: `Match at index ${startIdx}`,
          },
          highlights: {
            solutionPath: Array.from({ length: pattern.length }, (_, k) => `t-${startIdx + k}`),
          },
        });
        return { algorithmId: 'kmp-pattern-search', approachId: 'kmp', frames, finalResult: String(startIdx) };
      }
    } else if (j > 0) {
      j = lps[j - 1]!;
    } else {
      i++;
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 17, python: 27, typescript: 14 },
    explanation: `Pattern "${pattern}" not found in "${text}" (-1).`,
    variables: { result: -1 },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'Not Found (-1)' },
    highlights: {},
  });

  return { algorithmId: 'kmp-pattern-search', approachId: 'kmp', frames, finalResult: '-1' };
}

export const kmpAlgorithm: AlgorithmDefinition<KmpInput> = {
  id: 'kmp-pattern-search',
  slug: 'kmp-pattern-matching',
  title: 'KMP Pattern Matching',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Linear Pattern Matching',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Strings', 'Prefix Functions'],
  shortDescription: 'Find the first occurrence of a pattern in text in O(n + m) time without backtracking i.',
  problemStatement: 'Given a text string of length n and a pattern string of length m, return the 0-based index of the first occurrence of pattern in text, or -1 if absent, in O(n + m) worst-case time.',
  inputFormat: 'Text string and pattern string.',
  outputFormat: 'First match index or -1.',
  visualExplanation: 'The LPS (Longest Proper Prefix which is also Suffix) array lets pattern index j fall back cleanly on mismatch while text index i never moves backward.',
  examples: [
    { input: 'text = "abxabcabcaby", pattern = "abcaby"', output: '6', explanation: 'Pattern matches at index 6.' },
    { input: 'text = "aaaaa", pattern = "aab"', output: '-1', explanation: 'Pattern does not occur in text.' },
  ],
  constraints: ['1 <= text.length <= 14', '1 <= pattern.length <= 8'],
  intuition: ['Precomputing LPS avoids re-comparing characters we already know match a prefix of the pattern.'],
  keyTakeaways: ['O(n + m) worst-case time vs O(n · m) naive matching.'],
  edgeCases: [{ label: 'Pattern absent', input: 'text="aaaaa", pattern="aab"', expected: '-1' }],
  commonMistakes: ['Moving text pointer i backward on mismatch (defeats KMP linear guarantee).'],
  interviewFollowUps: ['How does the Z-algorithm achieve the same O(n + m) bound?'],
  defaultInput: { text: 'abxabcabcaby', pattern: 'abcaby' },
  rawDefaultInputs: { text: 'abxabcabcaby', pattern: 'abcaby' },
  inputFields: [
    { key: 'text', label: 'Text', placeholder: 'abxabcabcaby', type: 'text' },
    { key: 'pattern', label: 'Pattern', placeholder: 'abcaby', type: 'text' },
  ],
  inputSchema: kmpSchema,
  parseRawInputs: (raw) => {
    const parsed = kmpSchema.safeParse({ text: raw.text ?? '', pattern: raw.pattern ?? '' });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid strings' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'kmp',
      name: 'Knuth-Morris-Pratt LPS (Optimal)',
      tier: 'optimal',
      description: 'Precomputes LPS table and matches in O(n + m) time.',
      intuition: 'Use prefix-suffix overlap to skip redundant comparisons.',
      pseudocode: `lps = buildLPS(pat)\ni = 0, j = 0\nwhile i < n:\n  if text[i] == pat[j]: i++; j++; if j == m: return i - j\n  elif j > 0: j = lps[j - 1]\n  else: i++`,
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(m)',
      complexityExplanation: 'LPS table uses O(m) space; matching takes O(n) steps.',
      codeLanguage: 'typescript',
      displayCode: KMP_CODE,
      generateTrace: generateKmpTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int kmpSearch(const string& text, const string& pat) {
    int m = static_cast<int>(pat.size()), n = static_cast<int>(text.size());
    if (m == 0) return 0;
    vector<int> lps(m, 0);
    for (int i = 1, len = 0; i < m;) {
        if (pat[i] == pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
    }
    for (int i = 0, j = 0; i < n;) {
        if (text[i] == pat[j]) {
            ++i; ++j;
            if (j == m) return i - j;
        } else if (j > 0) j = lps[j - 1];
        else ++i;
    }
    return -1;
}`,
    python: `def kmp_search(text: str, pat: str) -> int:
    m, n = len(pat), len(text)
    if m == 0:
        return 0
    lps = [0] * m
    i, length = 1, 0
    while i < m:
        if pat[i] == pat[length]:
            length += 1
            lps[i] = length
            i += 1
        elif length > 0:
            length = lps[length - 1]
        else:
            lps[i] = 0
            i += 1
    i = j = 0
    while i < n:
        if text[i] == pat[j]:
            i += 1; j += 1
            if j == m:
                return i - j
        elif j > 0:
            j = lps[j - 1]
        else:
            i += 1
    return -1`,
  },
  starterCode: {
    cpp: `int kmpSearch(string text, string pat) {\n    return -1;\n}`,
    python: `def kmp_search(text: str, pat: str) -> int:\n    return -1`,
    typescript: `function kmpSearch(text: string, pat: string): number {\n  return -1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Match', inputSummary: 'text="abxabcabcaby", pat="abcaby"', expectedOutput: '6' },
    { id: 'tc-2', label: 'Miss', inputSummary: 'text="aaaaa", pat="aab"', expectedOutput: '-1' },
  ],
};
