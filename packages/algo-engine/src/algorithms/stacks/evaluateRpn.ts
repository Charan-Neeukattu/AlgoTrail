import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const rpnSchema = z.object({
  expr: z.string().trim().min(1).max(60),
});

type RpnInput = z.infer<typeof rpnSchema>;

const RPN_CODE = `function evalRPN(tokens: string[]): number {
  const st: number[] = [];
  for (const t of tokens) {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop()!, a = st.pop()!;
      if (t === '+') st.push(a + b);
      else if (t === '-') st.push(a - b);
      else if (t === '*') st.push(a * b);
      else st.push(Math.trunc(a / b));
    } else st.push(Number(t));
  }
  return st[0];
}`;

function generateRpnTrace({ expr }: RpnInput): VisualizationTrace {
  const tokens = expr.split(/[\s,]+/).filter(Boolean);
  const st: number[] = [];
  const inputTokens = tokens.map((label, i) => ({ id: `t-${i}`, label, processed: false, active: false }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 2, typescript: 2 },
      eventType: 'init',
      explanation: `Evaluate Reverse Polish Notation tokens: [${tokens.join(' ')}].`,
      variables: { tokenCount: tokens.length },
      visualState: { kind: 'stack-queue', mode: 'stack', inputTokens, structure: [] },
      highlights: {},
    },
  ];

  tokens.forEach((t, i) => {
    if (t === '+' || t === '-' || t === '*' || t === '/') {
      const b = st.pop() ?? 0;
      const a = st.pop() ?? 0;
      const res = t === '+' ? a + b : t === '-' ? a - b : t === '*' ? a * b : Math.trunc(a / (b || 1));
      st.push(res);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 10, python: 6, typescript: 6 },
        eventType: 'update',
        explanation: `Operator '${t}': pop ${a} and ${b} → push ${a} ${t} ${b} = ${res}.`,
        variables: { op: t, a, b, pushed: res },
        visualState: {
          kind: 'stack-queue',
          mode: 'stack',
          inputTokens: inputTokens.map((tk, idx) => ({ ...tk, processed: idx <= i, active: idx === i })),
          structure: st.map((v, idx) => ({ id: `s-${idx}`, label: String(v) })),
        },
        highlights: { updated: [`s-${st.length - 1}`] },
      });
    } else {
      const num = Number(t);
      st.push(Number.isFinite(num) ? num : 0);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 10,
        lineNumbers: { cpp: 11, python: 11, typescript: 10 },
        eventType: 'update',
        explanation: `Operand ${num}: push onto stack.`,
        variables: { operand: num },
        visualState: {
          kind: 'stack-queue',
          mode: 'stack',
          inputTokens: inputTokens.map((tk, idx) => ({ ...tk, processed: idx <= i, active: idx === i })),
          structure: st.map((v, idx) => ({ id: `s-${idx}`, label: String(v) })),
        },
        highlights: { updated: [`s-${st.length - 1}`] },
      });
    }
  });

  const ans = st[0] ?? 0;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 13, python: 12, typescript: 12 },
    eventType: 'complete',
    explanation: `Evaluated RPN expression = ${ans}.`,
    variables: { result: ans },
    visualState: {
      kind: 'stack-queue',
      mode: 'stack',
      inputTokens: inputTokens.map((tk) => ({ ...tk, processed: true, active: false })),
      structure: st.map((v, idx) => ({ id: `s-${idx}`, label: String(v) })),
      resultSummary: `Result = ${ans}`,
    },
    highlights: { solutionPath: ['s-0'] },
  });

  return { algorithmId: 'evaluate-rpn', approachId: 'operand-stack', frames, finalResult: String(ans) };
}

export const evaluateRpnAlgorithm: AlgorithmDefinition<RpnInput> = {
  id: 'evaluate-rpn',
  slug: 'evaluate-rpn',
  title: 'Evaluate Reverse Polish Notation',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Expressions & Monotonic Stacks',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'stack-queue',
  prerequisites: ['Valid Parentheses'],
  shortDescription: 'Evaluate a postfix arithmetic expression using an operand stack.',
  problemStatement: 'Given an array of strings tokens representing an arithmetic expression in Reverse Polish Notation (+, -, *, / with truncation toward zero), evaluate and return its integer value.',
  inputFormat: 'Space-separated RPN tokens.',
  outputFormat: 'Evaluated integer result.',
  visualExplanation: 'Numbers are pushed onto the stack; each operator pops the top two operands (a then b, preserving a op b order) and pushes the result.',
  examples: [
    { input: 'tokens = ["2", "1", "+", "3", "*"]', output: '9', explanation: '((2 + 1) * 3) = 9.' },
    { input: 'tokens = ["6", "-132", "/"]', output: '0', explanation: 'Integer division 6 / -132 truncates toward zero to 0.' },
  ],
  constraints: ['1 <= tokens.length <= 10^4'],
  intuition: ['First popped value is the right operand (b), second popped is the left operand (a).'],
  keyTakeaways: ['Integer division truncates toward zero (Math.trunc / int(a / b) in Python).'],
  edgeCases: [{ label: 'Negative division truncation', input: 'tokens = ["6", "-132", "/"]', expected: '0' }],
  commonMistakes: ['Using floor division `//` in Python for negative numbers instead of `int(a / b)`.'],
  interviewFollowUps: ['How do you convert infix expressions into RPN first? (Shunting-yard).'],
  defaultInput: { expr: '2 1 + 3 *' },
  rawDefaultInputs: { expr: '2 1 + 3 *' },
  inputFields: [{ key: 'expr', label: 'RPN Tokens (space-separated)', placeholder: '2 1 + 3 *', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = rpnSchema.safeParse({ expr: raw.expr ?? '' });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Provide 1–60 chars of RPN.' };
  },
  inputSchema: rpnSchema,
  approaches: [
    {
      id: 'operand-stack',
      name: 'Operand Stack Evaluation',
      tier: 'optimal',
      description: 'Push operands; pop two on each operator.',
      intuition: 'Postfix order eliminates parentheses completely.',
      pseudocode: 'for tok: if op pop b,a; push(a op b) else push(int(tok))',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Processes each token once.',
      codeLanguage: 'typescript',
      displayCode: RPN_CODE,
      generateTrace: generateRpnTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\nint main() {\n  string t; vector<long long> st;\n  while (cin >> t) {\n    if (t=="+"||t=="-"||t=="*"||t=="/") {\n      long long b = st.back(); st.pop_back(); long long a = st.back(); st.pop_back();\n      if (t=="+") st.push_back(a+b); else if (t=="-") st.push_back(a-b); else if (t=="*") st.push_back(a*b); else st.push_back(a/b);\n    } else st.push_back(stoll(t));\n  }\n  if (!st.empty()) cout << st.back();\n  return 0;\n}`,
    python: `import sys\nst = []\nfor t in sys.stdin.read().strip().split():\n    if t in ('+', '-', '*', '/'):\n        b, a = st.pop(), st.pop()\n        if t == '+': st.append(a + b)\n        elif t == '-': st.append(a - b)\n        elif t == '*': st.append(a * b)\n        else: st.append(int(a / b))\n    else:\n        st.append(int(t))\nprint(st[-1])`,
  },
  starterCode: {
    cpp: `#include <vector>\n#include <string>\nusing namespace std;\nint evalRPN(vector<string>& tokens) { return 0; }`,
    python: `def eval_rpn(tokens: list[str]) -> int:\n    return 0`,
    typescript: RPN_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Simple', inputSummary: '2 1 + 3 *', expectedOutput: '9' },
    { id: 'tc-2', label: 'Negative Trunc', inputSummary: '4 13 5 / +', expectedOutput: '6' },
  ],
};
