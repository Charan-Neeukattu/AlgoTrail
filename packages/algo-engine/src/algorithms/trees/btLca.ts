import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, TreeNodeState, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const lcaSchema = z.object({
  values: z.array(z.number().int().min(1).max(99)).min(1).max(15),
  p: z.number().int().min(1).max(99),
  q: z.number().int().min(1).max(99),
});

type LcaInput = z.infer<typeof lcaSchema>;

const LCA_CODE = `function lowestCommonAncestor(nodes: number[], p: number, q: number): number {
  function dfs(idx: number): number | null {
    if (idx >= nodes.length) return null;
    if (nodes[idx] === p || nodes[idx] === q) return nodes[idx];
    const left = dfs(2 * idx + 1);
    const right = dfs(2 * idx + 2);
    if (left !== null && right !== null) return nodes[idx];
    return left ?? right;
  }
  return dfs(0) ?? -1;
}`;

function layoutTree(values: number[]): TreeNodeState[] {
  const res: TreeNodeState[] = [];
  const maxD = Math.floor(Math.log2(values.length));
  values.forEach((v, i) => {
    const d = Math.floor(Math.log2(i + 1));
    const posInLevel = i - (2 ** d - 1);
    const span = 340 / (2 ** d);
    res.push({
      id: `t-${i}`,
      label: String(v),
      x: 30 + posInLevel * span + span / 2,
      y: 35 + d * (maxD > 2 ? 55 : 70),
      parentId: i === 0 ? null : `t-${Math.floor((i - 1) / 2)}`,
    });
  });
  return res;
}

function generateLcaTrace({ values, p, q }: LcaInput): VisualizationTrace {
  const nodes = layoutTree(values);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 12, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Find Lowest Common Ancestor of p=${p} and q=${q}.`,
      variables: { p, q },
      visualState: { kind: 'tree', nodes },
      highlights: {},
    },
  ];

  function dfs(idx: number): number | null {
    if (idx >= values.length) return null;
    const val = values[idx]!;
    if (val === p || val === q) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 6, python: 6, typescript: 4 },
        eventType: 'compare',
        explanation: `Matched target ${val} at node index ${idx}; bubble ${val} upward.`,
        variables: { node: val, returned: val },
        visualState: { kind: 'tree', nodes },
        highlights: { active: [`t-${idx}`] },
      });
      return val;
    }
    const left = dfs(2 * idx + 1);
    const right = dfs(2 * idx + 2);
    const res = left !== null && right !== null ? val : left ?? right;
    if (left !== null || right !== null) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: left !== null && right !== null ? 7 : 8,
        lineNumbers: left !== null && right !== null ? { cpp: 8, python: 8, typescript: 7 } : { cpp: 9, python: 9, typescript: 8 },
        eventType: 'update',
        explanation:
          left !== null && right !== null
            ? `At node ${val}: left=${left}, right=${right} -> ${val} is the LCA!`
            : `At node ${val}: propagate ${res} upward.`,
        variables: { node: val, left: left ?? 'null', right: right ?? 'null', returned: res ?? 'null' },
        visualState: { kind: 'tree', nodes },
        highlights: left !== null && right !== null ? { solutionPath: [`t-${idx}`] } : { updated: [`t-${idx}`] },
      });
    }
    return res;
  }

  const lca = dfs(0) ?? -1;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 13, python: 10, typescript: 10 },
    eventType: 'complete',
    explanation: `LCA(${p}, ${q}) = ${lca}.`,
    variables: { lca },
    visualState: { kind: 'tree', nodes, resultSummary: `LCA = ${lca}` },
    highlights: { solutionPath: nodes.filter((n) => n.label === String(lca)).map((n) => n.id) },
  });

  return { algorithmId: 'bt-lca', approachId: 'recursive-dfs', frames, finalResult: String(lca) };
}

export const btLcaAlgorithm: AlgorithmDefinition<LcaInput> = {
  id: 'bt-lca',
  slug: 'bt-lca',
  title: 'Lowest Common Ancestor (LCA)',
  topic: 'trees-bst',
  topicLabel: 'Binary Trees',
  subtopic: 'Paths, Views & Diameter',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'tree',
  prerequisites: ['Binary Tree Inorder Traversal'],
  shortDescription: 'Find the lowest common ancestor of two nodes p and q in a binary tree in O(n) time.',
  problemStatement: 'Given a binary tree and two distinct node values p and q present in the tree, find their lowest common ancestor (the deepest node that has both p and q as descendants).',
  inputFormat: 'Level-order node values, followed by p and q.',
  outputFormat: 'Value of the LCA node.',
  visualExplanation: 'If a subtree root matches p or q, return it. Otherwise recurse left and right; the first node receiving non-null results from both sides is the LCA.',
  examples: [
    { input: 'values=[3,5,1,6,2,0,8], p=5, q=1', output: '3', explanation: '5 is in left subtree, 1 is in right subtree; LCA is 3.' },
    { input: 'values=[3,5,1,6,2], p=5, q=2', output: '5', explanation: 'Node 5 is an ancestor of 2, so LCA is 5.' },
  ],
  constraints: ['2 <= n <= 10^5'],
  intuition: ['Single postorder DFS avoids storing root-to-node path arrays.'],
  keyTakeaways: ['O(n) time, O(h) recursion stack space.'],
  edgeCases: [{ label: 'One node is ancestor of the other', input: 'values=[3,5,1,6,2], p=5, q=2', expected: '5' }],
  commonMistakes: ['Assuming values are ordered like a BST.'],
  interviewFollowUps: ['What if p or q might not exist in the tree?'],
  defaultInput: { values: [3, 5, 1, 6, 2, 7, 8], p: 5, q: 1 },
  rawDefaultInputs: { values: '3, 5, 1, 6, 2, 7, 8', p: '5', q: '1' },
  inputFields: [
    { key: 'values', label: 'Level-Order Nodes', placeholder: '3, 5, 1, 6, 2, 7, 8', type: 'number-array' },
    { key: 'p', label: 'Node p', placeholder: '5', type: 'number' },
    { key: 'q', label: 'Node q', placeholder: '1', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.values ?? '', 1, 15);
    if (!arr) return { success: false, error: 'Provide 1–15 node values.' };
    const parsed = lcaSchema.safeParse({ values: arr, p: Number(raw.p), q: Number(raw.q) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid tree or target values.' };
  },
  inputSchema: lcaSchema,
  approaches: [
    {
      id: 'recursive-dfs',
      name: 'Single-Pass Recursive DFS',
      tier: 'optimal',
      description: 'Return node when both subtrees return non-null.',
      intuition: 'Splits p and q across left/right subtrees at the LCA.',
      pseudocode: 'if root==p||root==q return root; L=lca(left), R=lca(right); return (L&&R)?root:(L??R)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      complexityExplanation: 'Single DFS traversal.',
      codeLanguage: 'typescript',
      displayCode: LCA_CODE,
      generateTrace: generateLcaTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\nint dfs(const vector<int>& a, int i, int p, int q) {\n  if (i >= (int)a.size()) return -1;\n  if (a[i] == p || a[i] == q) return a[i];\n  int l = dfs(a, 2*i+1, p, q), r = dfs(a, 2*i+2, p, q);\n  if (l != -1 && r != -1) return a[i];\n  return l != -1 ? l : r;\n}\nint main() {\n  int n, p, q; if (!(cin >> n >> p >> q)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  cout << dfs(a, 0, p, q);\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, p, q = data[0], data[1], data[2]; a = data[3:3+n]\ndef dfs(i):\n    if i >= n: return None\n    if a[i] == p or a[i] == q: return a[i]\n    l, r = dfs(2*i+1), dfs(2*i+2)\n    if l is not None and r is not None: return a[i]\n    return l if l is not None else r\nprint(dfs(0))`,
  },
  starterCode: {
    cpp: `struct TreeNode { int val; TreeNode *left, *right; };\nTreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) { return nullptr; }`,
    python: `def lowest_common_ancestor(values: list[int], p: int, q: int) -> int:\n    return -1`,
    typescript: LCA_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Split at Root', inputSummary: '7 5 1\n3 5 1 6 2 7 8', expectedOutput: '3' },
    { id: 'tc-2', label: 'Ancestor Target', inputSummary: '5 5 2\n3 5 1 6 2', expectedOutput: '5' },
  ],
};
