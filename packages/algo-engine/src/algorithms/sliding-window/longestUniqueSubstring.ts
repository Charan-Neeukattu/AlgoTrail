import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const lusSchema = z.object({
  s: z.string().trim().min(1, 'String cannot be empty').max(14, 'Max 14 characters'),
});

type LusInput = z.infer<typeof lusSchema>;

const LUS_CODE = `function lengthOfLongestSubstring(s: string): number {
  const lastSeen = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if (lastSeen.has(ch) && lastSeen.get(ch)! >= left) {
      left = lastSeen.get(ch)! + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}`;

function generateLusTrace({ s }: LusInput): VisualizationTrace {
  const items = s.split('').map((ch, idx) => ({ id: `c-${idx}`, index: idx, value: ch }));
  const lastSeen = new Map<string, number>();
  let left = 0;
  let best = 0;
  const frames: StepFrame[] = [];

  for (let right = 0; right < s.length; right++) {
    const ch = s[right]!;
    if (lastSeen.has(ch) && lastSeen.get(ch)! >= left) {
      left = lastSeen.get(ch)! + 1;
    }
    lastSeen.set(ch, right);
    best = Math.max(best, right - left + 1);

    frames.push({
      stepIndex: frames.length,
      lineNumber: 10,
      lineNumbers: { cpp: 9, python: 8, typescript: 10 },
      explanation: `Window [${left}..${right}] ("${s.slice(left, right + 1)}"): len=${right - left + 1}, best=${best}.`,
      variables: { left, right, char: ch, windowLen: right - left + 1, best },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: left, color: 'cyan' },
          { name: 'R', index: right, color: 'violet' },
        ],
        range: { start: left, end: right, label: `Best = ${best}` },
      },
      highlights: {
        done: Array.from({ length: right - left + 1 }, (_, k) => `c-${left + k}`),
      },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 11, python: 9, typescript: 12 },
    explanation: `Longest unique substring length is ${best}.`,
    variables: { result: best },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Max Length = ${best}` },
    highlights: {},
  });

  return { algorithmId: 'longest-unique-substring', approachId: 'sliding-window', frames, finalResult: String(best) };
}

export const longestUniqueSubstringAlgorithm: AlgorithmDefinition<LusInput> = {
  id: 'longest-unique-substring',
  slug: 'longest-substring-without-repeating-characters',
  title: 'Longest Unique Substring',
  topic: 'sliding-window',
  topicLabel: 'Sliding Window',
  subtopic: 'Variable Window',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Strings', 'Hash Maps'],
  shortDescription: 'Find the length of the longest substring without repeating characters in O(n) time.',
  problemStatement: 'Given a string s, find the length of the longest contiguous substring that contains no duplicate characters.',
  inputFormat: 'Non-empty string s.',
  outputFormat: 'Integer length of longest unique substring.',
  visualExplanation: 'Right pointer expands the window; if s[right] already lies inside [left..right-1], left jumps directly past its previous occurrence.',
  examples: [
    { input: 's = "abcabcbb"', output: '3', explanation: '"abc" has length 3.' },
    { input: 's = "bbbbb"', output: '1', explanation: 'All characters are identical, so longest unique substring is "b" (1).' },
  ],
  constraints: ['1 <= s.length <= 14'],
  intuition: ['Storing the last-seen index lets `left` jump in O(1) without shrinking one character at a time.'],
  keyTakeaways: ['O(n) time and O(min(n, Σ)) space.'],
  edgeCases: [{ label: 'All identical', input: 's="bbbbb"', expected: '1' }],
  commonMistakes: ['Moving `left` backward when `lastSeen[ch] < left` (must use `max(left, lastSeen[ch] + 1)`).'],
  interviewFollowUps: ['How do you generalize to Longest Substring with At Most K Distinct Characters?'],
  defaultInput: { s: 'abcabcbb' },
  rawDefaultInputs: { s: 'abcabcbb' },
  inputFields: [{ key: 's', label: 'String (s)', placeholder: 'abcabcbb', type: 'text' }],
  inputSchema: lusSchema,
  parseRawInputs: (raw) => {
    const parsed = lusSchema.safeParse({ s: raw.s ?? '' });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid string' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'sliding-window',
      name: 'Last-Seen Jump Window (Optimal)',
      tier: 'optimal',
      description: 'Jumps left pointer past duplicate characters in O(1).',
      intuition: 'Maintain duplicate-free invariant on [left..right].',
      pseudocode: `left = 0, best = 0, seen = {}\nfor right, ch in enumerate(s):\n  if ch in seen and seen[ch] >= left:\n    left = seen[ch] + 1\n  seen[ch] = right\n  best = max(best, right - left + 1)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(min(n, Σ))',
      complexityExplanation: 'Single pass over string.',
      codeLanguage: 'typescript',
      displayCode: LUS_CODE,
      generateTrace: generateLusTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int lengthOfLongestSubstring(const string& s) {
    int last[256];
    fill(begin(last), end(last), -1);
    int left = 0, best = 0;
    for (int r = 0; r < static_cast<int>(s.size()); ++r) {
        unsigned char ch = static_cast<unsigned char>(s[r]);
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = r;
        best = max(best, r - left + 1);
    }
    return best;
}`,
    python: `def length_of_longest_substring(s: str) -> int:
    last: dict[str, int] = {}
    left = best = 0
    for r, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = r
        best = max(best, r - left + 1)
    return best`,
  },
  starterCode: {
    cpp: `int lengthOfLongestSubstring(string s) {\n    return 0;\n}`,
    python: `def length_of_longest_substring(s: str) -> int:\n    return 0`,
    typescript: `function lengthOfLongestSubstring(s: string): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 's="abcabcbb"', expectedOutput: '3' },
    { id: 'tc-2', label: 'All Same', inputSummary: 's="bbbbb"', expectedOutput: '1' },
  ],
};
