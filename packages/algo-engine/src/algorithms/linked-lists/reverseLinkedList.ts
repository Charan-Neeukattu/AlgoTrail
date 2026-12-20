import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const listSchema = z.object({
  values: z.array(z.number().int().min(-999).max(999)).min(1).max(10),
});

type ListInput = z.infer<typeof listSchema>;

const REV_CODE = `function reverseList(head: ListNode | null): ListNode | null {
  let prev = null, curr = head;
  while (curr !== null) {
    const next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev;
}`;

function generateRevTrace({ values }: ListInput): VisualizationTrace {
  const n = values.length;
  const makeNodes = (reversedCount = 0) =>
    values.map((v, i) => ({
      id: `n-${i}`,
      index: i,
      value: v,
      nextIndex: i < reversedCount ? (i === 0 ? null : i - 1) : i + 1 < n ? i + 1 : null,
    }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 3, python: 2, typescript: 2 },
      explanation: `Initialize prev = null, curr = node #0 (${values[0]}).`,
      variables: { prev: null, curr: 0 },
      visualState: {
        kind: 'linked-list',
        nodes: makeNodes(0),
        pointers: [{ name: 'curr', index: 0, color: 'blue' }],
      },
      highlights: { active: ['n-0'] },
    },
  ];

  const reversed: string[] = [];
  for (let i = 0; i < n; i++) {
    reversed.push(`n-${i}`);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 7, python: 2, typescript: 5 },
      explanation: `Reverse node #${i} (${values[i]}).next → ${i === 0 ? 'null' : `node #${i - 1}`}.`,
      variables: { prev: i === 0 ? null : i - 1, curr: i, next: i + 1 < n ? i + 1 : null },
      visualState: {
        kind: 'linked-list',
        nodes: makeNodes(i + 1),
        pointers: [
          ...(i > 0 ? [{ name: 'prev', index: i - 1, color: 'cyan' as const }] : []),
          { name: 'curr', index: i, color: 'blue' },
          ...(i + 1 < n ? [{ name: 'next', index: i + 1, color: 'violet' as const }] : []),
        ],
      },
      highlights: { updated: [`n-${i}`], done: [...reversed] },
    });
  }

  const out = [...values].reverse();
  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 11, python: 2, typescript: 9 },
    explanation: `Reversed list: [${out.join(' → ')}].`,
    variables: { newHead: out[0]! },
    visualState: {
      kind: 'linked-list',
      nodes: out.map((v, i) => ({ id: `r-${i}`, index: i, value: v, nextIndex: i + 1 < n ? i + 1 : null })),
      pointers: [{ name: 'head', index: 0, color: 'emerald' }],
      resultSummary: out.join(' → '),
    },
    highlights: { solutionPath: out.map((_, i) => `r-${i}`) },
  });

  return { algorithmId: 'reverse-linked-list', approachId: 'iterative-3ptr', frames, finalResult: `[${out.join(', ')}]` };
}

export const reverseLinkedListAlgorithm: AlgorithmDefinition<ListInput> = {
  id: 'reverse-linked-list',
  slug: 'reverse-linked-list',
  title: 'Reverse Singly Linked List',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Pointer Rewiring',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Linked Lists'],
  shortDescription: 'Reverse a singly linked list in-place using three pointers (prev, curr, next).',
  problemStatement: 'Given the head of a singly linked list, reverse the list in-place and return the new head.',
  inputFormat: 'Comma-separated node values.',
  outputFormat: 'Reversed node values.',
  visualExplanation: 'At each node, save curr.next before pointing curr.next backward to prev, then advance prev and curr.',
  examples: [
    { input: '1 → 2 → 3 → 4 → 5', output: '5 → 4 → 3 → 2 → 1', explanation: 'All next pointers are reversed in one pass using prev, curr, and next.' },
    { input: '10 → 20', output: '20 → 10', explanation: '20.next points to 10, and 10.next becomes null, making 20 the new head.' },
  ],
  constraints: ['1 <= length <= 10'],
  intuition: ['Saving `next` before mutating `curr.next` prevents losing the rest of the list.'],
  keyTakeaways: ['O(n) time and O(1) space.'],
  edgeCases: [{ label: 'Single node', input: '[42]', expected: '[42]' }],
  commonMistakes: ['Overwriting `curr.next = prev` before saving `next = curr.next`.'],
  interviewFollowUps: ['How do you reverse the list recursively, and what is its space complexity?'],
  defaultInput: { values: [1, 2, 3, 4, 5] },
  rawDefaultInputs: { values: '1, 2, 3, 4, 5' },
  inputFields: [{ key: 'values', label: 'Node Values (comma-separated)', placeholder: '1, 2, 3, 4, 5', type: 'number-array' }],
  inputSchema: listSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 1, 10);
    if (!values) return { success: false, error: 'Provide 1–10 comma-separated integers.' };
    return { success: true, data: { values } };
  },
  approaches: [
    {
      id: 'iterative-3ptr',
      name: 'Iterative 3-Pointer (Optimal)',
      tier: 'optimal',
      description: 'Rewires next pointers in a single pass with O(1) space.',
      intuition: 'Maintain prev, curr, and next pointers.',
      pseudocode: `prev = null, curr = head\nwhile curr:\n  next = curr.next\n  curr.next = prev\n  prev = curr; curr = next\nreturn prev`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Visits each node once using constant pointers.',
      codeLanguage: 'typescript',
      displayCode: REV_CODE,
      generateTrace: generateRevTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `struct ListNode { int val; ListNode* next; ListNode(int x): val(x), next(nullptr) {} };
ListNode* reverseList(ListNode* head) {
    ListNode* prev = nullptr;
    ListNode* curr = head;
    while (curr != nullptr) {
        ListNode* nxt = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nxt;
    }
    return prev;
}`,
    python: `def reverse_list_arr(values: list[int]) -> list[int]:
    return list(reversed(values))`,
  },
  starterCode: {
    cpp: `ListNode* reverseList(ListNode* head) {\n    return head;\n}`,
    python: `def reverse_list(head):\n    return head`,
    typescript: `function reverseList(head: ListNode | null): ListNode | null {\n  return head;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[1,2,3,4,5]', expectedOutput: '[5, 4, 3, 2, 1]' },
    { id: 'tc-2', label: 'Two Nodes', inputSummary: '[10,20]', expectedOutput: '[20, 10]' },
  ],
};
