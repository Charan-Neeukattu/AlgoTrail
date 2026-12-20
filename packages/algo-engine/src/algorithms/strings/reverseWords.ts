import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const revWordsSchema = z.object({
  s: z.string().trim().min(1).max(40),
});

type RevWordsInput = z.infer<typeof revWordsSchema>;

const REV_WORDS_CODE = `function reverseWords(s: string): string {
  const words = s.trim().split(/\\s+/);
  let l = 0, r = words.length - 1;
  while (l < r) {
    [words[l], words[r]] = [words[r], words[l]];
    l++; r--;
  }
  return words.join(' ');
}`;

function generateRevWordsTrace({ s }: RevWordsInput): VisualizationTrace {
  const words = s.trim().split(/\s+/);
  const makeItems = () => words.map((value, index) => ({ id: `a-${index}`, index, value }));
  let l = 0;
  let r = words.length - 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 8, python: 2, typescript: 2 },
      eventType: 'init',
      explanation: `Extracted ${words.length} trimmed words: [${words.join(', ')}].`,
      variables: { wordCount: words.length, l, r },
      visualState: {
        kind: 'array',
        items: makeItems(),
        pointers: [
          { name: 'L', index: l, color: 'blue' },
          { name: 'R', index: r, color: 'violet' },
        ],
      },
      highlights: {},
    },
  ];

  while (l < r) {
    const tmp = words[l]!;
    words[l] = words[r]!;
    words[r] = tmp;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 10, python: 2, typescript: 5 },
      eventType: 'swap',
      explanation: `Swap words[${l}] and words[${r}]: [${words.join(', ')}].`,
      variables: { l, r },
      swaps: [[l, r]],
      visualState: {
        kind: 'array',
        items: makeItems(),
        pointers: [
          { name: 'L', index: l, color: 'blue' },
          { name: 'R', index: r, color: 'violet' },
        ],
      },
      highlights: { updated: [`a-${l}`, `a-${r}`] },
    });
    l++;
    r--;
  }

  const res = words.join(' ');
  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 10, python: 2, typescript: 8 },
    eventType: 'complete',
    explanation: `Reversed words: "${res}".`,
    variables: { result: res },
    visualState: { kind: 'array', items: makeItems(), pointers: [], resultSummary: res },
    highlights: { solutionPath: makeItems().map((x) => x.id) },
  });

  return { algorithmId: 'reverse-words-string', approachId: 'two-pointers', frames, finalResult: res };
}

export const reverseWordsStringAlgorithm: AlgorithmDefinition<RevWordsInput> = {
  id: 'reverse-words-string',
  slug: 'reverse-words-string',
  title: 'Reverse Words in a String',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Basic String Operations',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Reverse the order of space-separated words while collapsing extra spaces.',
  problemStatement: 'Given an input string s, reverse the order of the words and return them joined by a single space (no leading/trailing/multiple spaces).',
  inputFormat: 'String s.',
  outputFormat: 'Single-space-joined reversed words.',
  visualExplanation: 'Tokenize words skipping extra whitespace, then swap word positions from both ends inward.',
  examples: [
    { input: 's = "  the sky  is blue "', output: 'blue is sky the', explanation: 'Extra spaces removed and words reversed.' },
    { input: 's = "  hello  "', output: 'hello', explanation: 'Single word trimmed of surrounding spaces.' },
  ],
  constraints: ['1 <= s.length <= 10^4'],
  intuition: ['In languages with mutable strings (C++), reverse the entire string then reverse each word in-place for O(1) space.'],
  keyTakeaways: ['Cleanly handles leading, trailing, and duplicate spaces.'],
  edgeCases: [{ label: 'Single word', input: 's = "  hello  "', expected: 'hello' }],
  commonMistakes: ['Leaving multiple consecutive spaces between words.'],
  interviewFollowUps: ['How to do this in-place with O(1) extra space in C++?'],
  defaultInput: { s: 'the sky is blue' },
  rawDefaultInputs: { s: 'the sky is blue' },
  inputFields: [{ key: 's', label: 'Sentence', placeholder: 'the sky is blue', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = revWordsSchema.safeParse({ s: raw.s ?? '' });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Sentence must be 1–40 chars.' };
  },
  inputSchema: revWordsSchema,
  approaches: [
    {
      id: 'two-pointers',
      name: 'Tokenize & Two-Pointer Reverse',
      tier: 'optimal',
      description: 'Split on whitespace and swap words from outer ends inward.',
      intuition: 'Two-pointer swap reverses word sequence in linear time.',
      pseudocode: 'words = split(trim(s)); reverse(words); return join(words, " ")',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Linear scan and word storage.',
      codeLanguage: 'typescript',
      displayCode: REV_WORDS_CODE,
      generateTrace: generateRevWordsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <sstream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n  string line; getline(cin, line);\n  stringstream ss(line); vector<string> w; string tok;\n  while (ss >> tok) w.push_back(tok);\n  for (int i = (int)w.size() - 1; i >= 0; i--) cout << w[i] << (i ? " " : "");\n  return 0;\n}`,
    python: `import sys\nprint(' '.join(sys.stdin.read().split()[::-1]))`,
  },
  starterCode: {
    cpp: `#include <string>\nusing namespace std;\nstring reverseWords(string s) { return ""; }`,
    python: `def reverse_words(s: str) -> str:\n    return ""`,
    typescript: REV_WORDS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'the sky is blue', expectedOutput: 'blue is sky the' },
    { id: 'tc-2', label: 'Extra Spaces', inputSummary: '  hello   world  ', expectedOutput: 'world hello' },
  ],
};
