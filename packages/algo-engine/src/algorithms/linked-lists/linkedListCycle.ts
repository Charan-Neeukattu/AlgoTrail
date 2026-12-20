import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const cycleSchema = z.object({
  values: z.array(z.number().int().min(-999).max(999)).min(2).max(10),
  cyclePos: z.number().int().min(-1).max(9),
});

type CycleInput = z.infer<typeof cycleSchema>;

const CYCLE_CODE = `function hasCycle(head: ListNode | null): boolean {
  let slow = head, fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next!;
    fast = fast.next.next;
    if (slow === fast) return true;
  }
  return false;
}`;

function generateCycleTrace({ values, cyclePos }: CycleInput): VisualizationTrace {
  const n = values.length;
  const hasCyc = cyclePos >= 0 && cyclePos < n;
  const nodes = values.map((v, i) => ({
    id: `n-${i}`,
    index: i,
    value: v,
    nextIndex: i + 1 < n ? i + 1 : hasCyc ? cyclePos : null,
  }));

  const stepNext = (idx: number | null): number | null => {
    if (idx === null) return null;
    return nodes[idx]?.nextIndex ?? null;
  };

  let slow: number | null = 0;
  let fast: number | null = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 4, python: 5, typescript: 2 },
      explanation: `Start Floyd's Cycle Detection (${hasCyc ? `tail links to #${cyclePos}` : 'no cycle'}).`,
      variables: { slow: 0, fast: 0, cyclePos },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: 0, color: 'cyan' },
          { name: 'fast', index: 0, color: 'violet' },
        ],
        cycleTargetIndex: hasCyc ? cyclePos : null,
      },
      highlights: { active: ['n-0'] },
    },
  ];

  let guard = 0;
  while (fast !== null && stepNext(fast) !== null && guard < 25) {
    guard++;
    slow = stepNext(slow);
    fast = stepNext(stepNext(fast));
    const met = slow !== null && slow === fast;
    frames.push({
      stepIndex: frames.length,
      lineNumber: met ? 6 : 5,
      lineNumbers: met ? { cpp: 8, python: 9, typescript: 6 } : { cpp: 7, python: 8, typescript: 5 },
      explanation: met
        ? `slow and fast met at node #${slow} → Cycle detected (true)!`
        : `slow → #${slow}, fast → ${fast === null ? 'null' : `#${fast}`}.`,
      variables: { slow, fast },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          ...(slow !== null ? [{ name: 'slow', index: slow, color: 'cyan' as const }] : []),
          ...(fast !== null ? [{ name: 'fast', index: fast, color: 'violet' as const }] : []),
        ],
        cycleTargetIndex: hasCyc ? cyclePos : null,
        ...(met ? { resultSummary: `Cycle Detected at #${slow}` } : {}),
      },
      highlights: met ? { solutionPath: [`n-${slow}`] } : { ...(slow !== null ? { active: [`n-${slow}`] } : {}) },
    });
    if (met) {
      return { algorithmId: 'linked-list-cycle', approachId: 'floyd', frames, finalResult: 'true' };
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
      lineNumbers: { cpp: 2, python: 3, typescript: 8 },
    explanation: 'fast reached null — no cycle (false).',
    variables: { result: false },
    visualState: {
      kind: 'linked-list',
      nodes,
      pointers: [],
      cycleTargetIndex: null,
      resultSummary: 'No Cycle (false)',
    },
    highlights: {},
  });

  return { algorithmId: 'linked-list-cycle', approachId: 'floyd', frames, finalResult: 'false' };
}

export const linkedListCycleAlgorithm: AlgorithmDefinition<CycleInput> = {
  id: 'linked-list-cycle',
  slug: 'linked-list-cycle',
  title: 'Linked List Cycle (Floyd)',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Cycle Detection',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Linked Lists', 'Fast & Slow Pointers'],
  shortDescription: 'Detect whether a linked list contains a cycle in O(1) space.',
  problemStatement: 'Given a linked list where the tail optionally links back to index cyclePos (-1 for no cycle), determine if a cycle exists.',
  inputFormat: 'Node values and cyclePos (-1 for acyclic, 0..n-1 for cycle target).',
  outputFormat: 'Boolean true if cycle exists, false otherwise.',
  visualExplanation: 'If a cycle exists, the fast pointer (2 steps) closes the gap by 1 node per iteration and inevitably meets slow (1 step).',
  examples: [
    { input: 'values=[3, 2, 0, -4], cyclePos=1', output: 'true', explanation: 'Tail -4 links back to node #1 (2).' },
    { input: 'values=[1, 2, 3], cyclePos=-1', output: 'false', explanation: 'fast reaches null without meeting slow.' },
  ],
  constraints: ['2 <= length <= 10', '-1 <= cyclePos < length'],
  intuition: ['Relative speed of 1 step/turn guarantees collision inside the cycle without needing a hash set.'],
  keyTakeaways: ['O(n) time and O(1) space.'],
  edgeCases: [{ label: 'Acyclic list', input: 'values=[1,2,3], cyclePos=-1', expected: 'false' }],
  commonMistakes: ['Comparing node values instead of node references/identities.'],
  interviewFollowUps: ['How do you find the exact entry node where the cycle begins?'],
  defaultInput: { values: [3, 2, 0, -4], cyclePos: 1 },
  rawDefaultInputs: { values: '3, 2, 0, -4', cyclePos: '1' },
  inputFields: [
    { key: 'values', label: 'Node Values', placeholder: '3, 2, 0, -4', type: 'number-array' },
    { key: 'cyclePos', label: 'Cycle Target Index (-1 = none)', placeholder: '1', type: 'number' },
  ],
  inputSchema: cycleSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 2, 10);
    const cyclePos = Number(raw.cyclePos?.trim());
    if (!values) return { success: false, error: 'Provide 2–10 integers.' };
    if (Number.isNaN(cyclePos) || cyclePos < -1 || cyclePos >= values.length) {
      return { success: false, error: `cyclePos must be -1 or between 0 and ${values.length - 1}.` };
    }
    return { success: true, data: { values, cyclePos } };
  },
  approaches: [
    {
      id: 'floyd',
      name: "Floyd's Tortoise & Hare (Optimal)",
      tier: 'optimal',
      description: 'Uses slow (1x) and fast (2x) pointers to detect cycle in O(1) space.',
      intuition: 'Inside a cycle, fast catches slow by 1 step each iteration.',
      pseudocode: `slow = fast = head\nwhile fast and fast.next:\n  slow = slow.next; fast = fast.next.next\n  if slow == fast: return true\nreturn false`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'No auxiliary set required.',
      codeLanguage: 'typescript',
      displayCode: CYCLE_CODE,
      generateTrace: generateCycleTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool hasCycleSim(int n, int cyclePos) {
    if (cyclePos < 0 || cyclePos >= n) return false;
    auto nextIdx = [&](int i) { return (i + 1 < n) ? i + 1 : cyclePos; };
    int slow = 0, fast = 0;
    while (true) {
        slow = nextIdx(slow);
        fast = nextIdx(nextIdx(fast));
        if (slow == fast) return true;
    }
}`,
    python: `def has_cycle_sim(n: int, cycle_pos: int) -> bool:
    if cycle_pos < 0 or cycle_pos >= n:
        return False
    nxt = lambda i: i + 1 if i + 1 < n else cycle_pos
    slow = fast = 0
    while True:
        slow = nxt(slow)
        fast = nxt(nxt(fast))
        if slow == fast:
            return True`,
  },
  starterCode: {
    cpp: `bool hasCycle(ListNode* head) {\n    return false;\n}`,
    python: `def has_cycle(head) -> bool:\n    return False`,
    typescript: `function hasCycle(head: ListNode | null): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'With Cycle', inputSummary: 'n=4, cyclePos=1', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Acyclic', inputSummary: 'n=3, cyclePos=-1', expectedOutput: 'false' },
  ],
};
