import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const astSchema = z.object({
  asteroids: z.array(z.number().int().min(-100).max(100)).min(1).max(12),
});

type AstInput = z.infer<typeof astSchema>;

const AST_CODE = `function asteroidCollision(asteroids: number[]): number[] {
  const st: number[] = [];
  for (const a of asteroids) {
    let alive = true;
    while (alive && a < 0 && st.length > 0 && st[st.length - 1] > 0) {
      const top = st[st.length - 1];
      if (top < -a) st.pop();
      else if (top === -a) { st.pop(); alive = false; }
      else alive = false;
    }
    if (alive) st.push(a);
  }
  return st;
}`;

function generateAstTrace({ asteroids }: AstInput): VisualizationTrace {
  const st: number[] = [];
  const tokens = asteroids.map((v, i) => ({ id: `t-${i}`, label: String(v), processed: false, active: false }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Simulate asteroid collisions for [${asteroids.join(', ')}] (+ right, - left).`,
      variables: { count: asteroids.length },
      visualState: { kind: 'stack-queue', mode: 'stack', inputTokens: tokens, structure: [] },
      highlights: {},
    },
  ];

  asteroids.forEach((a, i) => {
    let alive = true;
    while (alive && a < 0 && st.length > 0 && st[st.length - 1]! > 0) {
      const top = st[st.length - 1]!;
      if (top < -a) st.pop();
      else if (top === -a) {
        st.pop();
        alive = false;
      } else alive = false;
    }
    if (alive) st.push(a);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 11,
      lineNumbers: { cpp: 14, python: 10, typescript: 11 },
      eventType: 'update',
      explanation: `Asteroid ${a}: ${alive ? 'survived on stack' : 'destroyed in collision'} → stack=[${st.join(', ')}].`,
      variables: { asteroid: a, alive, stack: st.join(' ') || 'EMPTY' },
      visualState: {
        kind: 'stack-queue',
        mode: 'stack',
        inputTokens: tokens.map((tk, idx) => ({ ...tk, processed: idx <= i, active: idx === i })),
        structure: st.map((v, idx) => ({ id: `s-${idx}`, label: String(v) })),
      },
      highlights: {},
    });
  });

  const res = st.join(' ');
  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 17, python: 11, typescript: 13 },
    eventType: 'complete',
    explanation: `Remaining asteroids: [${st.join(', ')}].`,
    variables: { result: res || 'EMPTY' },
    visualState: {
      kind: 'stack-queue',
      mode: 'stack',
      inputTokens: tokens.map((tk) => ({ ...tk, processed: true, active: false })),
      structure: st.map((v, idx) => ({ id: `s-${idx}`, label: String(v) })),
      resultSummary: res || 'Empty',
    },
    highlights: { solutionPath: st.map((_, idx) => `s-${idx}`) },
  });

  return { algorithmId: 'asteroid-collision', approachId: 'stack-sim', frames, finalResult: res || 'EMPTY' };
}

export const asteroidCollisionAlgorithm: AlgorithmDefinition<AstInput> = {
  id: 'asteroid-collision',
  slug: 'asteroid-collision',
  title: 'Asteroid Collision Simulation',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Expressions & Monotonic Stacks',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'stack-queue',
  prerequisites: ['Valid Parentheses'],
  shortDescription: 'Simulate opposing positive (right) and negative (left) asteroid collisions using a stack.',
  problemStatement: 'Given an array of non-zero integers asteroids where sign indicates direction (+ right, - left) and absolute value indicates size, return the state of the asteroids after all collisions.',
  inputFormat: 'Integer array asteroids.',
  outputFormat: 'Space-separated surviving asteroids (or EMPTY).',
  visualExplanation: 'Collisions occur only when a right-moving asteroid (> 0) on top of the stack meets a left-moving asteroid (< 0). Compare |a| vs top.',
  examples: [
    { input: 'asteroids=[5, 10, -5]', output: '5 10', explanation: '10 destroys -5.' },
    { input: 'asteroids=[8, -8]', output: 'EMPTY', explanation: 'Equal-size opposing asteroids destroy each other.' },
  ],
  constraints: ['2 <= n <= 10^4'],
  intuition: ['Left-moving then right-moving (-, +) never collide because they move apart.'],
  keyTakeaways: ['Each asteroid is pushed and popped at most once -> O(n) total time.'],
  edgeCases: [{ label: 'Mutual destruction', input: 'asteroids=[8, -8]', expected: 'EMPTY' }],
  commonMistakes: ['Triggering collision when top < 0 and incoming > 0.'],
  interviewFollowUps: ['What if asteroids have different speeds as well as directions?'],
  defaultInput: { asteroids: [5, 10, -5] },
  rawDefaultInputs: { asteroids: '5, 10, -5' },
  inputFields: [{ key: 'asteroids', label: 'Asteroids', placeholder: '5, 10, -5', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.asteroids ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 non-zero integers.' };
    const parsed = astSchema.safeParse({ asteroids: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: astSchema,
  approaches: [
    {
      id: 'stack-sim',
      name: 'Stack Collision Simulation',
      tier: 'optimal',
      description: 'Resolve right-vs-left collisions on a stack in O(n).',
      intuition: 'Only (+, -) pairs collide.',
      pseudocode: 'while alive && a<0 && top>0: compare |a| vs top',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Amortized O(1) per asteroid.',
      codeLanguage: 'typescript',
      displayCode: AST_CODE,
      generateTrace: generateAstTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> st;\n  for (int i = 0; i < n; i++) {\n    int a; cin >> a; bool alive = true;\n    while (alive && a < 0 && !st.empty() && st.back() > 0) {\n      if (st.back() < -a) st.pop_back();\n      else if (st.back() == -a) { st.pop_back(); alive = false; }\n      else alive = false;\n    }\n    if (alive) st.push_back(a);\n  }\n  if (st.empty()) cout << "EMPTY";\n  else for (int i = 0; i < (int)st.size(); i++) cout << (i ? " " : "") << st[i];\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; st = []\nfor a in data[1:1+n]:\n    alive = True\n    while alive and a < 0 and st and st[-1] > 0:\n        if st[-1] < -a: st.pop()\n        elif st[-1] == -a: st.pop(); alive = False\n        else: alive = False\n    if alive: st.append(a)\nprint(' '.join(map(str, st)) if st else 'EMPTY')`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nvector<int> asteroidCollision(vector<int>& asteroids) { return {}; }`,
    python: `def asteroid_collision(asteroids: list[int]) -> list[int]:\n    return []`,
    typescript: AST_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '10 Destroys -5', inputSummary: '3\n5 10 -5', expectedOutput: '5 10' },
    { id: 'tc-2', label: 'Mutual Destruction', inputSummary: '2\n8 -8', expectedOutput: 'EMPTY' },
  ],
};
