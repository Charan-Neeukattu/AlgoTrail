import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const mergeListsSchema = z.object({
  list1: z.array(z.number().int().min(-999).max(999)).min(1).max(6),
  list2: z.array(z.number().int().min(-999).max(999)).min(1).max(6),
});

type MergeListsInput = z.infer<typeof mergeListsSchema>;

const MERGE_LISTS_CODE = `function mergeTwoLists(l1: ListNode | null, l2: ListNode | null): ListNode | null {
  const dummy = new ListNode(0);
  let tail = dummy;
  while (l1 && l2) {
    if (l1.val <= l2.val) {
      tail.next = l1; l1 = l1.next;
    } else {
      tail.next = l2; l2 = l2.next;
    }
    tail = tail.next;
  }
  tail.next = l1 ?? l2;
  return dummy.next;
}`;

function generateMergeListsTrace({ list1, list2 }: MergeListsInput): VisualizationTrace {
  const a = [...list1].sort((x, y) => x - y);
  const b = [...list2].sort((x, y) => x - y);
  const merged: number[] = [];
  let i = 0;
  let j = 0;
  const frames: StepFrame[] = [];

  const makeNodes = () =>
    merged.map((v, idx) => ({ id: `m-${idx}`, index: idx, value: v, nextIndex: idx + 1 < merged.length ? idx + 1 : null }));

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    lineNumbers: { cpp: 3, python: 2, typescript: 3 },
    explanation: `Merge sorted lists [${a.join(' → ')}] and [${b.join(' → ')}] using a dummy head.`,
    variables: { i: 0, j: 0 },
    visualState: { kind: 'linked-list', nodes: [], pointers: [] },
    highlights: {},
  });

  while (i < a.length && j < b.length) {
    const pickA = a[i]! <= b[j]!;
    const picked = pickA ? a[i++]! : b[j++]!;
    merged.push(picked);
    frames.push({
      stepIndex: frames.length,
      lineNumber: pickA ? 6 : 8,
      lineNumbers: pickA ? { cpp: 5, python: 5, typescript: 6 } : { cpp: 6, python: 7, typescript: 8 },
      explanation: `Append ${picked} from ${pickA ? 'List 1' : 'List 2'}.`,
      variables: { i, j, appended: picked },
      visualState: {
        kind: 'linked-list',
        nodes: makeNodes(),
        pointers: [{ name: 'tail', index: merged.length - 1, color: 'cyan' }],
      },
      highlights: { updated: [`m-${merged.length - 1}`] },
    });
  }

  while (i < a.length) merged.push(a[i++]!);
  while (j < b.length) merged.push(b[j++]!);

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 10, python: 10, typescript: 13 },
    explanation: `Merged list: ${merged.join(' → ')}.`,
    variables: { length: merged.length },
    visualState: {
      kind: 'linked-list',
      nodes: makeNodes(),
      pointers: [{ name: 'head', index: 0, color: 'emerald' }],
      resultSummary: merged.join(' → '),
    },
    highlights: { solutionPath: merged.map((_, idx) => `m-${idx}`) },
  });

  return { algorithmId: 'merge-two-sorted-lists', approachId: 'dummy-head', frames, finalResult: `[${merged.join(', ')}]` };
}

export const mergeTwoListsAlgorithm: AlgorithmDefinition<MergeListsInput> = {
  id: 'merge-two-sorted-lists',
  slug: 'merge-two-sorted-lists',
  title: 'Merge Two Sorted Lists',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Sorted Merge',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Linked Lists', 'Two Pointers'],
  shortDescription: 'Splice two sorted linked lists into a single sorted list in O(n + m) time.',
  problemStatement: 'Given the heads of two sorted singly linked lists, merge them into one sorted list by splicing together their nodes.',
  inputFormat: 'Two comma-separated sorted integer lists.',
  outputFormat: 'Merged sorted list.',
  visualExplanation: 'A sentinel dummy node eliminates head-initialization edge cases while tail appends the smaller head at each step.',
  examples: [
    { input: 'l1=[1, 2, 4], l2=[1, 3, 4]', output: '[1, 1, 2, 3, 4, 4]', explanation: 'Nodes are attached in non-decreasing order.' },
    { input: 'l1=[1], l2=[2, 3, 4]', output: '[1, 2, 3, 4]', explanation: 'Remaining tail [2, 3, 4] is appended directly.' },
  ],
  constraints: ['1 <= length <= 6 per list'],
  intuition: ['A dummy sentinel node keeps the loop uniform from the very first node.'],
  keyTakeaways: ['O(n + m) time and O(1) auxiliary space when splicing existing nodes.'],
  edgeCases: [{ label: 'One list exhausted early', input: 'l1=[1], l2=[2,3,4]', expected: '[1,2,3,4]' }],
  commonMistakes: ['Forgetting to attach the remaining non-empty tail after the while loop ends.'],
  interviewFollowUps: ['How do you merge K sorted linked lists in O(N log K) time?'],
  defaultInput: { list1: [1, 2, 4], list2: [1, 3, 4] },
  rawDefaultInputs: { list1: '1, 2, 4', list2: '1, 3, 4' },
  inputFields: [
    { key: 'list1', label: 'Sorted List 1', placeholder: '1, 2, 4', type: 'number-array' },
    { key: 'list2', label: 'Sorted List 2', placeholder: '1, 3, 4', type: 'number-array' },
  ],
  inputSchema: mergeListsSchema,
  parseRawInputs: (raw) => {
    const list1 = parseNumberArray(raw.list1 ?? '', 1, 6);
    const list2 = parseNumberArray(raw.list2 ?? '', 1, 6);
    if (!list1 || !list2) return { success: false, error: 'Each list must contain 1–6 integers.' };
    return { success: true, data: { list1, list2 } };
  },
  approaches: [
    {
      id: 'dummy-head',
      name: 'Dummy Sentinel Two-Pointer (Optimal)',
      tier: 'optimal',
      description: 'Attaches the smaller node to tail and appends any remaining suffix.',
      intuition: 'Dummy node avoids special-casing the first node.',
      pseudocode: `dummy = ListNode(0); tail = dummy\nwhile l1 and l2:\n  if l1.val <= l2.val: tail.next = l1; l1 = l1.next\n  else: tail.next = l2; l2 = l2.next\n  tail = tail.next\ntail.next = l1 or l2\nreturn dummy.next`,
      timeComplexity: 'O(n + m)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'In-place node splicing.',
      codeLanguage: 'typescript',
      displayCode: MERGE_LISTS_CODE,
      generateTrace: generateMergeListsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> mergeSortedLists(const vector<int>& a, const vector<int>& b) {
    vector<int> res;
    size_t i = 0, j = 0;
    while (i < a.size() && j < b.size()) {
        if (a[i] <= b[j]) res.push_back(a[i++]);
        else res.push_back(b[j++]);
    }
    while (i < a.size()) res.push_back(a[i++]);
    while (j < b.size()) res.push_back(b[j++]);
    return res;
}`,
    python: `def merge_sorted_lists(a: list[int], b: list[int]) -> list[int]:
    res, i, j = [], 0, 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            res.append(a[i]); i += 1
        else:
            res.append(b[j]); j += 1
    res.extend(a[i:])
    res.extend(b[j:])
    return res`,
  },
  starterCode: {
    cpp: `ListNode* mergeTwoLists(ListNode* l1, ListNode* l2) {\n    return nullptr;\n}`,
    python: `def merge_two_lists(l1, l2):\n    return None`,
    typescript: `function mergeTwoLists(l1: ListNode | null, l2: ListNode | null): ListNode | null {\n  return null;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'l1=[1,2,4], l2=[1,3,4]', expectedOutput: '[1, 1, 2, 3, 4, 4]' },
    { id: 'tc-2', label: 'Unequal Length', inputSummary: 'l1=[1], l2=[2,3,4]', expectedOutput: '[1, 2, 3, 4]' },
  ],
};
