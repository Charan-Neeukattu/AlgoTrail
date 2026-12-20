import { z } from 'zod';
import type { AlgorithmDefinition, GraphEdgeState, GraphNodeState, StepFrame, VisualizationTrace } from '../../types';

const topoSchema = z.object({ preset: z.enum(['dag-courses']) });
type TopoInput = z.infer<typeof topoSchema>;

const NODES: GraphNodeState[] = [
  { id: '0', label: '0', x: 60, y: 65 },
  { id: '1', label: '1', x: 60, y: 185 },
  { id: '2', label: '2', x: 180, y: 65 },
  { id: '3', label: '3', x: 180, y: 185 },
  { id: '4', label: '4', x: 300, y: 65 },
  { id: '5', label: '5', x: 300, y: 185 },
];

const EDGES: GraphEdgeState[] = [
  { id: '0-2', from: '0', to: '2', directed: true },
  { id: '1-2', from: '1', to: '2', directed: true },
  { id: '1-3', from: '1', to: '3', directed: true },
  { id: '2-4', from: '2', to: '4', directed: true },
  { id: '3-5', from: '3', to: '5', directed: true },
  { id: '4-5', from: '4', to: '5', directed: true },
];

const TOPO_CODE = `function topoSort(n: number, edges: [number, number][]): number[] {
  const adj: number[][] = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [u, v] of edges) { adj[u].push(v); indeg[v]++; }
  const q = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
  const order: number[] = [];
  while (q.length) {
    const u = q.shift()!;
    order.push(u);
    for (const v of adj[u]) if (--indeg[v] === 0) q.push(v);
  }
  return order;
}`;

function generateTopoTrace(): VisualizationTrace {
  const adj: number[][] = [[2], [2, 3], [4], [5], [5], []];
  const indeg = [0, 0, 2, 1, 1, 2];
  const q: number[] = [0, 1];
  const order: string[] = [];
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 6,
      lineNumbers: { cpp: 6, python: 8, typescript: 6 },
      explanation: `Initial zero in-degree vertices in queue: [0, 1].`,
      variables: { queue: '0, 1', indeg: indeg.join(',') },
      visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: ['0', '1'] },
      highlights: { updated: ['0', '1'] },
    },
  ];

  while (q.length > 0) {
    const u = q.shift()!;
    order.push(String(u));
    for (const v of adj[u]!) {
      indeg[v]!--;
      if (indeg[v] === 0) q.push(v);
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 11,
      lineNumbers: { cpp: 11, python: 13, typescript: 11 },
      explanation: `Popped ${u} → order: [${order.join(' → ')}]. Queue: [${q.join(', ')}].`,
      variables: { popped: u, order: order.join(' → '), queue: q.join(', ') || 'empty' },
      visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: q.map(String) },
      highlights: { active: [String(u)], done: [...order] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 13, python: 17, typescript: 13 },
    explanation: `Topological order: ${order.join(' → ')}.`,
    variables: { order: order.join(' → ') },
    visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [], resultSummary: order.join(' → ') },
    highlights: { solutionPath: order },
  });

  return { algorithmId: 'topological-sort', approachId: 'kahn-bfs', frames, finalResult: order.join(' -> ') };
}

export const topologicalSortAlgorithm: AlgorithmDefinition<TopoInput> = {
  id: 'topological-sort',
  slug: 'topological-sort-kahn',
  title: "Topological Sort (Kahn's BFS)",
  topic: 'graphs',
  topicLabel: 'Graphs',
  subtopic: 'DAG Ordering',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'graph',
  prerequisites: ['Breadth-First Search (BFS)'],
  shortDescription: 'Order vertices of a Directed Acyclic Graph (DAG) so every edge u → v has u before v.',
  problemStatement: "Given a DAG with n vertices and directed dependency edges [u, v], return a valid topological ordering using Kahn's in-degree BFS algorithm.",
  inputFormat: 'Built-in 6-node prerequisite DAG.',
  outputFormat: 'Topological vertex ordering.',
  visualExplanation: 'Vertices with in-degree 0 have no remaining prerequisites and enter the queue; processing a vertex decrements its neighbors’ in-degrees.',
  examples: [
    { input: '6 vertices, 0→2, 1→2, 1→3, 2→4, 3→5, 4→5', output: '0 → 1 → 2 → 3 → 4 → 5', explanation: 'Every prerequisite appears before its dependent.' },
    { input: '2 vertices, 0→1, 1→0', output: '[] (cycle)', explanation: 'Neither vertex reaches in-degree 0, detecting the cycle.' },
  ],
  constraints: ['Graph must be a DAG (if output length < n, a cycle exists)'],
  intuition: ['Repeatedly peel off nodes with zero unresolved dependencies.'],
  keyTakeaways: ['O(V + E) time; also serves as a directed cycle detector (`order.size() < n`).'],
  edgeCases: [{ label: 'Cycle present', input: '0→1, 1→0', expected: 'Partial order (len < n)' }],
  commonMistakes: ['Forgetting to check `order.size() == n` when detecting cycles in Course Schedule.'],
  interviewFollowUps: ['How do you find the lexicographically smallest topological ordering? (Min-heap instead of queue).'],
  defaultInput: { preset: 'dag-courses' },
  rawDefaultInputs: { preset: 'dag-courses' },
  inputFields: [],
  inputSchema: topoSchema,
  parseRawInputs: () => ({ success: true, data: { preset: 'dag-courses' } }),
  approaches: [
    {
      id: 'kahn-bfs',
      name: "Kahn's In-Degree BFS (Optimal)",
      tier: 'optimal',
      description: 'Processes 0 in-degree vertices level by level.',
      intuition: 'Zero in-degree means all prerequisites are satisfied.',
      pseudocode: `compute indeg[0..n-1]\nq = all i with indeg[i] == 0\nwhile q:\n  u = q.pop(); order.push(u)\n  for v in adj[u]: if --indeg[v] == 0: q.push(v)`,
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      complexityExplanation: 'Processes every vertex and directed edge once.',
      codeLanguage: 'typescript',
      displayCode: TOPO_CODE,
      generateTrace: generateTopoTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> topoSort(int n, const vector<pair<int, int>>& edges) {
    vector<vector<int>> adj(n);
    vector<int> indeg(n, 0);
    for (auto [u, v] : edges) { adj[u].push_back(v); ++indeg[v]; }
    deque<int> q;
    for (int i = 0; i < n; ++i) if (indeg[i] == 0) q.push_back(i);
    vector<int> order;
    while (!q.empty()) {
        int u = q.front(); q.pop_front();
        order.push_back(u);
        for (int v : adj[u]) if (--indeg[v] == 0) q.push_back(v);
    }
    return order;
}`,
    python: `from collections import deque
def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:
    adj: list[list[int]] = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:
        adj[u].append(v)
        indeg[v] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order: list[int] = []
    while q:
        u = q.popleft()
        order.append(u)
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                q.append(v)
    return order`,
  },
  starterCode: {
    cpp: `vector<int> topoSort(int n, vector<pair<int, int>>& edges) {\n    return {};\n}`,
    python: `def topo_sort(n: int, edges: list[tuple[int, int]]) -> list[int]:\n    return []`,
    typescript: `function topoSort(n: number, edges: [number, number][]): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '6-Node DAG', inputSummary: 'n=6, 6 edges', expectedOutput: '0 -> 1 -> 2 -> 3 -> 4 -> 5' },
    { id: 'tc-2', label: 'Cycle Check', inputSummary: 'n=2, edges [(0,1),(1,0)]', expectedOutput: '[]' },
  ],
};
