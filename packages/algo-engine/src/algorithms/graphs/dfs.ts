import { z } from 'zod';
import type { AlgorithmDefinition, GraphEdgeState, GraphNodeState, StepFrame, VisualizationTrace } from '../../types';

const dfsSchema = z.object({
  startNode: z.enum(['A', 'B', 'C', 'D', 'E', 'F']),
});

type DfsInput = z.infer<typeof dfsSchema>;

const NODES: GraphNodeState[] = [
  { id: 'A', label: 'A', x: 180, y: 45 },
  { id: 'B', label: 'B', x: 85, y: 125 },
  { id: 'C', label: 'C', x: 275, y: 125 },
  { id: 'D', label: 'D', x: 45, y: 215 },
  { id: 'E', label: 'E', x: 175, y: 215 },
  { id: 'F', label: 'F', x: 315, y: 215 },
];

const EDGES: GraphEdgeState[] = [
  { id: 'A-B', from: 'A', to: 'B' },
  { id: 'A-C', from: 'A', to: 'C' },
  { id: 'B-D', from: 'B', to: 'D' },
  { id: 'B-E', from: 'B', to: 'E' },
  { id: 'C-E', from: 'C', to: 'E' },
  { id: 'C-F', from: 'C', to: 'F' },
];

const ADJ: Record<string, string[]> = {
  A: ['B', 'C'],
  B: ['A', 'D', 'E'],
  C: ['A', 'E', 'F'],
  D: ['B'],
  E: ['B', 'C'],
  F: ['C'],
};

const DFS_CODE = `function dfs(adj: Record<string, string[]>, u: string, visited = new Set<string>(), order: string[] = []) {
  visited.add(u);
  order.push(u);
  for (const v of adj[u]) {
    if (!visited.has(v)) dfs(adj, v, visited, order);
  }
  return order;
}`;

function generateDfsTrace({ startNode }: DfsInput): VisualizationTrace {
  const visited = new Set<string>();
  const order: string[] = [];
  const frames: StepFrame[] = [];

  function visit(u: string) {
    visited.add(u);
    order.push(u);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 6, typescript: 3 },
      explanation: `Visit ${u} (DFS order: ${order.join(' → ')}).`,
      variables: { current: u, order: order.join(' → ') },
      visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [...order] },
      highlights: { active: [u], done: [...order] },
    });
    for (const v of ADJ[u] ?? []) {
      if (!visited.has(v)) {
        visit(v);
      }
    }
  }

  visit(startNode);
  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
      lineNumbers: { cpp: 10, python: 11, typescript: 7 },
    explanation: `DFS complete: ${order.join(' → ')}.`,
    variables: { order: order.join(' → ') },
    visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [], resultSummary: order.join(' → ') },
    highlights: { done: order, solutionPath: order },
  });

  return { algorithmId: 'graph-dfs', approachId: 'recursive-dfs', frames, finalResult: order.join(' -> ') };
}

export const graphDfsAlgorithm: AlgorithmDefinition<DfsInput> = {
  id: 'graph-dfs',
  slug: 'graph-depth-first-search',
  title: 'Depth-First Search (DFS)',
  topic: 'graphs',
  topicLabel: 'Graphs',
  subtopic: 'Graph Traversal',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'graph',
  prerequisites: ['Recursion', 'Breadth-First Search (BFS)'],
  shortDescription: 'Explore as deep as possible along each branch before backtracking.',
  problemStatement: 'Given an undirected graph and a starting vertex, traverse all reachable vertices in Depth-First order.',
  inputFormat: 'Start vertex A–F.',
  outputFormat: 'DFS traversal order.',
  visualExplanation: 'DFS plunges down the first unvisited neighbor recursively until hitting a dead end, then backtracks.',
  examples: [
    { input: 'startNode = "A"', output: 'A → B → D → E → C → F', explanation: 'Follows A→B→D, backtracks to E→C→F.' },
    { input: 'startNode = "D"', output: 'D → B → A → C → E → F', explanation: 'Starting from D traverses up to A then across to C, E, F.' },
  ],
  constraints: ['Start node in {A, B, C, D, E, F}'],
  intuition: ['Recursion stack tracks the active path and backtracks automatically.'],
  keyTakeaways: ['O(V + E) time, O(V) space; basis for cycle detection, topological sort, and SCCs.'],
  edgeCases: [{ label: 'Leaf start', input: 'startNode="D"', expected: 'D -> B -> A -> C -> E -> F' }],
  commonMistakes: ['Forgetting `visited` check on undirected graphs (causes infinite recursion).'],
  interviewFollowUps: ['How do you detect a cycle in a directed graph using 3-color DFS?'],
  defaultInput: { startNode: 'A' },
  rawDefaultInputs: { startNode: 'A' },
  inputFields: [{ key: 'startNode', label: 'Start Vertex (A–F)', placeholder: 'A', type: 'text' }],
  inputSchema: dfsSchema,
  parseRawInputs: (raw) => {
    const parsed = dfsSchema.safeParse({ startNode: (raw.startNode ?? '').trim().toUpperCase() });
    if (!parsed.success) return { success: false, error: 'Start node must be A–F.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'recursive-dfs',
      name: 'Recursive DFS (Optimal)',
      tier: 'optimal',
      description: 'Traverses depth-first using the call stack.',
      intuition: 'Explore unvisited neighbors deeply before backtracking.',
      pseudocode: `dfs(u):\n  visited.add(u)\n  for v in adj[u]:\n    if v not in visited: dfs(v)`,
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      complexityExplanation: 'Visits every vertex and edge once.',
      codeLanguage: 'typescript',
      displayCode: DFS_CODE,
      generateTrace: generateDfsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `void dfsHelper(int u, const vector<vector<int>>& adj, vector<bool>& vis, vector<int>& order) {
    vis[u] = true;
    order.push_back(u);
    for (int v : adj[u]) if (!vis[v]) dfsHelper(v, adj, vis, order);
}
vector<int> dfsGraph(int n, const vector<vector<int>>& adj, int start) {
    vector<bool> vis(n, false);
    vector<int> order;
    dfsHelper(start, adj, vis, order);
    return order;
}`,
    python: `def dfs_graph(adj: dict[str, list[str]], start: str) -> list[str]:
    vis: set[str] = set()
    order: list[str] = []
    def dfs(u: str) -> None:
        vis.add(u)
        order.append(u)
        for v in adj[u]:
            if v not in vis:
                dfs(v)
    dfs(start)
    return order`,
  },
  starterCode: {
    cpp: `vector<int> dfsGraph(int n, vector<vector<int>>& adj, int start) {\n    return {};\n}`,
    python: `def dfs_graph(adj, start: str) -> list[str]:\n    return []`,
    typescript: `function dfs(adj: Record<string, string[]>, start: string): string[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'From A', inputSummary: 'startNode="A"', expectedOutput: 'A -> B -> D -> E -> C -> F' },
    { id: 'tc-2', label: 'From D', inputSummary: 'startNode="D"', expectedOutput: 'D -> B -> A -> C -> E -> F' },
  ],
};
