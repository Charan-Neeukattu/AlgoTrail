import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const mwsSchema = z.object({
  s: z.string().trim().min(1).max(14),
  t: z.string().trim().min(1).max(8),
});

type MwsInput = z.infer<typeof mwsSchema>;

const MWS_CODE = `function minWindow(s: string, t: string): string {
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length, left = 0, bestLen = Infinity, bestStart = 0;

  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if ((need.get(c) ?? 0) > 0) missing--;
    need.set(c, (need.get(c) ?? 0) - 1);

    while (missing === 0) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const lc = s[left++];
      need.set(lc, (need.get(lc) ?? 0) + 1);
      if (need.get(lc)! > 0) missing++;
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestStart, bestStart + bestLen);
}`;

function generateMwsTrace({ s, t }: MwsInput): VisualizationTrace {
  const items = s.split('').map((ch, idx) => ({ id: `c-${idx}`, index: idx, value: ch }));
  const need = new Map<string, number>();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let missing = t.length;
  let left = 0;
  let bestLen = Infinity;
  let bestStart = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 3, typescript: 3 },
      explanation: `Scan "${s}" for the shortest window containing all characters of "${t}".`,
      variables: { missing, sLen: s.length, tLen: t.length },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'L', index: 0, color: 'cyan' }],
      },
      highlights: {},
    },
  ];

  for (let right = 0; right < s.length; right++) {
    const c = s[right]!;
    if ((need.get(c) ?? 0) > 0) missing--;
    need.set(c, (need.get(c) ?? 0) - 1);

    while (missing === 0) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      frames.push({
        stepIndex: frames.length,
        lineNumber: 13,
        lineNumbers: { cpp: 9, python: 13, typescript: 13 },
        explanation: `Valid window [${left}..${right}] ("${s.slice(left, right + 1)}"). Best so far: "${s.slice(bestStart, bestStart + bestLen)}".`,
        variables: { left, right, missing, best: s.slice(bestStart, bestStart + bestLen) },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            { name: 'L', index: left, color: 'cyan' },
            { name: 'R', index: right, color: 'violet' },
          ],
          range: { start: left, end: right, label: 'Valid Window' },
        },
        highlights: { done: Array.from({ length: right - left + 1 }, (_, k) => `c-${left + k}`) },
      });
      const lc = s[left++]!;
      need.set(lc, (need.get(lc) ?? 0) + 1);
      if (need.get(lc)! > 0) missing++;
    }
  }

  const ans = bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 21,
    lineNumbers: { cpp: 14, python: 20, typescript: 21 },
    explanation: ans ? `Minimum window substring: "${ans}".` : 'No valid window exists ("").',
    variables: { result: ans || '""' },
    visualState: {
      kind: 'array',
      items,
      pointers: [],
      resultSummary: ans ? `Min Window = "${ans}"` : 'None ("")',
    },
    highlights: ans
      ? { solutionPath: Array.from({ length: bestLen }, (_, k) => `c-${bestStart + k}`) }
      : {},
  });

  return { algorithmId: 'min-window-substring', approachId: 'sliding-window', frames, finalResult: ans || '""' };
}

export const minWindowSubstringAlgorithm: AlgorithmDefinition<MwsInput> = {
  id: 'min-window-substring',
  slug: 'minimum-window-substring',
  title: 'Minimum Window Substring',
  topic: 'sliding-window',
  topicLabel: 'Sliding Window',
  subtopic: 'Frequency Deficit Window',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Longest Unique Substring', 'Hash Maps'],
  shortDescription: 'Find the shortest substring of s containing all characters of t (with multiplicity).',
  problemStatement: 'Given strings s and t, return the minimum-length contiguous substring of s that contains every character in t including duplicates, or "" if none exists.',
  inputFormat: 'Source string s and target string t.',
  outputFormat: 'Minimum window substring or "".',
  visualExplanation: 'Expand right until missing === 0 (window covers t), then contract left greedily to minimize length while maintaining coverage.',
  examples: [
    { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"', explanation: '"BANC" is the shortest substring containing A, B, and C.' },
    { input: 's = "a", t = "aa"', output: '""', explanation: 's has only one "a", so no window can cover "aa".' },
  ],
  constraints: ['1 <= s.length <= 14', '1 <= t.length <= 8'],
  intuition: ['Tracking `missing` count avoids re-scanning the 128-character frequency map on every step.'],
  keyTakeaways: ['O(|s| + |t|) time and O(1) space for fixed ASCII alphabet.'],
  edgeCases: [{ label: 'Impossible', input: 's="a", t="aa"', expected: '""' }],
  commonMistakes: ['Decrementing `missing` even when `need[c] <= 0` (over-counting extra copies).'],
  interviewFollowUps: ['How do you find all start indices of anagrams of t in s?'],
  defaultInput: { s: 'ADOBECODEBANC', t: 'ABC' },
  rawDefaultInputs: { s: 'ADOBECODEBANC', t: 'ABC' },
  inputFields: [
    { key: 's', label: 'Source String (s)', placeholder: 'ADOBECODEBANC', type: 'text' },
    { key: 't', label: 'Target String (t)', placeholder: 'ABC', type: 'text' },
  ],
  inputSchema: mwsSchema,
  parseRawInputs: (raw) => {
    const parsed = mwsSchema.safeParse({ s: raw.s ?? '', t: raw.t ?? '' });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid strings' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'sliding-window',
      name: 'Expand-Contract Deficit Window (Optimal)',
      tier: 'optimal',
      description: 'Tracks missing character count in O(|s| + |t|) time.',
      intuition: 'Expand until valid, shrink until invalid.',
      pseudocode: `need = Counter(t); missing = len(t)\nfor right in 0..n-1:\n  if need[s[right]] > 0: missing--\n  need[s[right]]--\n  while missing == 0:\n    update best; shrink left`,
      timeComplexity: 'O(|s| + |t|)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Each pointer moves at most |s| times.',
      codeLanguage: 'typescript',
      displayCode: MWS_CODE,
      generateTrace: generateMwsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `string minWindow(const string& s, const string& t) {
    int need[256] = {0};
    for (unsigned char c : t) ++need[c];
    int missing = static_cast<int>(t.size()), left = 0, bestLen = 1e9, bestStart = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        unsigned char c = static_cast<unsigned char>(s[r]);
        if (need[c]-- > 0) --missing;
        while (missing == 0) {
            if (r - left + 1 < bestLen) { bestLen = r - left + 1; bestStart = left; }
            unsigned char lc = static_cast<unsigned char>(s[left++]);
            if (++need[lc] > 0) ++missing;
        }
    }
    return bestLen == 1e9 ? "" : s.substr(bestStart, bestLen);
}`,
    python: `from collections import Counter
def min_window(s: str, t: str) -> str:
    need = Counter(t)
    missing = len(t)
    left = best_start = 0
    best_len = float('inf')
    for r, c in enumerate(s):
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if r - left + 1 < best_len:
                best_len = r - left + 1
                best_start = left
            lc = s[left]
            need[lc] += 1
            if need[lc] > 0:
                missing += 1
            left += 1
    return "" if best_len == float('inf') else s[best_start:best_start + int(best_len)]`,
  },
  starterCode: {
    cpp: `string minWindow(string s, string t) {\n    return "";\n}`,
    python: `def min_window(s: str, t: str) -> str:\n    return ""`,
    typescript: `function minWindow(s: string, t: string): string {\n  return "";\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 's="ADOBECODEBANC", t="ABC"', expectedOutput: '"BANC"' },
    { id: 'tc-2', label: 'Impossible', inputSummary: 's="a", t="aa"', expectedOutput: '""' },
  ],
};
