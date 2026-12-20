import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const parensSchema = z.object({
  s: z
    .string()
    .trim()
    .min(1, 'Input cannot be empty')
    .max(16, 'Max 16 characters')
    .regex(/^[()[\]{}]+$/, 'Use only bracket characters: ( ) [ ] { }'),
});

type ParensInput = z.infer<typeof parensSchema>;

const PARENS_CODE = `function isValid(s: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else {
      if (stack.pop() !== pairs[ch]) return false;
    }
  }
  return stack.length === 0;
}`;

function generateParensTrace({ s }: ParensInput): VisualizationTrace {
  const chars = s.split('');
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const frames: StepFrame[] = [];

  const makeTokens = (activeIdx: number) =>
    chars.map((ch, idx) => ({
      id: `tok-${idx}`,
      label: ch,
      processed: idx < activeIdx,
      active: idx === activeIdx,
    }));

  const makeStack = () => stack.map((ch, idx) => ({ id: `st-${idx}`, label: ch }));

  frames.push({
    stepIndex: 0,
    lineNumber: 2,
      lineNumbers: { cpp: 2, python: 3, typescript: 2 },
    explanation: `Initialize empty stack for "${s}".`,
    variables: { s, stackSize: 0 },
    visualState: { kind: 'stack-queue', mode: 'stack', inputTokens: makeTokens(-1), structure: [] },
    highlights: {},
  });

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!;
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 7,
      lineNumbers: { cpp: 4, python: 6, typescript: 7 },
        explanation: `Push opening bracket '${ch}' onto stack.`,
        variables: { index: i, char: ch, stackTop: ch, stackSize: stack.length },
        visualState: { kind: 'stack-queue', mode: 'stack', inputTokens: makeTokens(i), structure: makeStack() },
        highlights: { updated: [`st-${stack.length - 1}`] },
      });
    } else {
      const top = stack.pop();
      const expected = pairs[ch];
      const ok = top === expected;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 9,
      lineNumbers: { cpp: 8, python: 8, typescript: 9 },
        explanation: ok
          ? `Closing '${ch}' matches popped '${top}'.`
          : `Mismatch! Closing '${ch}' expected '${expected}', got '${top ?? 'empty'}'.`,
        variables: { index: i, char: ch, popped: top ?? 'empty', match: ok },
        visualState: {
          kind: 'stack-queue',
          mode: 'stack',
          inputTokens: makeTokens(i),
          structure: makeStack(),
          ...(ok ? {} : { resultSummary: 'Invalid (false)' }),
        },
        highlights: ok ? { done: [`tok-${i}`] } : { active: [`tok-${i}`] },
      });
      if (!ok) {
        return { algorithmId: 'valid-parentheses', approachId: 'stack', frames, finalResult: 'false' };
      }
    }
  }

  const valid = stack.length === 0;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
      lineNumbers: { cpp: 11, python: 9, typescript: 12 },
    explanation: valid ? 'Stack is empty — all brackets are balanced (true).' : 'Unclosed brackets remain on stack (false).',
    variables: { stackSize: stack.length, result: valid },
    visualState: {
      kind: 'stack-queue',
      mode: 'stack',
      inputTokens: makeTokens(chars.length),
      structure: makeStack(),
      resultSummary: valid ? 'Valid (true)' : 'Invalid (false)',
    },
    highlights: { solutionPath: valid ? chars.map((_, idx) => `tok-${idx}`) : [] },
  });

  return { algorithmId: 'valid-parentheses', approachId: 'stack', frames, finalResult: String(valid) };
}

export const validParenthesesAlgorithm: AlgorithmDefinition<ParensInput> = {
  id: 'valid-parentheses',
  slug: 'balanced-brackets',
  title: 'Balanced Brackets',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'LIFO Matching',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'stack-queue',
  prerequisites: ['Stacks'],
  shortDescription: 'Verify whether opening and closing brackets are properly nested using a LIFO stack.',
  problemStatement:
    'Given a string containing only (), [], and {}, determine if every opening bracket is closed by the same type of bracket in the correct LIFO order.',
  inputFormat: 'String s of bracket characters.',
  outputFormat: 'Boolean true if balanced, false otherwise.',
  visualExplanation: 'Opening brackets are pushed onto the LIFO stack; each closing bracket must match and pop the top of the stack.',
  examples: [
    { input: 's = "{[()]}"', output: 'true', explanation: 'Each closing bracket matches the most recent unclosed opening bracket.' },
    { input: 's = "([)]"', output: 'false', explanation: 'Closing ) appears while [ is still on top of the stack.' },
  ],
  constraints: ['1 <= s.length <= 16', 'Characters in ()[]{}'],
  intuition: ['The most recently opened bracket must be closed first — a classic Last-In, First-Out (stack) property.'],
  keyTakeaways: ['O(n) single pass with O(n) worst-case stack space.'],
  edgeCases: [{ label: 'Odd length', input: 's = "("', expected: 'false' }],
  commonMistakes: ['Popping from an empty stack without checking emptiness first.'],
  interviewFollowUps: ['How can you validate a single type of bracket `()` in O(1) space?'],
  defaultInput: { s: '{[()]}' },
  rawDefaultInputs: { s: '{[()]}' },
  inputFields: [{ key: 's', label: 'Bracket String', placeholder: '{[()]}', type: 'text' }],
  inputSchema: parensSchema,
  parseRawInputs: (raw) => {
    const parsed = parensSchema.safeParse({ s: raw.s ?? '' });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid brackets' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'stack',
      name: 'LIFO Stack Matching (Optimal)',
      tier: 'optimal',
      description: 'Pushes opening brackets and pops/verifies on closing brackets.',
      intuition: 'Match the latest unclosed opener.',
      pseudocode: `stack = []\nfor ch in s:\n  if ch in "([{": stack.push(ch)\n  elif stack.empty() or stack.pop() != match[ch]: return false\nreturn stack.empty()`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Each character is pushed and popped at most once.',
      codeLanguage: 'typescript',
      displayCode: PARENS_CODE,
      generateTrace: generateParensTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool isValid(const string& s) {
    vector<char> st;
    for (char ch : s) {
        if (ch == '(' || ch == '[' || ch == '{') st.push_back(ch);
        else {
            if (st.empty()) return false;
            char top = st.back(); st.pop_back();
            if ((ch == ')' && top != '(') || (ch == ']' && top != '[') || (ch == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}`,
    python: `def is_valid(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    st: list[str] = []
    for ch in s:
        if ch in '([{':
            st.append(ch)
        elif not st or st.pop() != pairs[ch]:
            return False
    return len(st) == 0`,
  },
  starterCode: {
    cpp: `bool isValid(string s) {\n    return false;\n}`,
    python: `def is_valid(s: str) -> bool:\n    return False`,
    typescript: `function isValid(s: string): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Balanced', inputSummary: 's = "{[()]}"', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Mismatch', inputSummary: 's = "([)]"', expectedOutput: 'false' },
  ],
};
