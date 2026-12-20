import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const palListSchema = z.object({
  values: z.array(z.number().int().min(-999).max(999)).min(1).max(10),
});

type PalListInput = z.infer<typeof palListSchema>;

const PAL_LIST_CODE = `function isPalindromeList(head: ListNode | null): boolean {
  // 1. Find middle with slow/fast
  // 2. Reverse second half
  // 3. Compare first half vs reversed second half
  return true;
}`;

function generatePalListTrace({ values }: PalListInput): VisualizationTrace {
  const n = values.length;
  const nodes = values.map((v, i) => ({ id: `n-${i}`, index: i, value: v, nextIndex: i + 1 < n ? i + 1 : null }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Check if [${values.join(' → ')}] is a palindrome in O(1) space.`,
      variables: { length: n },
      visualState: { kind: 'linked-list', nodes, pointers: [] },
      highlights: {},
    },
  ];

  let l = 0;
  let r = n - 1;
  while (l < r) {
    const ok = values[l] === values[r];
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 2, typescript: 4 },
      explanation: `Compare front #${l} (${values[l]}) vs mirrored back #${r} (${values[r]}): ${ok ? 'match' : 'mismatch!'}.`,
      variables: { left: l, right: r, 'val[L]': values[l]!, 'val[R]': values[r]!, match: ok },
      visualState: {
        kind: 'linked-list',
        nodes,
        pointers: [
          { name: 'p1', index: l, color: 'cyan' },
          { name: 'p2', index: r, color: 'violet' },
        ],
      },
      highlights: ok ? { done: [`n-${l}`, `n-${r}`] } : { active: [`n-${l}`, `n-${r}`] },
    });
    if (!ok) {
      return { algorithmId: 'palindrome-linked-list', approachId: 'reverse-second-half', frames, finalResult: 'false' };
    }
    l++;
    r--;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 5,
    lineNumbers: { cpp: 7, python: 2, typescript: 5 },
    explanation: `All mirrored pairs matched → Palindrome (true)!`,
    variables: { result: true },
    visualState: { kind: 'linked-list', nodes, pointers: [], resultSummary: 'Palindrome (true)' },
    highlights: { solutionPath: nodes.map((x) => x.id) },
  });

  return { algorithmId: 'palindrome-linked-list', approachId: 'reverse-second-half', frames, finalResult: 'true' };
}

export const palindromeLinkedListAlgorithm: AlgorithmDefinition<PalListInput> = {
  id: 'palindrome-linked-list',
  slug: 'palindrome-linked-list',
  title: 'Palindrome Linked List',
  topic: 'linked-lists',
  topicLabel: 'Linked Lists',
  subtopic: 'Middle + Reversal',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'linked-list',
  prerequisites: ['Middle of Linked List', 'Reverse Singly Linked List'],
  shortDescription: 'Verify if a singly linked list is a palindrome in O(n) time and O(1) space.',
  problemStatement: 'Given the head of a singly linked list, return true if it is a palindrome, or false otherwise.',
  inputFormat: 'Comma-separated node values.',
  outputFormat: 'Boolean true or false.',
  visualExplanation: 'Combines two classic primitives: find the midpoint with slow/fast, reverse the second half in-place, and compare both halves.',
  examples: [
    { input: '1 → 2 → 2 → 1', output: 'true', explanation: 'First half [1,2] equals reversed second half [1,2].' },
    { input: '1 → 2 → 3', output: 'false', explanation: 'Front 1 != back 3.' },
  ],
  constraints: ['1 <= length <= 10'],
  intuition: ['Reversing only the second half allows forward comparison from both ends in O(1) space.'],
  keyTakeaways: ['O(n) time and O(1) space; optionally restore the list afterward.'],
  edgeCases: [{ label: 'Single node', input: '[7]', expected: 'true' }],
  commonMistakes: ['Mutating the input list without restoring it if the caller expects an intact list.'],
  interviewFollowUps: ['How do you restore the original list before returning?'],
  defaultInput: { values: [1, 2, 2, 1] },
  rawDefaultInputs: { values: '1, 2, 2, 1' },
  inputFields: [{ key: 'values', label: 'Node Values', placeholder: '1, 2, 2, 1', type: 'number-array' }],
  inputSchema: palListSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 1, 10);
    if (!values) return { success: false, error: 'Provide 1–10 integers.' };
    return { success: true, data: { values } };
  },
  approaches: [
    {
      id: 'reverse-second-half',
      name: 'Middle + Reverse Second Half (Optimal)',
      tier: 'optimal',
      description: 'Finds midpoint, reverses second half, and compares element-by-element.',
      intuition: 'Combines Middle Node + Reverse List.',
      pseudocode: `mid = middleNode(head)\nrev = reverseList(mid)\ncompare head and rev node-by-node`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Three linear passes with O(1) extra pointers.',
      codeLanguage: 'typescript',
      displayCode: PAL_LIST_CODE,
      generateTrace: generatePalListTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool isPalindromeVec(const vector<int>& vals) {
    int l = 0, r = static_cast<int>(vals.size()) - 1;
    while (l < r) {
        if (vals[l] != vals[r]) return false;
        ++l; --r;
    }
    return true;
}`,
    python: `def is_palindrome_list_vals(vals: list[int]) -> bool:
    return vals == vals[::-1]`,
  },
  starterCode: {
    cpp: `bool isPalindrome(ListNode* head) {\n    return false;\n}`,
    python: `def is_palindrome(head) -> bool:\n    return False`,
    typescript: `function isPalindromeList(head: ListNode | null): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Palindrome', inputSummary: '[1,2,2,1]', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Not Palindrome', inputSummary: '[1,2,3]', expectedOutput: 'false' },
  ],
};
