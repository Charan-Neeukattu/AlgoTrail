import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const palSchema = z.object({
  s: z.string().trim().min(1, 'String cannot be empty').max(14, 'Max 14 characters'),
});

type PalInput = z.infer<typeof palSchema>;

const PAL_CODE = `function isPalindrome(s: string): boolean {
  let l = 0, r = s.length - 1;
  while (l < r) {
    if (s[l] !== s[r]) return false;
    l++;
    r--;
  }
  return true;
}`;

function generatePalTrace({ s }: PalInput): VisualizationTrace {
  const chars = s.split('');
  const items = chars.map((ch, idx) => ({ id: `c-${idx}`, index: idx, value: ch }));
  let l = 0;
  let r = chars.length - 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Initialize two pointers at l=${l} and r=${r} for "${s}".`,
      variables: { l, r, length: chars.length },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: l, color: 'cyan' },
          { name: 'R', index: r, color: 'violet' },
        ],
      },
      highlights: {},
    },
  ];

  while (l < r) {
    const match = chars[l] === chars[r];
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 4, typescript: 4 },
      explanation: `Compare s[${l}] ('${chars[l]}') and s[${r}] ('${chars[r]}'): ${match ? 'match' : 'mismatch!'}.`,
      variables: { l, r, 's[l]': chars[l]!, 's[r]': chars[r]!, match },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: l, color: 'cyan' },
          { name: 'R', index: r, color: 'violet' },
        ],
      },
      highlights: match ? { done: [`c-${l}`, `c-${r}`] } : { active: [`c-${l}`, `c-${r}`] },
    });
    if (!match) {
      return { algorithmId: 'valid-palindrome', approachId: 'two-pointers', frames, finalResult: 'false' };
    }
    l++;
    r--;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
      lineNumbers: { cpp: 7, python: 8, typescript: 8 },
    explanation: `"${s}" is a palindrome (true)!`,
    variables: { result: true },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'Palindrome (true)' },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'valid-palindrome', approachId: 'two-pointers', frames, finalResult: 'true' };
}

export const validPalindromeAlgorithm: AlgorithmDefinition<PalInput> = {
  id: 'valid-palindrome',
  slug: 'valid-palindrome',
  title: 'Palindrome Check (Two Pointers)',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Two Pointers',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Strings', 'Two Pointers'],
  shortDescription: 'Check whether a string reads the same forward and backward in O(1) space.',
  problemStatement: 'Given a string s, return true if it is a palindrome (reads the same forward and backward), or false otherwise.',
  inputFormat: 'Non-empty string s.',
  outputFormat: 'Boolean true or false.',
  visualExplanation: 'Two pointers start at opposite ends and walk inward, verifying symmetric characters.',
  examples: [
    { input: 's = "racecar"', output: 'true', explanation: 'All symmetric pairs match.' },
    { input: 's = "hello"', output: 'false', explanation: 'Outer characters h and o do not match.' },
  ],
  constraints: ['1 <= s.length <= 14'],
  intuition: ['Comparing ends inward avoids allocating a reversed copy of the string.'],
  keyTakeaways: ['O(n) time and O(1) extra space.'],
  edgeCases: [{ label: 'Single char', input: 's = "a"', expected: 'true' }],
  commonMistakes: ['Allocating a reversed string copy when O(1) space is expected.'],
  interviewFollowUps: ['How do you ignore non-alphanumeric characters and case?'],
  defaultInput: { s: 'racecar' },
  rawDefaultInputs: { s: 'racecar' },
  inputFields: [{ key: 's', label: 'String (s)', placeholder: 'racecar', type: 'text' }],
  inputSchema: palSchema,
  parseRawInputs: (raw) => {
    const parsed = palSchema.safeParse({ s: raw.s ?? '' });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid string' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'two-pointers',
      name: 'Inward Two Pointers (Optimal)',
      tier: 'optimal',
      description: 'Compares s[l] and s[r] moving inward.',
      intuition: 'Symmetry around the center.',
      pseudocode: `l = 0, r = n - 1\nwhile l < r:\n  if s[l] != s[r]: return false\n  l++; r--\nreturn true`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most n/2 character comparisons.',
      codeLanguage: 'typescript',
      displayCode: PAL_CODE,
      generateTrace: generatePalTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool isPalindrome(const string& s) {
    int l = 0, r = static_cast<int>(s.size()) - 1;
    while (l < r) {
        if (s[l] != s[r]) return false;
        ++l; --r;
    }
    return true;
}`,
    python: `def is_palindrome(s: str) -> bool:
    l, r = 0, len(s) - 1
    while l < r:
        if s[l] != s[r]:
            return False
        l += 1
        r -= 1
    return True`,
  },
  starterCode: {
    cpp: `bool isPalindrome(string s) {\n    return false;\n}`,
    python: `def is_palindrome(s: str) -> bool:\n    return False`,
    typescript: `function isPalindrome(s: string): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Palindrome', inputSummary: 's="racecar"', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Not Palindrome', inputSummary: 's="hello"', expectedOutput: 'false' },
  ],
};
