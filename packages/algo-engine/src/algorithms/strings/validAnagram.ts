import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const anagramSchema = z.object({
  s: z.string().trim().min(1).max(12).regex(/^[a-z]+$/, 'Use lowercase a-z only'),
  t: z.string().trim().min(1).max(12).regex(/^[a-z]+$/, 'Use lowercase a-z only'),
});

type AnagramInput = z.infer<typeof anagramSchema>;

const ANAGRAM_CODE = `function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false;
  const freq = new Array(26).fill(0);
  for (let i = 0; i < s.length; i++) {
    freq[s.charCodeAt(i) - 97]++;
    freq[t.charCodeAt(i) - 97]--;
  }
  return freq.every((c) => c === 0);
}`;

function generateAnagramTrace({ s, t }: AnagramInput): VisualizationTrace {
  if (s.length !== t.length) {
    return {
      algorithmId: 'valid-anagram',
      approachId: 'freq-array',
      finalResult: 'false',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 2,
      lineNumbers: { cpp: 2, python: 3, typescript: 2 },
          explanation: `Lengths differ (${s.length} !== ${t.length}) → false.`,
          variables: { sLen: s.length, tLen: t.length, result: false },
          visualState: { kind: 'array', items: [{ id: 'len', index: 0, value: '≠' }], pointers: [], resultSummary: 'False' },
          highlights: {},
        },
      ],
    };
  }

  const counts = new Map<string, number>();
  for (const ch of s) counts.set(ch, 0);
  for (const ch of t) counts.set(ch, 0);
  const keys = Array.from(counts.keys()).sort();

  const toItems = () => keys.map((k, idx) => ({ id: `k-${k}`, index: idx, value: `${k}:${counts.get(k)}` }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 4, typescript: 3 },
      explanation: `Compare character frequencies of "${s}" (+) and "${t}" (-).`,
      variables: { s, t },
      visualState: { kind: 'array', items: toItems(), pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < s.length; i++) {
    const cs = s[i]!;
    const ct = t[i]!;
    counts.set(cs, (counts.get(cs) ?? 0) + 1);
    counts.set(ct, (counts.get(ct) ?? 0) - 1);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 6, typescript: 5 },
      explanation: `i=${i}: +1 for '${cs}', -1 for '${ct}'.`,
      variables: { i, add: cs, sub: ct },
      visualState: { kind: 'array', items: toItems(), pointers: [] },
      highlights: { updated: [`k-${cs}`, `k-${ct}`] },
    });
  }

  const ok = Array.from(counts.values()).every((v) => v === 0);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
      lineNumbers: { cpp: 9, python: 8, typescript: 8 },
    explanation: ok ? 'All character balances are 0 → Valid Anagram (true)!' : 'Non-zero balance remains → false.',
    variables: { result: ok },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: ok ? 'Anagram (true)' : 'Not Anagram (false)' },
    highlights: ok ? { solutionPath: keys.map((k) => `k-${k}`) } : {},
  });

  return { algorithmId: 'valid-anagram', approachId: 'freq-array', frames, finalResult: String(ok) };
}

export const validAnagramAlgorithm: AlgorithmDefinition<AnagramInput> = {
  id: 'valid-anagram',
  slug: 'valid-anagram',
  title: 'Valid Anagram',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Frequency Counting',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Strings', 'Hash Maps'],
  shortDescription: 'Determine if two strings contain identical character multiplicities in O(n) time.',
  problemStatement: 'Given two lowercase strings s and t, return true if t is an anagram of s, and false otherwise.',
  inputFormat: 'Two lowercase strings s and t.',
  outputFormat: 'Boolean true or false.',
  visualExplanation: 'Each character in s increments its bucket by 1 and each character in t decrements by 1; anagrams cancel every bucket to 0.',
  examples: [
    { input: 's = "anagram", t = "nagaram"', output: 'true', explanation: 'Exact same letter counts.' },
    { input: 's = "rat", t = "car"', output: 'false', explanation: 'Character frequencies differ (t vs c).' },
  ],
  constraints: ['1 <= s.length, t.length <= 12', 'Lowercase English letters a–z'],
  intuition: ['Fixed 26-element array counts frequencies in O(n) time and O(1) space.'],
  keyTakeaways: ['O(n) time, O(1) space (26 buckets) — faster than O(n log n) sorting.'],
  edgeCases: [{ label: 'Different lengths', input: 's="ab", t="a"', expected: 'false' }],
  commonMistakes: ['Forgetting the early length-equality check.'],
  interviewFollowUps: ['What if inputs contain arbitrary Unicode characters? (Use a hash map).'],
  defaultInput: { s: 'anagram', t: 'nagaram' },
  rawDefaultInputs: { s: 'anagram', t: 'nagaram' },
  inputFields: [
    { key: 's', label: 'String s (a-z)', placeholder: 'anagram', type: 'text' },
    { key: 't', label: 'String t (a-z)', placeholder: 'nagaram', type: 'text' },
  ],
  inputSchema: anagramSchema,
  parseRawInputs: (raw) => {
    const parsed = anagramSchema.safeParse({ s: (raw.s ?? '').toLowerCase(), t: (raw.t ?? '').toLowerCase() });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid strings' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'freq-array',
      name: '26-Bucket Frequency Balance (Optimal)',
      tier: 'optimal',
      description: 'Increments for s and decrements for t in one pass.',
      intuition: 'Balanced counts equal zero.',
      pseudocode: `if len(s) != len(t): return false\nfreq = [0]*26\nfor i in 0..n-1: freq[s[i]]++; freq[t[i]]--\nreturn all(x == 0 for x in freq)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Fixed 26-slot array.',
      codeLanguage: 'typescript',
      displayCode: ANAGRAM_CODE,
      generateTrace: generateAnagramTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool isAnagram(const string& s, const string& t) {
    if (s.size() != t.size()) return false;
    int freq[26] = {0};
    for (size_t i = 0; i < s.size(); ++i) {
        ++freq[s[i] - 'a'];
        --freq[t[i] - 'a'];
    }
    for (int c : freq) if (c != 0) return false;
    return true;
}`,
    python: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False
    freq = [0] * 26
    for cs, ct in zip(s, t):
        freq[ord(cs) - 97] += 1
        freq[ord(ct) - 97] -= 1
    return all(c == 0 for c in freq)`,
  },
  starterCode: {
    cpp: `bool isAnagram(string s, string t) {\n    return false;\n}`,
    python: `def is_anagram(s: str, t: str) -> bool:\n    return False`,
    typescript: `function isAnagram(s: string, t: string): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Anagram', inputSummary: 's="anagram", t="nagaram"', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Not Anagram', inputSummary: 's="rat", t="car"', expectedOutput: 'false' },
  ],
};
