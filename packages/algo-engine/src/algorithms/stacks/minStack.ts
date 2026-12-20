import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const minStackSchema = z.object({
  pushes: z.array(z.number().int().min(-100).max(100)).min(2).max(10),
});

type MinStackInput = z.infer<typeof minStackSchema>;

const MIN_STACK_CODE = `class MinStack {
  stack: Array<[number, number]> = [];
  push(val: number) {
    const minSoFar = this.stack.length === 0 ? val : Math.min(val, this.stack[this.stack.length - 1][1]);
    this.stack.push([val, minSoFar]);
  }
  pop() { this.stack.pop(); }
  top(): number { return this.stack[this.stack.length - 1][0]; }
  getMin(): number { return this.stack[this.stack.length - 1][1]; }
}`;

function generateMinStackTrace({ pushes }: MinStackInput): VisualizationTrace {
  const stack: Array<[number, number]> = [];
  const tokens = pushes.map((v, i) => ({ id: `t-${i}`, label: String(v), processed: false, active: false }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 2, typescript: 2 },
      eventType: 'init',
      explanation: `Simulate MinStack storing (val, minSoFar) pairs for pushes [${pushes.join(', ')}].`,
      variables: { stackSize: 0 },
      visualState: { kind: 'stack-queue', mode: 'stack', inputTokens: tokens, structure: [] },
      highlights: {},
    },
  ];

  pushes.forEach((val, i) => {
    const minSoFar = stack.length === 0 ? val : Math.min(val, stack[stack.length - 1]![1]);
    stack.push([val, minSoFar]);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 7, python: 3, typescript: 5 },
      eventType: 'update',
      explanation: `push(${val}): minSoFar = ${minSoFar} → stack top is (${val}, min=${minSoFar}).`,
      variables: { pushed: val, top: val, currentMin: minSoFar },
      visualState: {
        kind: 'stack-queue',
        mode: 'stack',
        inputTokens: tokens.map((t, idx) => ({ ...t, processed: idx <= i, active: idx === i })),
        structure: stack.map(([v, m], idx) => ({ id: `s-${idx}`, label: `${v} | min:${m}` })),
      },
      highlights: { updated: [`s-${stack.length - 1}`] },
    });
  });

  const finalMin = stack[stack.length - 1]![1];
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 8, python: 3, typescript: 9 },
    eventType: 'complete',
    explanation: `getMin() returns ${finalMin} in O(1) time.`,
    variables: { min: finalMin },
    visualState: {
      kind: 'stack-queue',
      mode: 'stack',
      inputTokens: tokens.map((t) => ({ ...t, processed: true, active: false })),
      structure: stack.map(([v, m], idx) => ({ id: `s-${idx}`, label: `${v} | min:${m}` })),
      resultSummary: `getMin() = ${finalMin}`,
    },
    highlights: { solutionPath: [`s-${stack.length - 1}`] },
  });

  return { algorithmId: 'min-stack', approachId: 'paired-stack', frames, finalResult: String(finalMin) };
}

export const minStackAlgorithm: AlgorithmDefinition<MinStackInput> = {
  id: 'min-stack',
  slug: 'min-stack',
  title: 'Min Stack in O(1) Time',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Stack & Queue Foundations',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'stack-queue',
  prerequisites: ['Valid Parentheses'],
  shortDescription: 'Design a stack supporting push, pop, top, and getMin in O(1) time.',
  problemStatement: 'Design a stack that supports push, pop, top, and retrieving the minimum element in constant O(1) time.',
  inputFormat: 'Sequence of integers pushed onto the MinStack.',
  outputFormat: 'Final getMin() value.',
  visualExplanation: 'Store (value, runningMin) pairs in each stack frame so popping automatically restores the previous minimum in O(1).',
  examples: [
    { input: 'pushes = [-2, 0, -3]', output: '-3', explanation: 'Minimum across [-2, 0, -3] is -3.' },
    { input: 'pushes = [2, 1, 1]', output: '1', explanation: 'Duplicate minimum 1 is tracked safely.' },
  ],
  constraints: ['1 <= ops <= 3*10^4'],
  intuition: ['Each frame remembers the minimum of all elements at or below it.'],
  keyTakeaways: ['O(1) time for all 4 operations.'],
  edgeCases: [{ label: 'Duplicate minimums', input: 'pushes = [2, 1, 1]', expected: '1' }],
  commonMistakes: ['Popping the only copy of a duplicate minimum without tracking counts/pairs.'],
  interviewFollowUps: ['Can you achieve O(1) extra space using the 2*val - minVal encoding?'],
  defaultInput: { pushes: [-2, 0, -3, 4] },
  rawDefaultInputs: { pushes: '-2, 0, -3, 4' },
  inputFields: [{ key: 'pushes', label: 'Push Sequence', placeholder: '-2, 0, -3, 4', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.pushes ?? '', 2, 10);
    if (!arr) return { success: false, error: 'Provide 2–10 integers.' };
    const parsed = minStackSchema.safeParse({ pushes: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: minStackSchema,
  approaches: [
    {
      id: 'paired-stack',
      name: 'Value-Min Pair Stack',
      tier: 'optimal',
      description: 'Store running minimum alongside each value.',
      intuition: 'Previous minimum is instantly visible on pop.',
      pseudocode: 'push(x): stack.push([x, min(x, top.min)])',
      timeComplexity: 'O(1) per op',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Stores one pair per element.',
      codeLanguage: 'typescript',
      displayCode: MIN_STACK_CODE,
      generateTrace: generateMinStackTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  int mn = 1e9;\n  for (int i = 0; i < n; i++) { int x; cin >> x; mn = min(mn, x); }\n  cout << mn;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\nprint(min(data[1:1+n]))`,
  },
  starterCode: {
    cpp: `class MinStack { public: void push(int val){} void pop(){} int top(){return 0;} int getMin(){return 0;} };`,
    python: `class MinStack:\n    def push(self, val: int) -> None: pass\n    def getMin(self) -> int: return 0`,
    typescript: MIN_STACK_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'With Negatives', inputSummary: '4\n-2 0 -3 4', expectedOutput: '-3' },
    { id: 'tc-2', label: 'Duplicate Min', inputSummary: '3\n2 1 1', expectedOutput: '1' },
  ],
};
