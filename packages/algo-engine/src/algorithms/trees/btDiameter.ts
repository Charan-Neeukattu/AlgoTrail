import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, TreeNodeState, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const diamSchema = z.object({
  values: z.array(z.number().int().min(1).max(99)).min(1).max(15),
});

type DiamInput = z.infer<typeof diamSchema>;

const DIAM_CODE = `function diameterOfBinaryTree(nodes: number[]): number {
  let diameter = 0;
  function height(idx: number): number {
    if (idx >= nodes.length) return 0;
    const lh = height(2 * idx + 1);
    const rh = height(2 * idx + 2);
    diameter = Math.max(diameter, lh + rh);
    return 1 + Math.max(lh, rh);
  }
  height(0);
  return diameter;
}`;

function layoutTree(values: number[]): TreeNodeState[] {
  const res: TreeNodeState[] = [];
  const depthOf = (i: number) => Math.floor(Math.log2(i + 1));
  const maxD = depthOf(values.length - 1);
  values.forEach((v, i) => {
    const d = depthOf(i);
    const posInLevel = i - (2 ** d - 1);
    const span = 340 / (2 ** d);
    const x = 30 + posInLevel * span + span / 2;
    const y = 35 + d * (maxD > 2 ? 55 : 70);
    res.push({
      id: `t-${i}`,
      label: String(v),
      x,
      y,
      parentId: i === 0 ? null : `t-${Math.floor((i - 1) / 2)}`,
    });
  });
  return res;
}

function generateDiamTrace({ values }: DiamInput): VisualizationTrace {
  const nodes = layoutTree(values);
  let diameter = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 5, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Compute longest path (edge count) between any two nodes in ${values.length}-node tree.`,
      variables: { diameter: 0 },
      visualState: { kind: 'tree', nodes },
      highlights: {},
    },
  ];

  function height(idx: number): number {
    if (idx >= values.length) return 0;
    const lh = height(2 * idx + 1);
    const rh = height(2 * idx + 2);
    diameter = Math.max(diameter, lh + rh);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 7,
      lineNumbers: { cpp: 6, python: 8, typescript: 7 },
      eventType: 'update',
      explanation: `Node ${values[idx]}: leftH=${lh}, rightH=${rh} → path=${lh + rh}, best diameter=${diameter}.`,
      variables: { node: values[idx]!, leftH: lh, rightH: rh, diameter },
      visualState: { kind: 'tree', nodes },
      highlights: { updated: [`t-${idx}`] },
    });
    return 1 + Math.max(lh, rh);
  }

  height(0);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 10, python: 10, typescript: 11 },
    eventType: 'complete',
    explanation: `Diameter of binary tree = ${diameter} edges.`,
    variables: { diameter },
    visualState: { kind: 'tree', nodes, resultSummary: `Diameter = ${diameter}` },
    highlights: { solutionPath: nodes.map((n) => n.id) },
  });

  return { algorithmId: 'bt-diameter', approachId: 'bottom-up-dfs', frames, finalResult: String(diameter) };
}

export const btDiameterAlgorithm: AlgorithmDefinition<DiamInput> = {
  id: 'bt-diameter',
  slug: 'bt-diameter',
  title: 'Diameter of Binary Tree',
  topic: 'trees-bst',
  topicLabel: 'Binary Trees',
  subtopic: 'Paths, Views & Diameter',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'tree',
  prerequisites: ['Binary Tree Inorder Traversal'],
  shortDescription: 'Compute the longest path (number of edges) between any two nodes in O(n) time.',
  problemStatement: 'Given the root of a binary tree, return the length of the diameter of the tree — the longest path between any two nodes (measured in edges).',
  inputFormat: 'Level-order node values.',
  outputFormat: 'Maximum edge count diameter.',
  visualExplanation: 'At every node u, the longest path passing through u has length leftHeight + rightHeight. Compute heights bottom-up in O(n) while updating global max.',
  examples: [
    { input: 'values=[1, 2, 3, 4, 5]', output: '3', explanation: 'Path 4 -> 2 -> 1 -> 3 (or 5 -> 2 -> 1 -> 3) has 3 edges.' },
    { input: 'values=[10]', output: '0', explanation: 'Single node tree has 0 edges, so diameter is 0.' },
  ],
  constraints: ['1 <= n <= 10^4'],
  intuition: ['Single postorder DFS computes both height and diameter simultaneously.'],
  keyTakeaways: ['Avoids O(n^2) recomputation of subtree heights at every node.'],
  edgeCases: [{ label: 'Single node', input: 'values=[1]', expected: '0' }],
  commonMistakes: ['Returning node count instead of edge count (off by 1).'],
  interviewFollowUps: ['Does the diameter always pass through the root? (No!).'],
  defaultInput: { values: [1, 2, 3, 4, 5] },
  rawDefaultInputs: { values: '1, 2, 3, 4, 5' },
  inputFields: [{ key: 'values', label: 'Level-Order Nodes', placeholder: '1, 2, 3, 4, 5', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.values ?? '', 1, 15);
    if (!arr) return { success: false, error: 'Provide 1–15 node values.' };
    const parsed = diamSchema.safeParse({ values: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be 1..99.' };
  },
  inputSchema: diamSchema,
  approaches: [
    {
      id: 'bottom-up-dfs',
      name: 'Bottom-Up Postorder DFS',
      tier: 'optimal',
      description: 'Update diameter = max(diameter, lh + rh) inside height DFS.',
      intuition: 'Combine height calculation and diameter tracking in one O(n) pass.',
      pseudocode: 'dfs(u): lh=dfs(left), rh=dfs(right); diam=max(diam, lh+rh); return 1+max(lh,rh)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      complexityExplanation: 'Visits each node once with recursion stack height h.',
      codeLanguage: 'typescript',
      displayCode: DIAM_CODE,
      generateTrace: generateDiamTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint diam = 0;\nint h(const vector<int>& a, int i) { if (i >= (int)a.size()) return 0; int l = h(a, 2*i+1), r = h(a, 2*i+2); diam = max(diam, l + r); return 1 + max(l, r); }\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> a(n); for (int i = 0; i < n; i++) cin >> a[i];\n  h(a, 0); cout << diam;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; a = data[1:1+n]\ndiam = 0\ndef h(i):\n    global diam\n    if i >= n: return 0\n    l, r = h(2*i+1), h(2*i+2)\n    diam = max(diam, l + r)\n    return 1 + max(l, r)\nh(0); print(diam)`,
  },
  starterCode: {
    cpp: `struct TreeNode { int val; TreeNode *left, *right; };\nint diameterOfBinaryTree(TreeNode* root) { return 0; }`,
    python: `def diameter_of_binary_tree(values: list[int]) -> int:\n    return 0`,
    typescript: DIAM_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '5 Nodes', inputSummary: '5\n1 2 3 4 5', expectedOutput: '3' },
    { id: 'tc-2', label: 'Single Node', inputSummary: '1\n10', expectedOutput: '0' },
  ],
};
