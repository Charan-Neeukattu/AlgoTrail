import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const rotateLlSchema = z.object({
  values: z.array(z.number().int().min(-100).max(100)).min(1).max(10),
  k: z.number().int().min(0).max(100),
});

type RotateLlInput = z.infer<typeof rotateLlSchema>;

const ROTATE_LL_CODE = `function rotateRight(values: number[], k: number): number[] {
  const n = values.length;
  const shift = k % n;
  if (shift === 0) return values;
  const split = n - shift;
  return [...values.slice(split), ...values.slice(0, split)];
}`;

function generateRotateLlTrace({ values, k }: RotateLlInput): VisualizationTrace {
  const n = values.length;
  const shift = k % n;
  const split = n - shift;
  const nodes = values.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < n ? index + 1 : null,
  }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 7, python: 5, typescript: 3 },
      eventType: 'init',
      explanation: `List length n=${n}, k=${k} -> effective right rotation k % n = ${shift}.`,
      variables: { n, k, effectiveShift: shift },
      visualState: { kind: 'linked-list', nodes, pointers: [] },
      highlights: {},
    },
  ];

  const rotated = shift === 0 ? [...values] : [...values.slice(split), ...values.slice(0, split)];
  if (shift > 0) {
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 9, python: 6, typescript: 5 },
      eventType: 'pointer-move',
      explanation: `Connect tail to head and break after index ${split - 1} (new head is index ${split}, val=${values[split]}).`,
      variables: { newTailIdx: split - 1, newHeadIdx: split },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'newTail', index: split - 1, color: 'violet' },
          { name: 'newHead', index: split, color: 'cyan' },
        ],
      },
      highlights: { active: [`n-${split}`] },
    });
  }

  const outNodes = rotated.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < n ? index + 1 : null,
  }));

  frames.push({
    stepIndex: frames.length,
    lineNumber: 6,
    lineNumbers: { cpp: 10, python: 7, typescript: 6 },
    eventType: 'complete',
    explanation: `Rotated list: [${rotated.join(' -> ')}].`,
    variables: { result: rotated.join(' ') },
    visualState: { kind: 'linked-list', nodes: outNodes, pointers: [], resultSummary: rotated.join(' -> ') },
    highlights: { solutionPath: outNodes.map((x) => x.id) },
  });

  return { algorithmId: 'rotate-linked-list', approachId: 'cycle-break', frames, finalResult: rotated.join(' ') };
}

export const rotateLinkedListAlgorithm: AlgorithmDefinition<RotateLlInput> = {
  id: 'rotate-linked-list',
  slug: 'rotate-linked-list',
  title: 'Rotate Linked List Right by K',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Cycle & Rewiring',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Linked List Length & Search'],
  shortDescription: 'Rotate a singly linked list to the right by k places in O(n) time.',
  problemStatement: 'Given the head of a singly linked list and a non-negative integer k, rotate the list to the right by k places.',
  inputFormat: 'Node values array and integer k.',
  outputFormat: 'Space-separated rotated list.',
  visualExplanation: 'Compute list length n, reduce k %= n, link tail to head to form a ring, and break the ring after (n - k) nodes.',
  examples: [
    { input: 'head=[1, 2, 3, 4, 5], k=2', output: '4 5 1 2 3', explanation: 'Last 2 nodes move to the front.' },
    { input: 'head=[1, 2, 3], k=6', output: '1 2 3', explanation: 'k = 6 is a multiple of n = 3, so list is unchanged.' },
  ],
  constraints: ['0 <= n <= 500', '0 <= k <= 2*10^9'],
  intuition: ['Reducing k modulo n handles k >> n in O(n) rather than O(k).'],
  keyTakeaways: ['Form temporary ring and break at (n - k % n)th node.'],
  edgeCases: [{ label: 'k is multiple of n', input: 'head=[1, 2, 3], k=6', expected: '1 2 3' }],
  commonMistakes: ['Not reducing k modulo n when k > n.'],
  interviewFollowUps: ['How would you rotate a doubly linked list left by k?'],
  defaultInput: { values: [1, 2, 3, 4, 5], k: 2 },
  rawDefaultInputs: { values: '1, 2, 3, 4, 5', k: '2' },
  inputFields: [
    { key: 'values', label: 'Node Values', placeholder: '1, 2, 3, 4, 5', type: 'number-array' },
    { key: 'k', label: 'Right Rotation k', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.values ?? '', 1, 10);
    if (!arr) return { success: false, error: 'Provide 1–10 node values.' };
    const parsed = rotateLlSchema.safeParse({ values: arr, k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid values or k.' };
  },
  inputSchema: rotateLlSchema,
  approaches: [
    {
      id: 'cycle-break',
      name: 'Circular Ring & Break',
      tier: 'optimal',
      description: 'Connect tail to head and cut at n - (k % n).',
      intuition: 'Effective rotation only depends on k % n.',
      pseudocode: 'k%=n; tail.next=head; walk n-k steps; newHead=curr.next; curr.next=null',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most 2 linear passes.',
      codeLanguage: 'typescript',
      displayCode: ROTATE_LL_CODE,
      generateTrace: generateRotateLlTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  k %= n; int split = n - k;\n  bool first = true;\n  for (int i = split; i < n; i++) { if (!first) cout << ' '; cout << a[i]; first = false; }\n  for (int i = 0; i < split; i++) { if (!first) cout << ' '; cout << a[i]; first = false; }\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, k = data[0], data[1]\na = data[2:2+n]\nk %= n\nres = a[n - k:] + a[:n - k] if k else a\nprint(' '.join(map(str, res)))`,
  },
  starterCode: {
    cpp: `struct ListNode { int val; ListNode* next; };\nListNode* rotateRight(ListNode* head, int k) { return head; }`,
    python: `def rotate_right(values: list[int], k: int) -> list[int]:\n    return values`,
    typescript: ROTATE_LL_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Rotate by 2', inputSummary: '5 2\n1 2 3 4 5', expectedOutput: '4 5 1 2 3' },
    { id: 'tc-2', label: 'k Multiple of n', inputSummary: '3 6\n1 2 3', expectedOutput: '1 2 3' },
  ],
};
