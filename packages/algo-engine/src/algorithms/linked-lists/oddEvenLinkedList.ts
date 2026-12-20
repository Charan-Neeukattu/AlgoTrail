import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const oddEvenSchema = z.object({
  values: z.array(z.number().int().min(-100).max(100)).min(1).max(10),
});

type OddEvenInput = z.infer<typeof oddEvenSchema>;

const ODD_EVEN_CODE = `function oddEvenList(values: number[]): number[] {
  const odd: number[] = [], even: number[] = [];
  for (let i = 0; i < values.length; i++) {
    if (i % 2 === 0) odd.push(values[i]);
    else even.push(values[i]);
  }
  return [...odd, ...even];
}`;

function generateOddEvenTrace({ values }: OddEvenInput): VisualizationTrace {
  const nodes = values.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < values.length ? index + 1 : null,
  }));

  const odd: number[] = [];
  const even: number[] = [];
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Group 1-based odd positions before even positions for [${values.join(' -> ')}].`,
      variables: { oddCount: 0, evenCount: 0 },
      visualState: { kind: 'linked-list', nodes, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < values.length; i++) {
    const isOddPos = i % 2 === 0; // 0-indexed even = 1-based odd
    if (isOddPos) odd.push(values[i]!);
    else even.push(values[i]!);

    frames.push({
      stepIndex: frames.length,
      lineNumber: isOddPos ? 4 : 5,
      lineNumbers: isOddPos ? { cpp: 8, python: 4, typescript: 4 } : { cpp: 9, python: 4, typescript: 5 },
      eventType: 'pointer-move',
      explanation: `Node ${i + 1} (val=${values[i]}) → ${isOddPos ? 'Odd chain' : 'Even chain'}.`,
      variables: { nodePos: i + 1, value: values[i]!, oddChain: odd.join(' '), evenChain: even.join(' ') },
      visualState: { kind: 'linked-list', nodes, pointers: [{ name: isOddPos ? 'odd' : 'even', index: i, color: isOddPos ? 'blue' : 'violet' }] },
      highlights: { active: [`n-${i}`] },
    });
  }

  const combined = [...odd, ...even];
  const outNodes = combined.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < combined.length ? index + 1 : null,
  }));

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 9, python: 5, typescript: 7 },
    eventType: 'complete',
    explanation: `Linked odd tail to even head: [${combined.join(' -> ')}].`,
    variables: { result: combined.join(' ') },
    visualState: { kind: 'linked-list', nodes: outNodes, pointers: [], resultSummary: combined.join(' -> ') },
    highlights: { solutionPath: outNodes.map((x) => x.id) },
  });

  return { algorithmId: 'odd-even-linked-list', approachId: 'in-place-rewire', frames, finalResult: combined.join(' ') };
}

export const oddEvenLinkedListAlgorithm: AlgorithmDefinition<OddEvenInput> = {
  id: 'odd-even-linked-list',
  slug: 'odd-even-linked-list',
  title: 'Segregate Odd & Even Index Nodes',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Pointer Rewiring',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Reverse Linked List'],
  shortDescription: 'Group all odd-positioned nodes followed by even-positioned nodes in O(n) time and O(1) space.',
  problemStatement: 'Given the head of a singly linked list, group all nodes with odd 1-based indices together followed by the nodes with even 1-based indices, preserving relative order.',
  inputFormat: 'Node values array.',
  outputFormat: 'Space-separated reordered list.',
  visualExplanation: 'Maintain odd and even pointers stepping two hops via odd.next = even.next and even.next = odd.next, then attach odd.next = evenHead.',
  examples: [
    { input: 'head=[1, 2, 3, 4, 5]', output: '1 3 5 2 4', explanation: 'Positions 1,3,5 then 2,4.' },
    { input: 'head=[10, 20]', output: '10 20', explanation: 'Two-node list keeps odd position 1 before even position 2.' },
  ],
  constraints: ['0 <= length <= 10^4'],
  intuition: ['Note that grouping is by node position (index), not node value!'],
  keyTakeaways: ['Save evenHead before rewiring so odd tail can connect to it at the end.'],
  edgeCases: [{ label: 'Two nodes', input: 'head=[10, 20]', expected: '10 20' }],
  commonMistakes: ['Confusing node index parity with node value parity.'],
  interviewFollowUps: ['How would you segregate by even/odd node values instead?'],
  defaultInput: { values: [1, 2, 3, 4, 5, 6] },
  rawDefaultInputs: { values: '1, 2, 3, 4, 5, 6' },
  inputFields: [{ key: 'values', label: 'Node Values', placeholder: '1, 2, 3, 4, 5, 6', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.values ?? '', 1, 10);
    if (!arr) return { success: false, error: 'Provide 1–10 node values.' };
    const parsed = oddEvenSchema.safeParse({ values: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input.' };
  },
  inputSchema: oddEvenSchema,
  approaches: [
    {
      id: 'in-place-rewire',
      name: 'Odd/Even Pointer Rewiring',
      tier: 'optimal',
      description: 'Partition odd and even chains in O(n) time, O(1) space.',
      intuition: 'Alternating next links build both chains simultaneously.',
      pseudocode: 'odd.next=even.next; odd=odd.next; even.next=odd.next; even=even.next; odd.next=evenHead',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single pass over all nodes.',
      codeLanguage: 'typescript',
      displayCode: ODD_EVEN_CODE,
      generateTrace: generateOddEvenTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  bool first = true;\n  for (int i = 0; i < n; i += 2) { if (!first) cout << ' '; cout << a[i]; first = false; }\n  for (int i = 1; i < n; i += 2) { if (!first) cout << ' '; cout << a[i]; first = false; }\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\nres = a[0::2] + a[1::2]\nprint(' '.join(map(str, res)))`,
  },
  starterCode: {
    cpp: `struct ListNode { int val; ListNode* next; };\nListNode* oddEvenList(ListNode* head) { return head; }`,
    python: `def odd_even_list(values: list[int]) -> list[int]:\n    return values`,
    typescript: ODD_EVEN_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Odd Length', inputSummary: '5\n1 2 3 4 5', expectedOutput: '1 3 5 2 4' },
    { id: 'tc-2', label: 'Even Length', inputSummary: '6\n1 2 3 4 5 6', expectedOutput: '1 3 5 2 4 6' },
  ],
};
