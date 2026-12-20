import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const removeNthSchema = z.object({
  values: z.array(z.number().int().min(-100).max(100)).min(1).max(10),
  n: z.number().int().min(1).max(10),
});

type RemoveNthInput = z.infer<typeof removeNthSchema>;

const REMOVE_NTH_CODE = `function removeNthFromEnd(values: number[], n: number): number[] {
  let slow = 0, fast = 0;
  for (let i = 0; i < n; i++) fast++;
  if (fast >= values.length) return values.slice(1);
  while (fast + 1 < values.length) {
    slow++; fast++;
  }
  return [...values.slice(0, slow + 1), ...values.slice(slow + 2)];
}`;

function generateRemoveNthTrace({ values, n }: RemoveNthInput): VisualizationTrace {
  const k = Math.min(n, values.length);
  const nodes = values.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < values.length ? index + 1 : null,
  }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Remove ${k}-th node from end of [${values.join(' -> ')}].`,
      variables: { slow: 0, fast: 0, n: k },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'slow', index: 0, color: 'blue' },
          { name: 'fast', index: 0, color: 'cyan' },
        ],
      },
      highlights: {},
    },
  ];

  let fast = k;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 3,
    lineNumbers: { cpp: 7, python: 5, typescript: 3 },
    eventType: 'pointer-move',
    explanation: `Advance fast pointer by n = ${k} steps.`,
    variables: { slow: 0, fast },
    visualState: {
      kind: 'linked-list',
      nodes,
      pointers: [
        { name: 'slow', index: 0, color: 'blue' },
        ...(fast < nodes.length ? [{ name: 'fast', index: fast, color: 'cyan' as const }] : []),
      ],
    },
    highlights: fast < nodes.length ? { active: [`n-${fast}`] } : {},
  });

  let resultVals: number[];
  if (fast >= nodes.length) {
    resultVals = values.slice(1);
  } else {
    let slow = 0;
    while (fast + 1 < nodes.length) {
      slow++;
      fast++;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 10, python: 6, typescript: 6 },
        eventType: 'pointer-move',
        explanation: `Advance both slow=${slow} and fast=${fast} until fast reaches tail.`,
        variables: { slow, fast },
        visualState: {
          kind: 'linked-list',
          nodes,
          pointers: [
            { name: 'slow', index: slow, color: 'blue' },
            { name: 'fast', index: fast, color: 'cyan' },
          ],
        },
        highlights: { comparing: [`n-${slow}`, `n-${fast}`] },
      });
    }
    resultVals = [...values.slice(0, slow + 1), ...values.slice(slow + 2)];
  }

  const finalNodes = resultVals.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < resultVals.length ? index + 1 : null,
  }));

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 12, python: 7, typescript: 8 },
    eventType: 'complete',
    explanation: `Updated list after removing ${k}-th node from end: [${resultVals.join(' -> ')}].`,
    variables: { result: resultVals.join(' ') || 'EMPTY' },
    visualState: {
      kind: 'linked-list',
      nodes: finalNodes,
      pointers: [],
      resultSummary: resultVals.length ? resultVals.join(' -> ') : 'Empty List',
    },
    highlights: { solutionPath: finalNodes.map((x) => x.id) },
  });

  return {
    algorithmId: 'remove-nth-from-end',
    approachId: 'two-pointers',
    frames,
    finalResult: resultVals.join(' '),
  };
}

export const removeNthFromEndAlgorithm: AlgorithmDefinition<RemoveNthInput> = {
  id: 'remove-nth-from-end',
  slug: 'remove-nth-from-end',
  title: 'Remove Nth Node from End',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Fast & Slow Pointers',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Middle of Linked List'],
  shortDescription: 'Remove the nth node from the end of a singly linked list in one pass.',
  problemStatement: 'Given the head of a singly linked list and an integer n, remove the nth node from the end of the list and return the updated list.',
  inputFormat: 'Node values array and 1-based integer n from end.',
  outputFormat: 'Space-separated remaining node values.',
  visualExplanation: 'Keep a fixed gap of n nodes between fast and slow pointers. When fast reaches the tail, slow sits directly before the target node to unlink.',
  examples: [
    { input: 'head=[1, 2, 3, 4, 5], n=2', output: '1 2 3 5', explanation: '2nd node from end (4) is unlinked.' },
    { input: 'head=[10, 20], n=2', output: '20', explanation: '2nd node from end is the head (10), leaving [20].' },
  ],
  constraints: ['1 <= length <= 10^4', '1 <= n <= length'],
  intuition: ['A dummy node before head handles removing the head node cleanly without special-casing.'],
  keyTakeaways: ['One-pass O(L) time and O(1) extra space.'],
  edgeCases: [{ label: 'Remove head node', input: 'head=[10, 20], n=2', expected: '20' }],
  commonMistakes: ['Null-pointer dereference when fast reaches null (removing head).'],
  interviewFollowUps: ['Can you do it without a dummy node? (Check if fast == null right after the initial n steps).'],
  defaultInput: { values: [1, 2, 3, 4, 5], n: 2 },
  rawDefaultInputs: { values: '1, 2, 3, 4, 5', n: '2' },
  inputFields: [
    { key: 'values', label: 'List Values', placeholder: '1, 2, 3, 4, 5', type: 'number-array' },
    { key: 'n', label: 'n from end', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.values ?? '', 1, 10);
    if (!arr) return { success: false, error: 'Values must be 1–10 integers.' };
    const parsed = removeNthSchema.safeParse({ values: arr, n: Number(raw.n) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid values or n.' };
  },
  inputSchema: removeNthSchema,
  approaches: [
    {
      id: 'two-pointers',
      name: 'One-Pass Two Pointers',
      tier: 'optimal',
      description: 'Maintain n-node gap between fast and slow pointers.',
      intuition: 'When fast hits the last node, slow.next is the node to delete.',
      pseudocode: 'advance fast n steps; advance slow & fast together until fast.next == null',
      timeComplexity: 'O(L)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single traversal of the linked list.',
      codeLanguage: 'typescript',
      displayCode: REMOVE_NTH_CODE,
      generateTrace: generateRemoveNthTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int len, n; if (!(cin >> len >> n)) return 0;\n  vector<int> a(len); for (int i = 0; i < len; i++) cin >> a[i];\n  int del = len - n;\n  bool first = true;\n  for (int i = 0; i < len; i++) {\n    if (i == del) continue;\n    if (!first) cout << ' ';\n    cout << a[i]; first = false;\n  }\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nln, n = data[0], data[1]\na = data[2:2+ln]\ndel_idx = ln - n\nres = [str(a[i]) for i in range(ln) if i != del_idx]\nprint(' '.join(res))`,
  },
  starterCode: {
    cpp: `struct ListNode { int val; ListNode* next; };\nListNode* removeNthFromEnd(ListNode* head, int n) {\n  // TODO\n  return head;\n}`,
    python: `def remove_nth_from_end(values: list[int], n: int) -> list[int]:\n    # TODO\n    return values`,
    typescript: REMOVE_NTH_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Remove 2nd from End', inputSummary: '5 2\n1 2 3 4 5', expectedOutput: '1 2 3 5' },
    { id: 'tc-2', label: 'Remove Head', inputSummary: '2 2\n10 20', expectedOutput: '20' },
  ],
};
