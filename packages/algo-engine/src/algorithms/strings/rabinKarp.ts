import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const rkSchema = z.object({
  text: z.string().trim().min(1).max(20),
  pattern: z.string().trim().min(1).max(10),
});

type RkInput = z.infer<typeof rkSchema>;

const RK_CODE = `function rabinKarp(text: string, pat: string): number {
  const n = text.length, m = pat.length;
  if (m > n) return -1;
  const base = 256, mod = 1000000007;
  let patHash = 0, winHash = 0, h = 1;
  for (let i = 0; i < m - 1; i++) h = (h * base) % mod;
  for (let i = 0; i < m; i++) {
    patHash = (patHash * base + pat.charCodeAt(i)) % mod;
    winHash = (winHash * base + text.charCodeAt(i)) % mod;
  }
  for (let i = 0; i <= n - m; i++) {
    if (patHash === winHash && text.slice(i, i + m) === pat) return i;
    if (i < n - m) {
      winHash = ((winHash - text.charCodeAt(i) * h) * base + text.charCodeAt(i + m)) % mod;
      if (winHash < 0) winHash += mod;
    }
  }
  return -1;
}`;

function generateRkTrace({ text, pattern }: RkInput): VisualizationTrace {
  const items = text.split('').map((ch, index) => ({ id: `a-${index}`, index, value: ch }));
  const n = text.length;
  const m = pattern.length;
  if (m > n) {
    return {
      algorithmId: 'rabin-karp-rolling-hash',
      approachId: 'rolling-hash',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 3,
          lineNumbers: { cpp: 5, python: 2, typescript: 3 },
          eventType: 'complete',
          explanation: `Pattern length ${m} > text length ${n}: returning -1.`,
          variables: { result: -1 },
          visualState: { kind: 'array', items, pointers: [], resultSummary: '-1' },
          highlights: {},
        },
      ],
      finalResult: '-1',
    };
  }

  const base = 31;
  const mod = 1000000007;
  let patHash = 0;
  let winHash = 0;
  let h = 1;
  for (let i = 0; i < m - 1; i++) h = (h * base) % mod;
  for (let i = 0; i < m; i++) {
    patHash = (patHash * base + pattern.charCodeAt(i)) % mod;
    winHash = (winHash * base + text.charCodeAt(i)) % mod;
  }

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 9,
      lineNumbers: { cpp: 5, python: 2, typescript: 9 },
      eventType: 'init',
      explanation: `Pattern "${pattern}" hash = ${patHash}. Slide ${m}-char window over "${text}".`,
      variables: { patHash, winHash, m },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  let found = -1;
  for (let i = 0; i <= n - m; i++) {
    const hashMatch = patHash === winHash;
    const exact = hashMatch && text.slice(i, i + m) === pattern;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 12,
      lineNumbers: { cpp: 6, python: 3, typescript: 12 },
      eventType: 'compare',
      explanation: `Window [${i}..${i + m - 1}] ("${text.slice(i, i + m)}"): winHash=${winHash} ${exact ? '== patHash (MATCH!)' : '!= patHash'}.`,
      variables: { i, winHash, patHash, exact },
      visualState: { kind: 'array', items, pointers: [{ name: 'i', index: i, color: 'cyan' }], range: { start: i, end: i + m - 1, label: 'Window' } },
      highlights: exact ? { solutionPath: Array.from({ length: m }, (_, k) => `a-${i + k}`) } : { comparing: [`a-${i}`] },
    });
    if (exact) {
      found = i;
      break;
    }
    if (i < n - m) {
      winHash = ((winHash - text.charCodeAt(i) * h) * base + text.charCodeAt(i + m)) % mod;
      if (winHash < 0) winHash += mod;
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 18,
    lineNumbers: { cpp: 7, python: 3, typescript: 18 },
    eventType: 'complete',
    explanation: found >= 0 ? `First match at index ${found}.` : `Pattern not found (-1).`,
    variables: { firstIndex: found },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Index = ${found}` },
    highlights: found >= 0 ? { solutionPath: Array.from({ length: m }, (_, k) => `a-${found + k}`) } : {},
  });

  return { algorithmId: 'rabin-karp-rolling-hash', approachId: 'rolling-hash', frames, finalResult: String(found) };
}

export const rabinKarpAlgorithm: AlgorithmDefinition<RkInput> = {
  id: 'rabin-karp-rolling-hash',
  slug: 'rabin-karp-rolling-hash',
  title: 'Rabin-Karp Rolling Hash Search',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Pattern Matching & Rolling Hash',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['KMP Pattern Matching'],
  shortDescription: 'Find first occurrence of pattern in text in O(n + m) average time using polynomial rolling hash.',
  problemStatement: 'Given strings text and pattern, return the 0-based index of the first occurrence of pattern in text, or -1 if absent, using Rabin-Karp rolling hashing.',
  inputFormat: 'Strings text and pattern.',
  outputFormat: 'First match index or -1.',
  visualExplanation: 'Compute hash of pattern and first window; slide the window in O(1) by subtracting the outgoing left character and adding the incoming right character.',
  examples: [
    { input: 'text="abracadabra", pattern="cada"', output: '4', explanation: '"cada" starts at index 4.' },
    { input: 'text="ab", pattern="abc"', output: '-1', explanation: 'Pattern longer than text cannot match.' },
  ],
  constraints: ['1 <= m <= n <= 10^5'],
  intuition: ['Always verify exact character equality on hash hits to guard against hash collisions.'],
  keyTakeaways: ['O(n + m) average time, O(1) extra space.'],
  edgeCases: [{ label: 'Pattern longer than text', input: 'text="ab", pattern="abc"', expected: '-1' }],
  commonMistakes: ['Negative modulo results in C++ without adding mod back.'],
  interviewFollowUps: ['Why use double hashing in competitive programming?'],
  defaultInput: { text: 'abracadabra', pattern: 'cada' },
  rawDefaultInputs: { text: 'abracadabra', pattern: 'cada' },
  inputFields: [
    { key: 'text', label: 'Text', placeholder: 'abracadabra', type: 'text' },
    { key: 'pattern', label: 'Pattern', placeholder: 'cada', type: 'text' },
  ],
  parseRawInputs: (raw) => {
    const parsed = rkSchema.safeParse({ text: raw.text ?? '', pattern: raw.pattern ?? '' });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Text (1–20) and pattern (1–10) required.' };
  },
  inputSchema: rkSchema,
  approaches: [
    {
      id: 'rolling-hash',
      name: 'Polynomial Rolling Hash',
      tier: 'optimal',
      description: 'Slide hash in O(1) and verify collisions.',
      intuition: 'Avoids re-hashing the whole m-char window at every shift.',
      pseudocode: 'roll winHash = ((winHash - txt[i]*h)*base + txt[i+m]) % mod',
      timeComplexity: 'O(n + m) avg',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(1) per slide plus O(m) on hash matches.',
      codeLanguage: 'typescript',
      displayCode: RK_CODE,
      generateTrace: generateRkTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n  string t, p; if (!(cin >> t >> p)) return 0;\n  size_t pos = t.find(p);\n  cout << (pos == string::npos ? -1 : (int)pos);\n  return 0;\n}`,
    python: `import sys\nt, p = sys.stdin.read().strip().split()[:2]\nprint(t.find(p))`,
  },
  starterCode: {
    cpp: `#include <string>\nusing namespace std;\nint rabinKarp(string text, string pattern) { return -1; }`,
    python: `def rabin_karp(text: str, pattern: str) -> int:\n    return -1`,
    typescript: RK_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Found', inputSummary: 'abracadabra cada', expectedOutput: '4' },
    { id: 'tc-2', label: 'Not Found', inputSummary: 'hello world', expectedOutput: '-1' },
  ],
};
