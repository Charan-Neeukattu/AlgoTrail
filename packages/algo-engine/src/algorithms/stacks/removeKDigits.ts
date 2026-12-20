import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const remKSchema = z.object({
  num: z.string().trim().min(1).max(16).regex(/^\d+$/, 'Digits only'),
  k: z.number().int().min(0).max(16),
});

type RemKInput = z.infer<typeof remKSchema>;

const REM_K_CODE = `function removeKdigits(num: string, k: number): string {
  const st: string[] = [];
  let rem = k;
  for (const ch of num) {
    while (rem > 0 && st.length > 0 && st[st.length - 1] > ch) {
      st.pop();
      rem--;
    }
    st.push(ch);
  }
  while (rem > 0 && st.length > 0) { st.pop(); rem--; }
  const res = st.join('').replace(/^0+/, '');
  return res === '' ? '0' : res;
}`;

function generateRemKTrace({ num, k }: RemKInput): VisualizationTrace {
  const st: string[] = [];
  let rem = Math.min(k, num.length);
  const tokens = num.split('').map((label, i) => ({ id: `t-${i}`, label, processed: false, active: false }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Remove ${rem} digits from "${num}" keeping monotonic increasing digits on stack.`,
      variables: { num, k: rem },
      visualState: { kind: 'stack-queue', mode: 'stack', inputTokens: tokens, structure: [] },
      highlights: {},
    },
  ];

  num.split('').forEach((ch, i) => {
    let popped = 0;
    while (rem > 0 && st.length > 0 && st[st.length - 1]! > ch) {
      st.pop();
      rem--;
      popped++;
    }
    st.push(ch);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 9, python: 8, typescript: 9 },
      eventType: 'update',
      explanation: `Digit '${ch}': popped ${popped} larger digit(s) (rem=${rem}) → stack="${st.join('')}".`,
      variables: { digit: ch, popped, remLeft: rem, stack: st.join('') },
      visualState: {
        kind: 'stack-queue',
        mode: 'stack',
        inputTokens: tokens.map((tk, idx) => ({ ...tk, processed: idx <= i, active: idx === i })),
        structure: st.map((c, idx) => ({ id: `s-${idx}`, label: c })),
      },
      highlights: {},
    });
  });

  while (rem > 0 && st.length > 0) {
    st.pop();
    rem--;
  }
  const res = st.join('').replace(/^0+/, '') || '0';
  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 12, python: 11, typescript: 13 },
    eventType: 'complete',
    explanation: `Smallest possible number after stripping leading zeros = "${res}".`,
    variables: { result: res },
    visualState: {
      kind: 'stack-queue',
      mode: 'stack',
      inputTokens: tokens.map((tk) => ({ ...tk, processed: true, active: false })),
      structure: res.split('').map((c, idx) => ({ id: `s-${idx}`, label: c })),
      resultSummary: res,
    },
    highlights: { solutionPath: res.split('').map((_, idx) => `s-${idx}`) },
  });

  return { algorithmId: 'remove-k-digits', approachId: 'monotonic-stack', frames, finalResult: res };
}

export const removeKDigitsAlgorithm: AlgorithmDefinition<RemKInput> = {
  id: 'remove-k-digits',
  slug: 'remove-k-digits',
  title: 'Remove K Digits for Smallest Number',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Monotonic Stack',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'stack-queue',
  prerequisites: ['Next Greater Element'],
  shortDescription: 'Remove k digits from a non-negative integer string to form the smallest possible number.',
  problemStatement: 'Given a non-negative integer string num and an integer k, remove k digits from num so the resulting number is the smallest possible (without leading zeros).',
  inputFormat: 'Digit string num and integer k.',
  outputFormat: 'Smallest resulting integer string.',
  visualExplanation: 'Removing larger digits earlier (on the left) reduces place value the most. Maintain a monotonic non-decreasing stack of digits.',
  examples: [
    { input: 'num="1432219", k=3', output: '1219', explanation: 'Remove 4, 3, 2 to get 1219.' },
    { input: 'num="10200", k=1', output: '200', explanation: 'Removing 1 leaves 0200, which strips leading zero to 200.' },
  ],
  constraints: ['1 <= k <= num.length <= 10^5'],
  intuition: ['If removals remain after scanning all digits (e.g., increasing digits "1234"), pop from the end.'],
  keyTakeaways: ['Strip leading zeros and return "0" if empty.'],
  edgeCases: [{ label: 'Leading zeros stripped', input: 'num="10200", k=1', expected: '200' }],
  commonMistakes: ['Forgetting to trim remaining k digits from the tail when input is already non-decreasing.'],
  interviewFollowUps: ['How would you instead find the LARGEST number after removing k digits?'],
  defaultInput: { num: '1432219', k: 3 },
  rawDefaultInputs: { num: '1432219', k: '3' },
  inputFields: [
    { key: 'num', label: 'Digit String', placeholder: '1432219', type: 'text' },
    { key: 'k', label: 'Removals k', placeholder: '3', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const parsed = remKSchema.safeParse({ num: raw.num ?? '', k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Provide digits and k in [0, 16].' };
  },
  inputSchema: remKSchema,
  approaches: [
    {
      id: 'monotonic-stack',
      name: 'Monotonic Increasing Stack',
      tier: 'optimal',
      description: 'Greedily pop larger previous digits while k > 0.',
      intuition: 'Smaller higher-significance digits dominate.',
      pseudocode: 'for ch in num: while k>0 && top>ch: pop(); k--; push(ch)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Each digit is pushed and popped at most once.',
      codeLanguage: 'typescript',
      displayCode: REM_K_CODE,
      generateTrace: generateRemKTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <string>\nusing namespace std;\nint main() {\n  string s; int k; if (!(cin >> s >> k)) return 0;\n  string st;\n  for (char c : s) {\n    while (k > 0 && !st.empty() && st.back() > c) { st.pop_back(); k--; }\n    if (!st.empty() || c != '0') st.push_back(c);\n  }\n  while (k > 0 && !st.empty()) { st.pop_back(); k--; }\n  cout << (st.empty() ? "0" : st);\n  return 0;\n}`,
    python: `import sys\nparts = sys.stdin.read().strip().split()\ns, k = parts[0], int(parts[1])\nst = []\nfor c in s:\n    while k > 0 and st and st[-1] > c:\n        st.pop(); k -= 1\n    st.append(c)\nif k > 0: st = st[:-k] if k < len(st) else []\nres = ''.join(st).lstrip('0')\nprint(res if res else '0')`,
  },
  starterCode: {
    cpp: `#include <string>\nusing namespace std;\nstring removeKdigits(string num, int k) { return "0"; }`,
    python: `def remove_k_digits(num: str, k: int) -> str:\n    return "0"`,
    typescript: REM_K_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '1432219 3', expectedOutput: '1219' },
    { id: 'tc-2', label: 'Leading Zeros', inputSummary: '10200 1', expectedOutput: '200' },
  ],
};
