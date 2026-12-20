import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const listSchema = z.object({
  values: z.array(z.number().int().min(-999).max(999)).min(1).max(10),
});

type ListInput = z.infer<typeof listSchema>;

const MID_CODE = `function middleNode(head: ListNode | null): ListNode | null {
  let slow = head, fast = head;
  while (fast !== null && fast.next !== null) {
    slow = slow.next!;
    fast = fast.next.next;
  }
  return slow;
}`;

function generateMidTrace({ values }: ListInput): VisualizationTrace {
  const n = values.length;
  const nodes = values.map((v, i) => ({ id: `n-${i}`, index: i, value: v, nextIndex: i + 1 < n ? i + 1 : null }));
  let slow = 0;
  let fast = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: 'Initialize slow = 0 and fast = 0 at head.',
      variables: { slow, fast },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: 0, color: 'cyan' },
          { name: 'fast', index: 0, color: 'violet' },
        ],
      },
      highlights: { active: ['n-0'] },
    },
  ];

  while (fast < n && fast + 1 < n) {
    slow += 1;
    fast += 2;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 4, python: 4, typescript: 5 },
      explanation: `Advance slow by 1 (→ #${slow}) and fast by 2 (→ ${fast < n ? `#${fast}` : 'null'}).`,
      variables: { slow, fast: fast < n ? fast : null },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: slow, color: 'cyan' },
          ...(fast < n ? [{ name: 'fast', index: fast, color: 'violet' as const }] : []),
        ],
      },
      highlights: { active: [`n-${slow}`], ...(fast < n ? { comparing: [`n-${fast}`] } : {}) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
      lineNumbers: { cpp: 7, python: 6, typescript: 7 },
    explanation: `Middle node is #${slow} with value ${values[slow]}.`,
    variables: { middleIndex: slow, middleValue: values[slow]! },
    visualState: {
      kind: 'linked-list',
      nodes,
      pointers: [{ name: 'mid', index: slow, color: 'emerald' }],
      resultSummary: `Middle = ${values[slow]} (#${slow})`,
    },
    highlights: { solutionPath: [`n-${slow}`] },
  });

  return { algorithmId: 'middle-linked-list', approachId: 'slow-fast', frames, finalResult: String(values[slow]) };
}

export const middleLinkedListAlgorithm: AlgorithmDefinition<ListInput> = {
  id: 'middle-linked-list',
  slug: 'middle-of-linked-list',
  title: 'Middle of Linked List',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Fast & Slow Pointers',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Linked Lists'],
  shortDescription: 'Find the middle node of a linked list in one pass using Tortoise & Hare pointers.',
  problemStatement: 'Given the head of a singly linked list, return the middle node. If there are two middle nodes (even length), return the second middle node.',
  inputFormat: 'Comma-separated node values.',
  outputFormat: 'Value of the middle node.',
  visualExplanation: 'Fast moves two steps for every one step of slow; when fast reaches the end, slow sits at the middle.',
  examples: [
    { input: '1 → 2 → 3 → 4 → 5', output: '3', explanation: 'Node with value 3 is at the center.' },
    { input: '1 → 2 → 3 → 4 → 5 → 6', output: '4', explanation: 'For 6 nodes, the second middle node is index 3 (value 4).' },
  ],
  constraints: ['1 <= length <= 10'],
  intuition: ['2x speed ratio puts slow at n/2 when fast reaches n.'],
  keyTakeaways: ['Single pass, O(n) time, O(1) space.'],
  edgeCases: [{ label: 'Even length', input: '[1, 2, 3, 4]', expected: '3' }],
  commonMistakes: ['Checking `fast.next` before checking `fast !== null`.'],
  interviewFollowUps: ['How do you return the FIRST middle node for even-length lists?'],
  defaultInput: { values: [1, 2, 3, 4, 5, 6] },
  rawDefaultInputs: { values: '1, 2, 3, 4, 5, 6' },
  inputFields: [{ key: 'values', label: 'Node Values (comma-separated)', placeholder: '1, 2, 3, 4, 5, 6', type: 'number-array' }],
  inputSchema: listSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 1, 10);
    if (!values) return { success: false, error: 'Provide 1–10 comma-separated integers.' };
    return { success: true, data: { values } };
  },
  approaches: [
    {
      id: 'slow-fast',
      name: 'Fast & Slow Pointers (Optimal)',
      tier: 'optimal',
      description: 'Moves slow by 1 and fast by 2 until fast reaches the tail.',
      intuition: 'Half-speed pointer lands at the midpoint.',
      pseudocode: `slow = head, fast = head\nwhile fast and fast.next:\n  slow = slow.next\n  fast = fast.next.next\nreturn slow`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single traversal.',
      codeLanguage: 'typescript',
      displayCode: MID_CODE,
      generateTrace: generateMidTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int middleValue(const vector<int>& vals) {
    size_t slow = 0, fast = 0;
    while (fast + 1 < vals.size()) {
        ++slow;
        fast += 2;
    }
    return vals[slow];
}`,
    python: `def middle_value(vals: list[int]) -> int:
    slow = fast = 0
    while fast + 1 < len(vals):
        slow += 1
        fast += 2
    return vals[slow]`,
  },
  starterCode: {
    cpp: `ListNode* middleNode(ListNode* head) {\n    return head;\n}`,
    python: `def middle_node(head):\n    return head`,
    typescript: `function middleNode(head: ListNode | null): ListNode | null {\n  return head;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Even', inputSummary: '[1,2,3,4,5,6]', expectedOutput: '4' },
    { id: 'tc-2', label: 'Odd', inputSummary: '[1,2,3,4,5]', expectedOutput: '3' },
  ],
};
