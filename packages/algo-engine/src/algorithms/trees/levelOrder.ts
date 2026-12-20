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

const LEVEL_CODE = `function levelOrder(root: TreeNode | null): number[][] {
  if (!root) return [];
  const queue = [root], res: number[][] = [];
  while (queue.length) {
    const size = queue.length, level: number[] = [];
    for (let i = 0; i < size; i++) {
      const node = queue.shift()!;
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    res.push(level);
  }
  return res;
}`;

function generateLevelTrace({ values }: TreeInput): VisualizationTrace {
  const nodes: TreeNodeState[] = values.map((v, i) => ({
    id: `t-${i}`,
    label: String(v),
    x: COORDS[i]!.x,
    y: COORDS[i]!.y,
    parentId: COORDS[i]!.parent !== null ? `t-${COORDS[i]!.parent}` : null,
  }));
  const queue: number[] = [0];
  const order: string[] = [];
  const doneIds: string[] = [];
  const levels: number[][] = [];
  const frames: StepFrame[] = [];

  while (queue.length > 0) {
    const size = queue.length;
    const lvl: number[] = [];
    for (let i = 0; i < size; i++) {
      const idx = queue.shift()!;
      lvl.push(values[idx]!);
      order.push(String(values[idx]));
      doneIds.push(`t-${idx}`);
      if (2 * idx + 1 < values.length) queue.push(2 * idx + 1);
      if (2 * idx + 2 < values.length) queue.push(2 * idx + 2);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 8,
      lineNumbers: { cpp: 10, python: 11, typescript: 8 },
        explanation: `Dequeued ${values[idx]} at level ${levels.length}. Queue: [${queue.map((q) => values[q]).join(', ')}].`,
        variables: { level: levels.length, dequeued: values[idx]!, queueSize: queue.length },
        visualState: { kind: 'tree', nodes, traversalOrder: [...order] },
        highlights: { active: [`t-${idx}`], done: [...doneIds] },
      });
    }
    levels.push(lvl);
  }

  const summary = levels.map((l) => `[${l.join(',')}]`).join(' ');
  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
      lineNumbers: { cpp: 16, python: 15, typescript: 14 },
    explanation: `Level-order levels: ${summary}.`,
    variables: { levels: summary },
    visualState: { kind: 'tree', nodes, traversalOrder: [...order], resultSummary: summary },
    highlights: { solutionPath: doneIds },
  });

  return { algorithmId: 'bt-level-order', approachId: 'bfs-queue', frames, finalResult: summary };
}

export const levelOrderAlgorithm: AlgorithmDefinition<TreeInput> = {
  id: 'bt-level-order',
  slug: 'binary-tree-level-order-traversal',
  title: 'Binary Tree Level-Order (BFS)',
  topic: 'trees-bst',
  topicLabel: 'Binary Trees & BST',
  subtopic: 'BFS Traversal',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'tree',
  prerequisites: ['Queues', 'Binary Trees'],
  shortDescription: 'Traverse a binary tree level by level from top to bottom using a FIFO queue.',
  problemStatement: 'Given a binary tree, return the level-order traversal of its nodes grouped by depth.',
  inputFormat: '1–7 integers in level-order.',
  outputFormat: 'Nodes grouped by level.',
  visualExplanation: 'Capturing `size = queue.length` at the start of each iteration processes one full depth level at a time.',
  examples: [
    { input: 'tree = [3, 9, 20, 15, 7]', output: '[3] [9,20] [15,7]', explanation: 'Depth 0, Depth 1, Depth 2.' },
    { input: 'tree = [1]', output: '[1]', explanation: 'Single root forms one level.' },
  ],
  constraints: ['1 <= nodes <= 7'],
  intuition: ['FIFO queue naturally orders nodes by increasing depth.'],
  keyTakeaways: ['O(n) time and O(w) space where w is max tree width.'],
  edgeCases: [{ label: 'Single node', input: '[1]', expected: '[1]' }],
  commonMistakes: ['Not freezing `size = queue.length` before pushing children, mixing levels together.'],
  interviewFollowUps: ['How do you modify this for Zigzag Level Order Traversal?'],
  defaultInput: { values: [3, 9, 20, 15, 7] },
  rawDefaultInputs: { values: '3, 9, 20, 15, 7' },
  inputFields: [{ key: 'values', label: 'Level-Order Nodes (1–7)', placeholder: '3, 9, 20, 15, 7', type: 'number-array' }],
  inputSchema: treeSchema,
  parseRawInputs: (raw) => {
    const values = parseNumberArray(raw.values ?? '', 1, 7);
    if (!values) return { success: false, error: 'Provide 1–7 integers.' };
    return { success: true, data: { values } };
  },
  approaches: [
    {
      id: 'bfs-queue',
      name: 'FIFO Queue Level-Order (Optimal)',
      tier: 'optimal',
      description: 'Processes one depth level per outer loop iteration.',
      intuition: 'Freeze queue size per level.',
      pseudocode: `q = [root]\nwhile q:\n  sz = len(q); lvl = []\n  repeat sz times: pop u, push children\n  res.push(lvl)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Each node enqueued/dequeued once.',
      codeLanguage: 'typescript',
      displayCode: LEVEL_CODE,
      generateTrace: generateLevelTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<vector<int>> levelOrderArrayTree(const vector<int>& tree) {
    if (tree.empty()) return {};
    vector<vector<int>> res;
    deque<size_t> q = {0};
    while (!q.empty()) {
        size_t sz = q.size();
        vector<int> lvl;
        for (size_t i = 0; i < sz; ++i) {
            size_t idx = q.front(); q.pop_front();
            lvl.push_back(tree[idx]);
            if (2 * idx + 1 < tree.size()) q.push_back(2 * idx + 1);
            if (2 * idx + 2 < tree.size()) q.push_back(2 * idx + 2);
        }
        res.push_back(lvl);
    }
    return res;
}`,
    python: `from collections import deque
def level_order_array_tree(tree: list[int]) -> list[list[int]]:
    if not tree:
        return []
    res: list[list[int]] = []
    q: deque[int] = deque([0])
    while q:
        lvl: list[int] = []
        for _ in range(len(q)):
            idx = q.popleft()
            lvl.append(tree[idx])
            if 2 * idx + 1 < len(tree): q.append(2 * idx + 1)
            if 2 * idx + 2 < len(tree): q.append(2 * idx + 2)
        res.append(lvl)
    return res`,
  },
  starterCode: {
    cpp: `vector<vector<int>> levelOrder(TreeNode* root) {\n    return {};\n}`,
    python: `def level_order(root) -> list[list[int]]:\n    return []`,
    typescript: `function levelOrder(root: TreeNode | null): number[][] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[3,9,20,15,7]', expectedOutput: '[3] [9,20] [15,7]' },
    { id: 'tc-2', label: 'Single', inputSummary: '[1]', expectedOutput: '[1]' },
  ],
};
