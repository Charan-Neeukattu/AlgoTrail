import { z } from 'zod';
import type { AlgorithmDefinition, GraphEdgeState, GraphNodeState, StepFrame, VisualizationTrace } from '../../types';

const bfsSchema = z.object({
  startNode: z.enum(['A', 'B', 'C', 'D', 'E', 'F']),
});

type BfsInput = z.infer<typeof bfsSchema>;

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

const BFS_CODE = `function bfs(adj: Record<string, string[]>, start: string): string[] {
  const visited = new Set([start]);
  const queue = [start];
  const order: string[] = [];

  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    for (const neighbor of adj[node]) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
      }
    }
  }
  return order;
}`;

function generateBfsTrace({ startNode }: BfsInput): VisualizationTrace {
  const visited = new Set<string>([startNode]);
  const queue: string[] = [startNode];
  const order: string[] = [];
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 10, python: 6, typescript: 3 },
      explanation: `Enqueue start node ${startNode} and mark it visited.`,
      variables: { startNode, queue: queue.join(', '), visited: startNode },
      visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [...queue] },
      highlights: { active: [startNode] },
    },
  ];

  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);

    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 14, python: 10, typescript: 8 },
      explanation: `Dequeue ${node} and record in traversal order: [${order.join(' → ')}].`,
      variables: { current: node, order: order.join(' → '), queue: queue.join(', ') || 'empty' },
      visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [...queue] },
      highlights: { active: [node], done: [...order] },
    });

    for (const neighbor of ADJ[node] ?? []) {
      if (!visited.has(neighbor)) {
        visited.add(neighbor);
        queue.push(neighbor);
        frames.push({
          stepIndex: frames.length,
          lineNumber: 12,
          lineNumbers: { cpp: 18, python: 14, typescript: 12 },
          explanation: `Discovered unvisited neighbor ${neighbor} from ${node}. Enqueue ${neighbor}.`,
          variables: { current: node, neighbor, queue: queue.join(', ') },
          visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [...queue] },
          highlights: {
            active: [node],
            updated: [neighbor],
            comparing: [`${node}-${neighbor}`, `${neighbor}-${node}`],
            done: [...order],
          },
        });
      }
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 16,
    lineNumbers: { cpp: 22, python: 15, typescript: 16 },
    explanation: `BFS complete! Order: ${order.join(' → ')}.`,
    variables: { order: order.join(' → ') },
    visualState: {
      kind: 'graph',
      nodes: NODES,
      edges: EDGES,
      queueOrFrontier: [],
      resultSummary: `Order: ${order.join(' → ')}`,
    },
    highlights: { done: order, solutionPath: order },
  });

  return { algorithmId: 'graph-bfs', approachId: 'queue-bfs', frames, finalResult: order.join(' -> ') };
}

export const graphBfsAlgorithm: AlgorithmDefinition<BfsInput> = {
  id: 'graph-bfs',
  slug: 'graph-bfs',
  title: 'Breadth-First Search (BFS)',
  topic: 'graphs',
  topicLabel: 'Graphs',
  subtopic: 'Graph Traversal',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'graph',
  prerequisites: ['Queues', 'Adjacency Lists'],
  shortDescription: 'Explore a graph level by level using a FIFO queue, finding shortest paths in unweighted graphs.',
  problemStatement:
    'Given an undirected unweighted graph and a starting vertex, traverse all reachable vertices in Breadth-First order.',
  inputFormat: 'Adjacency list and start vertex.',
  outputFormat: 'List of vertices in BFS visit order.',
  visualExplanation: 'Vertices enter the FIFO queue as they are discovered and are marked visited immediately to avoid duplicate enqueuing.',
  examples: [
    { input: 'startNode = "A"', output: 'A → B → C → D → E → F', explanation: 'Visits distance-0 (A), then distance-1 (B, C), then distance-2 (D, E, F) in FIFO order.' },
    { input: 'startNode = "C"', output: 'C → A → F → B → D → E', explanation: 'Starting from C visits its immediate neighbors A and F first, then expands outward.' },
  ],
  constraints: ['Start node must be one of A, B, C, D, E, F'],
  intuition: ['A FIFO queue guarantees all vertices at distance d are processed before any vertex at distance d + 1.'],
  keyTakeaways: ['O(V + E) time complexity; optimal for unweighted shortest paths.'],
  edgeCases: [{ label: 'Disconnected vertex', input: 'Isolated node G', expected: 'G' }],
  commonMistakes: ['Marking nodes visited on dequeue instead of enqueue (causes duplicate queue entries).'],
  interviewFollowUps: ['How do you reconstruct the shortest path tree using a parent map?'],
  defaultInput: { startNode: 'A' },
  rawDefaultInputs: { startNode: 'A' },
  inputFields: [{ key: 'startNode', label: 'Start Vertex (A–F)', placeholder: 'A', type: 'text' }],
  inputSchema: bfsSchema,
  parseRawInputs: (raw) => {
    const cleaned = (raw.startNode ?? '').trim().toUpperCase();
    const parsed = bfsSchema.safeParse({ startNode: cleaned });
    if (!parsed.success) return { success: false, error: 'Start node must be a single vertex from A to F.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'queue-bfs',
      name: 'FIFO Queue Traversal (Optimal)',
      tier: 'optimal',
      description: 'Processes vertices in wave-front order using a queue and visited set.',
      intuition: 'Expand frontier layer by layer.',
      pseudocode: `visited = {start}; queue = [start]\nwhile queue:\n  u = queue.pop_front()\n  for v in adj[u]:\n    if v not in visited:\n      visited.add(v); queue.push(v)`,
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      complexityExplanation: 'Every vertex and edge is inspected at most once.',
      codeLanguage: 'typescript',
      displayCode: BFS_CODE,
      generateTrace: generateBfsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\n\nvector<int> bfsTraversal(int n, const vector<vector<int>>& adj, int start) {\n    vector<bool> visited(n, false);\n    vector<int> order;\n    queue<int> q;\n    visited[start] = true;\n    q.push(start);\n    while (!q.empty()) {\n        int u = q.front();\n        q.pop();\n        order.push_back(u);\n        for (int v : adj[u]) {\n            if (!visited[v]) {\n                visited[v] = true;\n                q.push(v);\n            }\n        }\n    }\n    return order;\n}`,
    python: `from collections import deque\n\ndef bfs_traversal(n: int, adj: list[list[int]], start: int) -> list[int]:\n    visited = [False] * n\n    order = []\n    q = deque([start])\n    visited[start] = True\n    while q:\n        u = q.popleft()\n        order.append(u)\n        for v in adj[u]:\n            if not visited[v]:\n                visited[v] = True\n                q.append(v)\n    return order`,
  },
  starterCode: {
    cpp: `vector<string> bfs(unordered_map<string, vector<string>>& adj, string start) {\n    return {};\n}`,
    python: `def bfs(adj: dict[str, list[str]], start: str) -> list[str]:\n    return []`,
    typescript: `function bfs(adj: Record<string, string[]>, start: string): string[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'From A', inputSummary: 'startNode = "A"', expectedOutput: 'A -> B -> C -> D -> E -> F' },
    { id: 'tc-2', label: 'From C', inputSummary: 'startNode = "C"', expectedOutput: 'C -> A -> F -> B -> D -> E' },
  ],
};
