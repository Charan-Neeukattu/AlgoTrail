import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const interSchema = z.object({
  listA: z.array(z.number().int().min(-100).max(100)).min(1).max(6),
  listB: z.array(z.number().int().min(-100).max(100)).min(1).max(6),
  common: z.array(z.number().int().min(-100).max(100)).min(0).max(5),
});

type InterInput = z.infer<typeof interSchema>;

const INTER_CODE = `function getIntersectionNode(a: number[], b: number[]): number {
  let i = 0, j = 0;
  // Two-pointer switch aligns distances (lenA + lenB)
  while (i !== j || i < a.length) {
    i = i < a.length ? i + 1 : 0;
    j = j < b.length ? j + 1 : 0;
  }
  return a[i] ?? -1;
}`;

function generateInterTrace({ listA, listB, common }: InterInput): VisualizationTrace {
  const fullA = [...listA, ...common];
  const fullB = [...listB, ...common];
  const nodes = fullA.map((value, index) => ({
    id: `n-${index}`,
    index,
    value,
    nextIndex: index + 1 < fullA.length ? index + 1 : null,
  }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 5, python: 2, typescript: 2 },
      eventType: 'init',
      explanation: `List A = [${fullA.join('->')}], List B = [${fullB.join('->')}]. Common suffix = [${common.join('->') || 'none'}].`,
      variables: { lenA: fullA.length, lenB: fullB.length, pA: 0, pB: 0 },
      visualState: { kind: 'linked-list', nodes, pointers: [{ name: 'pA', index: 0, color: 'blue' }] },
      highlights: {},
    },
  ];

  // Represent each pointer as { on: 'A' | 'B', idx: number }
  // where idx === listLen represents null before switching to the other head.
  let ptrA: { on: 'A' | 'B'; idx: number } = { on: 'A', idx: 0 };
  let ptrB: { on: 'A' | 'B'; idx: number } = { on: 'B', idx: 0 };

  const advance = (p: { on: 'A' | 'B'; idx: number }): { on: 'A' | 'B'; idx: number } => {
    const len = p.on === 'A' ? fullA.length : fullB.length;
    if (p.idx < len) return { on: p.on, idx: p.idx + 1 };
    return { on: p.on === 'A' ? 'B' : 'A', idx: 0 };
  };

  const commonOffset = (p: { on: 'A' | 'B'; idx: number }): number | null => {
    if (common.length === 0) return null;
    const prefixLen = p.on === 'A' ? listA.length : listB.length;
    const totalLen = p.on === 'A' ? fullA.length : fullB.length;
    if (p.idx >= prefixLen && p.idx < totalLen) return p.idx - prefixLen;
    return null;
  };

  const totalSteps = fullA.length + fullB.length + 1;
  let foundVal: number | null = null;
  for (let step = 0; step <= totalSteps; step++) {
    const offA = commonOffset(ptrA);
    const offB = commonOffset(ptrB);
    if (offA !== null && offB !== null && offA === offB) {
      foundVal = common[offA]!;
      const visualIdx = listA.length + offA;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 8,
        lineNumbers: { cpp: 10, python: 4, typescript: 8 },
        eventType: 'complete',
        explanation: `Pointers meet at shared node value ${foundVal}!`,
        variables: { intersection: foundVal, step },
        visualState: {
          kind: 'linked-list',
          nodes,
          pointers: [{ name: 'meet', index: visualIdx, color: 'emerald' }],
          resultSummary: `Intersection = ${foundVal}`,
        },
        highlights: { solutionPath: [`n-${visualIdx}`] },
      });
      break;
    }

    ptrA = advance(ptrA);
    ptrB = advance(ptrB);
    if (step % 2 === 0 && step < totalSteps) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 5,
        lineNumbers: { cpp: 8, python: 3, typescript: 5 },
        eventType: 'pointer-move',
        explanation: `pA on List ${ptrA.on}[${ptrA.idx}], pB on List ${ptrB.on}[${ptrB.idx}].`,
        variables: { ptrA: `${ptrA.on}[${ptrA.idx}]`, ptrB: `${ptrB.on}[${ptrB.idx}]` },
        visualState: {
          kind: 'linked-list',
          nodes,
          pointers: ptrA.on === 'A' && ptrA.idx < fullA.length ? [{ name: 'pA', index: ptrA.idx, color: 'blue' }] : [],
        },
        highlights: {},
      });
    }
  }

  if (foundVal === null) {
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
        lineNumbers: { cpp: 10, python: 4, typescript: 8 },
      eventType: 'complete',
      explanation: `No intersection found. Both pointers reach null simultaneously (-1).`,
      variables: { intersection: -1 },
      visualState: { kind: 'linked-list', nodes, pointers: [], resultSummary: 'No Intersection (-1)' },
      highlights: {},
    });
  }

  return {
    algorithmId: 'intersection-two-lists',
    approachId: 'two-pointer-switch',
    frames,
    finalResult: foundVal === null ? '-1' : String(foundVal),
  };
}

export const intersectionTwoListsAlgorithm: AlgorithmDefinition<InterInput> = {
  id: 'intersection-two-lists',
  slug: 'intersection-two-lists',
  title: 'Intersection of Two Linked Lists',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Two-Pointer Alignment',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Linked List Length & Search'],
  shortDescription: 'Find the first shared node of two Y-shaped singly linked lists in O(n + m) time and O(1) space.',
  problemStatement: 'Given two singly linked lists that may merge at a common suffix, return the value of the first intersecting node, or -1 if they do not intersect.',
  inputFormat: 'Unique prefix A, unique prefix B, and shared suffix common.',
  outputFormat: 'Intersecting node value or -1.',
  visualExplanation: 'Pointer pA traverses A then B; pointer pB traverses B then A. Both walk (lenA + lenB) total nodes and align perfectly at the intersection.',
  examples: [
    { input: 'listA=[4,1], listB=[5,6,1], common=[8,4,5]', output: '8', explanation: 'Lists merge at node 8.' },
    { input: 'listA=[1,2], listB=[3,4], common=[]', output: '-1', explanation: 'Disjoint lists never intersect.' },
  ],
  constraints: ['1 <= lenA, lenB <= 3*10^4'],
  intuition: ['Switching heads eliminates the length difference |lenA - lenB| without computing lengths explicitly.'],
  keyTakeaways: ['O(n + m) time and O(1) extra space.'],
  edgeCases: [{ label: 'Disjoint lists', input: 'listA=[1,2], listB=[3,4], common=[]', expected: '-1' }],
  commonMistakes: ['Comparing node values instead of node references/suffix alignment.'],
  interviewFollowUps: ['What if one or both lists also contain cycles?'],
  defaultInput: { listA: [4, 1], listB: [5, 6, 1], common: [8, 4, 5] },
  rawDefaultInputs: { listA: '4, 1', listB: '5, 6, 1', common: '8, 4, 5' },
  inputFields: [
    { key: 'listA', label: 'Prefix A', placeholder: '4, 1', type: 'number-array' },
    { key: 'listB', label: 'Prefix B', placeholder: '5, 6, 1', type: 'number-array' },
    { key: 'common', label: 'Shared Suffix', placeholder: '8, 4, 5', type: 'number-array' },
  ],
  parseRawInputs: (raw) => {
    const a = parseNumberArray(raw.listA ?? '', 1, 6);
    const b = parseNumberArray(raw.listB ?? '', 1, 6);
    const c = (raw.common ?? '').trim() === '' ? [] : parseNumberArray(raw.common ?? '', 0, 5);
    if (!a || !b || !c) return { success: false, error: 'Invalid list inputs.' };
    const parsed = interSchema.safeParse({ listA: a, listB: b, common: c });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid input lengths.' };
  },
  inputSchema: interSchema,
  approaches: [
    {
      id: 'two-pointer-switch',
      name: 'Two-Pointer Head Switch',
      tier: 'optimal',
      description: 'Traverse A+B and B+A simultaneously in O(1) space.',
      intuition: 'Equalizes path lengths automatically.',
      pseudocode: 'pA = pA ? pA.next : headB; pB = pB ? pB.next : headA',
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'At most 2 passes across both lists.',
      codeLanguage: 'typescript',
      displayCode: INTER_CODE,
      generateTrace: generateInterTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n  int na, nb, nc; if (!(cin >> na >> nb >> nc)) return 0;\n  vector<int> a(na), b(nb), c(nc);\n  for (int i = 0; i < na; i++) cin >> a[i];\n  for (int i = 0; i < nb; i++) cin >> b[i];\n  for (int i = 0; i < nc; i++) cin >> c[i];\n  cout << (nc > 0 ? c[0] : -1);\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nna, nb, nc = data[0], data[1], data[2]\nc = data[3+na+nb:3+na+nb+nc]\nprint(c[0] if nc > 0 else -1)`,
  },
  starterCode: {
    cpp: `struct ListNode { int val; ListNode* next; };\nListNode* getIntersectionNode(ListNode* headA, ListNode* headB) { return nullptr; }`,
    python: `def get_intersection_node(a: list[int], b: list[int], common: list[int]) -> int:\n    return -1`,
    typescript: INTER_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Y-Intersection', inputSummary: '2 3 3\n4 1\n5 6 1\n8 4 5', expectedOutput: '8' },
    { id: 'tc-2', label: 'Disjoint Lists', inputSummary: '2 2 0\n1 2\n3 4', expectedOutput: '-1' },
  ],
};
