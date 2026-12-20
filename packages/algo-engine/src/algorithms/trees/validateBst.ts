import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, TreeNodeState, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const bstSchema = z.object({
  values: z.array(z.number().int().min(-999).max(999)).min(1).max(7),
});

type BstInput = z.infer<typeof bstSchema>;

const COORDS: Array<{ x: number; y: number; parent: number | null }> = [
  { x: 180, y: 35, parent: null },
  { x: 95, y: 105, parent: 0 },
  { x: 265, y: 105, parent: 0 },
  { x: 50, y: 175, parent: 1 },
  { x: 140, y: 175, parent: 1 },
  { x: 220, y: 175, parent: 2 },
  { x: 310, y: 175, parent: 2 },
];

const BST_CODE = `function isValidBST(node: TreeNode | null, min = -Infinity, max = Infinity): boolean {
  if (!node) return true;
  if (node.val <= min || node.val >= max) return false;
  return isValidBST(node.left, min, node.val) && isValidBST(node.right, node.val, max);
}`;

function generateBstTrace({ values }: BstInput): VisualizationTrace {
  const nodes: TreeNodeState[] = values.map((v, i) => ({
    id: `t-${i}`,
    label: String(v),
    x: COORDS[i]!.x,
    y: COORDS[i]!.y,
    parentId: COORDS[i]!.parent !== null ? `t-${COORDS[i]!.parent}` : null,
  }));
  const frames: StepFrame[] = [];
  const validIds: string[] = [];

  function check(idx: number, min: number, max: number): boolean {
    if (idx >= values.length) return true;
    const val = values[idx]!;
    const ok = val > min && val < max;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 5, typescript: 3 },
      explanation: `Check node ${val} within (${min === -Infinity ? '-∞' : min}, ${max === Infinity ? '+∞' : max}): ${ok ? 'valid' : 'VIOLATION!'}.`,
      variables: { node: val, min: min === -Infinity ? '-∞' : min, max: max === Infinity ? '+∞' : max, valid: ok },
      visualState: { kind: 'tree', nodes },
      highlights: ok ? { done: [...validIds], active: [`t-${idx}`] } : { active: [`t-${idx}`] },
    });
    if (!ok) return false;
    validIds.push(`t-${idx}`);
    return check(2 * idx + 1, min, val) && check(2 * idx + 2, val, max);
  }

  const res = check(0, -Infinity, Infinity);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 4,
    lineNumbers: { cpp: 4, python: 7, typescript: 4 },
    explanation: res ? 'All nodes satisfy BST bounds (true).' : 'BST property violated (false).',
    variables: { result: res },
    visualState: { kind: 'tree', nodes, resultSummary: res ? 'Valid BST (true)' : 'Invalid BST (false)' },
    highlights: res ? { solutionPath: validIds } : {},
  });

  return { algorithmId: 'validate-bst', approachId: 'min-max-bounds', frames, finalResult: String(res) };
}

export const validateBstAlgorithm: AlgorithmDefinition<BstInput> = {
  id: 'validate-bst',
  slug: 'validate-binary-search-tree',
  title: 'Validate Binary Search Tree',
  topic: 'trees-bst',
  topicLabel: 'Binary Trees & BST',
  subtopic: 'BST Bounds',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'tree',
  prerequisites: ['Binary Tree Inorder Traversal'],
  shortDescription: 'Verify that every node in a binary tree obeys strict BST (min, max) ancestor bounds.',
  problemStatement: 'Given a binary tree, determine if it is a valid Binary Search Tree (BST): every left descendant is strictly less and every right descendant is strictly greater.',
  inputFormat: '1–7 integers in level-order.',
  outputFormat: 'Boolean true or false.',
  visualExplanation: 'Propagating (min, max) bounds down the recursion catches subtle violations where a grandchild violates a grandparent bound.',
  examples: [
    { input: 'tree = [4, 2, 6, 1, 3, 5, 7]', output: 'true', explanation: 'Every node lies strictly within its inherited (min, max) interval.' },
    { input: 'tree = [5, 1, 4, 3, 6]', output: 'false', explanation: 'Right child 4 is less than root 5, violating BST bounds.' },
  ],
  constraints: ['1 <= nodes <= 7'],
  intuition: ['Checking only immediate children is insufficient; bounds must come from all ancestors.'],
  keyTakeaways: ['O(n) time and O(h) space.'],
  edgeCases: [{ label: 'Grandchild violation', input: '[5, 1, 6, null, null, 3, 7]', expected: 'false' }],
  commonMistakes: ['Only comparing `node.left.val < node.val < node.right.val` instead of passing global bounds.'],
  interviewFollowUps: ['How can you validate a BST using Inorder Traversal?'],
  defaultInput: { values: [4, 2, 6, 1, 3, 5, 7] },
  rawDefaultInputs: { values: '4, 2, 6, 1, 3, 5, 7' },
  inputFields: [{ key: 'values', label: 'Level-Order Nodes (1–7)', placeholder: '4, 2, 6, 1, 3, 5, 7', type: 'number-array' }],
  inputSchema: bstSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 1, 7);
    if (!values) return { success: false, error: 'Provide 1–7 integers.' };
    return { success: true, data: { values } };
  },
  approaches: [
    {
      id: 'min-max-bounds',
      name: 'Min/Max Ancestor Bounds (Optimal)',
      tier: 'optimal',
      description: 'Propagates strict (min, max) bounds down DFS.',
      intuition: 'Left child tightens max; right child tightens min.',
      pseudocode: `valid(node, lo, hi):\n  if not node: return true\n  if node.val <= lo or node.val >= hi: return false\n  return valid(left, lo, node.val) and valid(right, node.val, hi)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      complexityExplanation: 'Visits each node once.',
      codeLanguage: 'typescript',
      displayCode: BST_CODE,
      generateTrace: generateBstTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool validBstHelper(const vector<int>& tree, size_t i, long long lo, long long hi) {
    if (i >= tree.size()) return true;
    if (tree[i] <= lo || tree[i] >= hi) return false;
    return validBstHelper(tree, 2 * i + 1, lo, tree[i]) && validBstHelper(tree, 2 * i + 2, tree[i], hi);
}
bool isValidBstArray(const vector<int>& tree) {
    return validBstHelper(tree, 0, LLONG_MIN, LLONG_MAX);
}`,
    python: `def is_valid_bst_array(tree: list[int]) -> bool:
    def dfs(i: int, lo: float, hi: float) -> bool:
        if i >= len(tree):
            return True
        if not (lo < tree[i] < hi):
            return False
        return dfs(2 * i + 1, lo, tree[i]) and dfs(2 * i + 2, tree[i], hi)
    return dfs(0, float('-inf'), float('inf'))`,
  },
  starterCode: {
    cpp: `bool isValidBST(TreeNode* root) {\n    return true;\n}`,
    python: `def is_valid_bst(root) -> bool:\n    return True`,
    typescript: `function isValidBST(node: TreeNode | null): boolean {\n  return true;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Valid BST', inputSummary: '[4,2,6,1,3,5,7]', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Invalid BST', inputSummary: '[5,1,4,3,6]', expectedOutput: 'false' },
  ],
};
