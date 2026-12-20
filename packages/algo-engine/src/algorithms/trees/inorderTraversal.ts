import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, TreeNodeState, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const treeSchema = z.object({
  values: z.array(z.number().int().min(-999).max(999)).min(1).max(7),
});

type TreeInput = z.infer<typeof treeSchema>;

const COORDS: Array<{ x: number; y: number; parent: number | null }> = [
  { x: 180, y: 35, parent: null },
  { x: 95, y: 105, parent: 0 },
  { x: 265, y: 105, parent: 0 },
  { x: 50, y: 175, parent: 1 },
  { x: 140, y: 175, parent: 1 },
  { x: 220, y: 175, parent: 2 },
  { x: 310, y: 175, parent: 2 },
];

const INORDER_CODE = `function inorder(root: TreeNode | null, out: number[] = []): number[] {
  if (!root) return out;
  inorder(root.left, out);
  out.push(root.val);
  inorder(root.right, out);
  return out;
}`;

function generateInorderTrace({ values }: TreeInput): VisualizationTrace {
  const nodes: TreeNodeState[] = values.map((v, i) => ({
    id: `t-${i}`,
    label: String(v),
    x: COORDS[i]!.x,
    y: COORDS[i]!.y,
    parentId: COORDS[i]!.parent !== null ? `t-${COORDS[i]!.parent}` : null,
  }));
  const order: string[] = [];
  const doneIds: string[] = [];
  const frames: StepFrame[] = [];

  function dfs(idx: number) {
    if (idx >= values.length) return;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 6, typescript: 3 },
      explanation: `Visit node ${values[idx]}: descend to left child.`,
      variables: { current: values[idx]!, order: order.join(',') },
      visualState: { kind: 'tree', nodes, traversalOrder: [...order] },
      highlights: { active: [`t-${idx}`], done: [...doneIds] },
    });
    dfs(2 * idx + 1);
    order.push(String(values[idx]));
    doneIds.push(`t-${idx}`);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 7, typescript: 4 },
      explanation: `Record ${values[idx]} in inorder result: [${order.join(', ')}].`,
      variables: { recorded: values[idx]!, order: order.join(',') },
      visualState: { kind: 'tree', nodes, traversalOrder: [...order] },
      highlights: { updated: [`t-${idx}`], done: [...doneIds] },
    });
    dfs(2 * idx + 2);
  }

  dfs(0);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 6,
      lineNumbers: { cpp: 10, python: 10, typescript: 6 },
    explanation: `Inorder traversal complete: [${order.join(', ')}].`,
    variables: { result: `[${order.join(', ')}]` },
    visualState: { kind: 'tree', nodes, traversalOrder: [...order], resultSummary: `[${order.join(', ')}]` },
    highlights: { solutionPath: doneIds },
  });

  return { algorithmId: 'bt-inorder-traversal', approachId: 'dfs-inorder', frames, finalResult: `[${order.join(', ')}]` };
}

export const inorderTraversalAlgorithm: AlgorithmDefinition<TreeInput> = {
  id: 'bt-inorder-traversal',
  slug: 'binary-tree-inorder-traversal',
  title: 'Binary Tree Inorder Traversal',
  topic: 'trees-bst',
  topicLabel: 'Binary Trees & BST',
  subtopic: 'DFS Traversals',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'tree',
  prerequisites: ['Recursion', 'Binary Trees'],
  shortDescription: 'Traverse a binary tree in Left → Root → Right order.',
  problemStatement: 'Given a binary tree (level-order array representation), return the inorder traversal of its node values.',
  inputFormat: '1–7 integers in level-order.',
  outputFormat: 'Inorder sequence.',
  visualExplanation: 'Recursively explores left subtree, records root, then explores right subtree. On a BST, inorder produces sorted order.',
  examples: [
    { input: 'tree = [4, 2, 6, 1, 3, 5, 7]', output: '[1, 2, 3, 4, 5, 6, 7]', explanation: 'Left-Root-Right yields sorted order on a BST.' },
    { input: 'tree = [10]', output: '[10]', explanation: 'Single-node tree returns [10].' },
  ],
  constraints: ['1 <= nodes <= 7 (visualization limit)'],
  intuition: ['Left subtree finishes completely before root is emitted.'],
  keyTakeaways: ['O(n) time and O(h) recursion stack space.'],
  edgeCases: [{ label: 'Single node', input: '[10]', expected: '[10]' }],
  commonMistakes: ['Recording node before visiting left child (produces preorder instead of inorder).'],
  interviewFollowUps: ['How do you implement Morris Inorder Traversal in O(1) space?'],
  defaultInput: { values: [4, 2, 6, 1, 3, 5, 7] },
  rawDefaultInputs: { values: '4, 2, 6, 1, 3, 5, 7' },
  inputFields: [{ key: 'values', label: 'Level-Order Nodes (1–7)', placeholder: '4, 2, 6, 1, 3, 5, 7', type: 'number-array' }],
  inputSchema: treeSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 1, 7);
    if (!values) return { success: false, error: 'Provide 1–7 integers.' };
    return { success: true, data: { values } };
  },
  approaches: [
    {
      id: 'dfs-inorder',
      name: 'Recursive DFS (Optimal)',
      tier: 'optimal',
      description: 'Visits left, records root, visits right.',
      intuition: 'Left → Root → Right.',
      pseudocode: `inorder(node):\n  if not node: return\n  inorder(node.left)\n  visit(node.val)\n  inorder(node.right)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      complexityExplanation: 'h is tree height.',
      codeLanguage: 'typescript',
      displayCode: INORDER_CODE,
      generateTrace: generateInorderTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `void inorderHelper(const vector<int>& tree, size_t i, vector<int>& out) {
    if (i >= tree.size()) return;
    inorderHelper(tree, 2 * i + 1, out);
    out.push_back(tree[i]);
    inorderHelper(tree, 2 * i + 2, out);
}
vector<int> inorderArrayTree(const vector<int>& tree) {
    vector<int> out;
    inorderHelper(tree, 0, out);
    return out;
}`,
    python: `def inorder_array_tree(tree: list[int]) -> list[int]:
    out: list[int] = []
    def dfs(i: int) -> None:
        if i >= len(tree):
            return
        dfs(2 * i + 1)
        out.append(tree[i])
        dfs(2 * i + 2)
    dfs(0)
    return out`,
  },
  starterCode: {
    cpp: `vector<int> inorderTraversal(TreeNode* root) {\n    return {};\n}`,
    python: `def inorder_traversal(root) -> list[int]:\n    return []`,
    typescript: `function inorder(root: TreeNode | null): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'BST', inputSummary: '[4,2,6,1,3,5,7]', expectedOutput: '[1, 2, 3, 4, 5, 6, 7]' },
    { id: 'tc-2', label: 'Single Node', inputSummary: '[10]', expectedOutput: '[10]' },
  ],
};
