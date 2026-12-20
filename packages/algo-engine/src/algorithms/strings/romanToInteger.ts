import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const romanSchema = z.object({
  s: z.string().trim().min(1).max(15).regex(/^[IVXLCDM]+$/i, 'Use valid Roman numerals I,V,X,L,C,D,M'),
});

type RomanInput = z.infer<typeof romanSchema>;

const ROMAN_VAL: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

const ROMAN_CODE = `function romanToInt(s: string): number {
  const val: Record<string, number> = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const curr = val[s[i]], next = i + 1 < s.length ? val[s[i + 1]] : 0;
    if (curr < next) total -= curr;
    else total += curr;
  }
  return total;
}`;

function generateRomanTrace({ s }: RomanInput): VisualizationTrace {
  const upper = s.toUpperCase();
  const items = upper.split('').map((ch, index) => ({ id: `a-${index}`, index, value: ch }));
  let total = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 6, python: 3, typescript: 3 },
      eventType: 'init',
      explanation: `Convert Roman numeral "${upper}" to integer.`,
      variables: { total: 0 },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < upper.length; i++) {
    const curr = ROMAN_VAL[upper[i]!]!;
    const next = i + 1 < upper.length ? ROMAN_VAL[upper[i + 1]!]! : 0;
    const sub = curr < next;
    total += sub ? -curr : curr;
    frames.push({
      stepIndex: frames.length,
      lineNumber: sub ? 6 : 7,
      lineNumbers: sub ? { cpp: 9, python: 7, typescript: 6 } : { cpp: 9, python: 7, typescript: 7 },
      eventType: 'update',
      explanation: `${upper[i]}=${curr}${next ? ` vs next ${upper[i + 1]}=${next}` : ''}: ${sub ? `subtract ${curr}` : `add ${curr}`} → total = ${total}.`,
      variables: { i, symbol: upper[i]!, val: curr, total },
      visualState: { kind: 'array', items, pointers: [{ name: 'i', index: i, color: 'cyan' }] },
      highlights: sub ? { comparing: [`a-${i}`] } : { done: [`a-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 11, python: 8, typescript: 9 },
    eventType: 'complete',
    explanation: `"${upper}" = ${total}.`,
    variables: { result: total },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `${upper} = ${total}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'roman-to-integer', approachId: 'lookahead', frames, finalResult: String(total) };
}

export const romanToIntegerAlgorithm: AlgorithmDefinition<RomanInput> = {
  id: 'roman-to-integer',
  slug: 'roman-to-integer',
  title: 'Roman Numeral to Integer',
  topic: 'strings',
  topicLabel: 'Strings',
  subtopic: 'Parsing & Symbol Mapping',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: [],
  shortDescription: 'Convert a Roman numeral string to an integer using single-character lookahead.',
  problemStatement: 'Given a Roman numeral string s containing I, V, X, L, C, D, M, convert it to an integer.',
  inputFormat: 'Roman numeral string s.',
  outputFormat: 'Integer value.',
  visualExplanation: 'If a symbol has a smaller value than the symbol immediately to its right (like IV or IX), subtract it; otherwise add it.',
  examples: [
    { input: 's = "MCMXCIV"', output: '1994', explanation: '1000 - 100 + 1000 - 10 + 100 - 1 + 5 = 1994.' },
    { input: 's = "LVIII"', output: '58', explanation: '50 + 5 + 1 + 1 + 1 = 58.' },
  ],
  constraints: ['1 <= s.length <= 15'],
  intuition: ['Single-character lookahead handles all 6 subtractive pairs (IV, IX, XL, XC, CD, CM) uniformly.'],
  keyTakeaways: ['O(n) time, O(1) space.'],
  edgeCases: [{ label: 'Subtractive pair', input: 's = "IX"', expected: '9' }],
  commonMistakes: ['Hardcoding string replacements instead of comparing curr < next.'],
  interviewFollowUps: ['How do you convert an integer back to Roman numerals?'],
  defaultInput: { s: 'MCMXCIV' },
  rawDefaultInputs: { s: 'MCMXCIV' },
  inputFields: [{ key: 's', label: 'Roman Numeral', placeholder: 'MCMXCIV', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = romanSchema.safeParse({ s: raw.s ?? '' });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Use only I, V, X, L, C, D, M.' };
  },
  inputSchema: romanSchema,
  approaches: [
    {
      id: 'lookahead',
      name: 'Single-Pass Lookahead',
      tier: 'optimal',
      description: 'Subtract curr if curr < next, otherwise add curr.',
      intuition: 'Subtractive numerals always precede a larger numeral.',
      pseudocode: 'for i=0..n-1: total += (val[i] < val[i+1]) ? -val[i] : val[i]',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single pass over <= 15 characters.',
      codeLanguage: 'typescript',
      displayCode: ROMAN_CODE,
      generateTrace: generateRomanTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint val(char c){ switch(c){ case 'I':return 1; case 'V':return 5; case 'X':return 10; case 'L':return 50; case 'C':return 100; case 'D':return 500; default:return 1000; } }\nint main() {\n  string s; if (!(cin >> s)) return 0;\n  int tot = 0;\n  for (int i = 0; i < (int)s.size(); i++) {\n    int c = val(s[i]), nx = i + 1 < (int)s.size() ? val(s[i + 1]) : 0;\n    tot += (c < nx ? -c : c);\n  }\n  cout << tot;\n  return 0;\n}`,
    python: `import sys\ns = sys.stdin.read().strip().split()[0]\nv = {'I':1,'V':5,'X':10,'L':50,'C':100,'D':500,'M':1000}\ntot = 0\nfor i, ch in enumerate(s):\n    nxt = v[s[i+1]] if i + 1 < len(s) else 0\n    tot += -v[ch] if v[ch] < nxt else v[ch]\nprint(tot)`,
  },
  starterCode: {
    cpp: `#include <string>\nusing namespace std;\nint romanToInt(string s) { return 0; }`,
    python: `def roman_to_int(s: str) -> int:\n    return 0`,
    typescript: ROMAN_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '1994', inputSummary: 'MCMXCIV', expectedOutput: '1994' },
    { id: 'tc-2', label: '58', inputSummary: 'LVIII', expectedOutput: '58' },
  ],
};
