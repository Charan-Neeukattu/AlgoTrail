import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const cycleEntrySchema = z.object({
  values: z.array(z.number().int().min(-100).max(100)).min(2).max(10),
  pos: z.number().int().min(-1).max(9),
});

type CycleEntryInput = z.infer<typeof cycleEntrySchema>;

const CYCLE_ENTRY_CODE = `function detectCycleEntry(values: number[], pos: number): number {
  if (pos < 0 || pos >= values.length) return -1;
  const nextIdx = (i: number) => (i + 1 < values.length ? i + 1 : pos);
  let slow = 0, fast = 0;
  do {
    slow = nextIdx(slow);
    fast = nextIdx(nextIdx(fast));
  } while (slow !== fast);
  slow = 0;
  while (slow !== fast) {
    slow = nextIdx(slow);
    fast = nextIdx(fast);
  }
  return slow;
}`;

function generateCycleEntryTrace({ values, pos }: CycleEntryInput): VisualizationTrace {
  const target = pos >= 0 && pos < values.length ? pos : -1;
  const nodes = values.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < values.length ? index + 1 : target >= 0 ? target : null,
  }));

  if (target < 0) {
    return {
      algorithmId: 'cycle-entry-point',
      approachId: 'floyd-cycle',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 2,
          lineNumbers: { cpp: 7, python: 4, typescript: 2 },
          eventType: 'complete',
          explanation: `No cycle present (pos = -1). Returning -1.`,
          variables: { pos: -1, entryIndex: -1 },
          visualState: { kind: 'linked-list', nodes, pointers: [], cycleTargetIndex: null, resultSummary: 'No Cycle (-1)' },
          highlights: {},
        },
      ],
      finalResult: '-1',
    };
  }

  const nextIdx = (i: number) => (i + 1 < values.length ? i + 1 : target);
  let slow = 0;
  let fast = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 4,
      lineNumbers: { cpp: 9, python: 8, typescript: 4 },
      eventType: 'init',
      explanation: `Phase 1: Advance slow (+1) and fast (+2) until they meet inside the cycle.`,
      variables: { slow, fast, phase: 1 },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: 0, color: 'blue' },
          { name: 'fast', index: 0, color: 'cyan' },
        ],
        cycleTargetIndex: target,
      },
      highlights: {},
    },
  ];

  let guard = 0;
  do {
    slow = nextIdx(slow);
    fast = nextIdx(nextIdx(fast));
    guard++;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 7,
      lineNumbers: { cpp: 10, python: 10, typescript: 7 },
      eventType: 'pointer-move',
      explanation: `Phase 1: slow=${slow} (val=${values[slow]}), fast=${fast} (val=${values[fast]}).`,
      variables: { slow, fast, phase: 1 },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: slow, color: 'blue' },
          { name: 'fast', index: fast, color: 'cyan' },
        ],
        cycleTargetIndex: target,
      },
      highlights: slow === fast ? { done: [`n-${slow}`] } : { comparing: [`n-${slow}`, `n-${fast}`] },
    });
  } while (slow !== fast && guard < 25);

  slow = 0;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 11, python: 12, typescript: 9 },
    eventType: 'pointer-move',
    explanation: `Phase 2: Reset slow=0, keep fast=${fast}. Advance both by +1 until they meet at cycle entry.`,
    variables: { slow, fast, phase: 2 },
    visualState: {
      kind: 'linked-list',
      nodes,
      pointers: [
        { name: 'slow', index: slow, color: 'blue' },
        { name: 'fast', index: fast, color: 'violet' },
      ],
      cycleTargetIndex: target,
    },
    highlights: {},
  });

  guard = 0;
  while (slow !== fast && guard < 25) {
    slow = nextIdx(slow);
    fast = nextIdx(fast);
    guard++;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 12,
      lineNumbers: { cpp: 12, python: 14, typescript: 12 },
      eventType: 'pointer-move',
      explanation: `Phase 2: slow=${slow}, fast=${fast}.`,
      variables: { slow, fast, phase: 2 },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: slow, color: 'blue' },
          { name: 'fast', index: fast, color: 'violet' },
        ],
        cycleTargetIndex: target,
      },
      highlights: slow === fast ? { solutionPath: [`n-${slow}`] } : { comparing: [`n-${slow}`, `n-${fast}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 13, python: 15, typescript: 14 },
    eventType: 'complete',
    explanation: `Cycle starts at index ${slow} (value = ${values[slow]}).`,
    variables: { entryIndex: slow, entryValue: values[slow]! },
    visualState: {
      kind: 'linked-list',
      nodes,
      pointers: [{ name: 'entry', index: slow, color: 'emerald' }],
      cycleTargetIndex: target,
      resultSummary: `Entry Index = ${slow}`,
    },
    highlights: { solutionPath: [`n-${slow}`] },
  });

  return { algorithmId: 'cycle-entry-point', approachId: 'floyd-cycle', frames, finalResult: String(slow) };
}

export const cycleEntryPointAlgorithm: AlgorithmDefinition<CycleEntryInput> = {
  id: 'cycle-entry-point',
  slug: 'cycle-entry-point',
  title: 'Find Starting Node of Cycle',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Fast & Slow Pointers',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Detect Cycle in Linked List'],
  shortDescription: 'Locate the exact entry index/node where a linked list cycle begins in O(1) space.',
  problemStatement: 'Given a linked list of values and a 0-based tail-link index pos (-1 if acyclic), return the 0-based index of the node where the cycle begins, or -1 if there is no cycle.',
  inputFormat: 'Node values array and tail target index pos.',
  outputFormat: '0-based cycle entry index or -1.',
  visualExplanation: 'After slow and fast meet inside the loop, distance from head to cycle entry equals remaining distance from meeting point to cycle entry modulo loop length.',
  examples: [
    { input: 'values=[3, 2, 0, -4], pos=1', output: '1', explanation: 'Tail -4 links back to index 1 (value 2).' },
    { input: 'values=[1, 2], pos=0', output: '0', explanation: 'Tail 2 links back to index 0 (head).' },
  ],
  constraints: ['2 <= length <= 10^4', '-1 <= pos < length'],
  intuition: ['2*(L1 + d) = L1 + d + k*C implies L1 = k*C - d.'],
  keyTakeaways: ['O(n) time and O(1) space without a visited hash set.'],
  edgeCases: [{ label: 'Cycle at head (pos=0)', input: 'values=[1, 2], pos=0', expected: '0' }],
  commonMistakes: ['Resetting fast instead of slow, or advancing fast by 2 in Phase 2.'],
  interviewFollowUps: ['Prove mathematically why slow and fast are guaranteed to meet at the entry node in Phase 2.'],
  defaultInput: { values: [3, 2, 0, -4, 5], pos: 1 },
  rawDefaultInputs: { values: '3, 2, 0, -4, 5', pos: '1' },
  inputFields: [
    { key: 'values', label: 'Node Values', placeholder: '3, 2, 0, -4, 5', type: 'number-array' },
    { key: 'pos', label: 'Cycle Target Index (-1 if none)', placeholder: '1', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.values ?? '', 2, 10);
    if (!arr) return { success: false, error: 'Provide 2–10 node values.' };
    const parsed = cycleEntrySchema.safeParse({ values: arr, pos: Number(raw.pos) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid values or pos.' };
  },
  inputSchema: cycleEntrySchema,
  approaches: [
    {
      id: 'floyd-cycle',
      name: 'Floyd’s Two-Phase Detection',
      tier: 'optimal',
      description: 'Meet inside cycle, then walk head and meeting pointers at speed 1.',
      intuition: 'Distance from head to entry matches distance from meeting point to entry.',
      pseudocode: 'meet(slow, fast); slow=head; while(slow!=fast){slow++; fast++;} return slow',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most 2n pointer steps.',
      codeLanguage: 'typescript',
      displayCode: CYCLE_ENTRY_CODE,
      generateTrace: generateCycleEntryTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n, pos; if (!(cin >> n >> pos)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  if (pos < 0 || pos >= n) { cout << -1; return 0; }\n  auto nxt = [&](int i) { return (i + 1 < n) ? i + 1 : pos; };\n  int s = 0, f = 0;\n  do { s = nxt(s); f = nxt(nxt(f)); } while (s != f);\n  s = 0;\n  while (s != f) { s = nxt(s); f = nxt(f); }\n  cout << s;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, pos = data[0], data[1]\nif pos < 0 or pos >= n:\n    print(-1)\nelse:\n    nxt = lambda i: i + 1 if i + 1 < n else pos\n    s = f = 0\n    while True:\n        s = nxt(s); f = nxt(nxt(f))\n        if s == f: break\n    s = 0\n    while s != f:\n        s = nxt(s); f = nxt(f)\n    print(s)`,
  },
  starterCode: {
    cpp: `struct ListNode { int val; ListNode* next; };\nListNode* detectCycle(ListNode* head) { return nullptr; }`,
    python: `def detect_cycle_entry(values: list[int], pos: int) -> int:\n    return -1`,
    typescript: CYCLE_ENTRY_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Cycle at Index 1', inputSummary: '4 1\n3 2 0 -4', expectedOutput: '1' },
    { id: 'tc-2', label: 'No Cycle', inputSummary: '3 -1\n1 2 3', expectedOutput: '-1' },
  ],
};
