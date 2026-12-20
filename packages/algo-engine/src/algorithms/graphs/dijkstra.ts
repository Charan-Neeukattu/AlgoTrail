import { z } from 'zod';
import type { AlgorithmDefinition, GraphEdgeState, GraphNodeState, StepFrame, VisualizationTrace } from '../../types';

const dijkstraSchema = z.object({
  startNode: z.enum(['A', 'B', 'C', 'D', 'E']),
});

type DijkstraInput = z.infer<typeof dijkstraSchema>;

const NODES: GraphNodeState[] = [
  { id: 'A', label: 'A', x: 60, y: 125 },
  { id: 'B', label: 'B', x: 165, y: 50 },
  { id: 'C', label: 'C', x: 165, y: 200 },
  { id: 'D', label: 'D', x: 280, y: 50 },
  { id: 'E', label: 'E', x: 280, y: 200 },
];

const EDGES: GraphEdgeState[] = [
  { id: 'A-B', from: 'A', to: 'B', weight: 4 },
  { id: 'A-C', from: 'A', to: 'C', weight: 1 },
  { id: 'C-B', from: 'C', to: 'B', weight: 2 },
  { id: 'B-D', from: 'B', to: 'D', weight: 1 },
  { id: 'C-E', from: 'C', to: 'E', weight: 5 },
  { id: 'D-E', from: 'D', to: 'E', weight: 3 },
];

const ADJ: Record<string, Array<{ to: string; w: number }>> = {
  A: [{ to: 'B', w: 4 }, { to: 'C', w: 1 }],
  B: [{ to: 'A', w: 4 }, { to: 'C', w: 2 }, { to: 'D', w: 1 }],
  C: [{ to: 'A', w: 1 }, { to: 'B', w: 2 }, { to: 'E', w: 5 }],
  D: [{ to: 'B', w: 1 }, { to: 'E', w: 3 }],
  E: [{ to: 'C', w: 5 }, { to: 'D', w: 3 }],
};

const DIJKSTRA_CODE = `function dijkstra(start: string): Record<string, number> {
  const dist: Record<string, number> = { A: Infinity, B: Infinity, C: Infinity, D: Infinity, E: Infinity };
  dist[start] = 0;
  const pq: [number, string][] = [[0, start]];
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (d > dist[u]) continue;
    for (const { to, w } of adj[u]) {
      if (d + w < dist[to]) {
        dist[to] = d + w;
        pq.push([dist[to], to]);
      }
    }
  }
  return dist;
}`;

function generateDijkstraTrace({ startNode }: DijkstraInput): VisualizationTrace {
  const dist: Record<string, number> = { A: Infinity, B: Infinity, C: Infinity, D: Infinity, E: Infinity };
  dist[startNode] = 0;
  const pq: Array<[number, string]> = [[0, startNode]];
  const settled: string[] = [];
  const frames: StepFrame[] = [];

  while (pq.length > 0) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift()!;
    if (d > dist[u]!) continue;
    settled.push(u);

    for (const { to, w } of ADJ[u] ?? []) {
      if (d + w < dist[to]!) {
        dist[to] = d + w;
        pq.push([dist[to]!, to]);
      }
    }

    frames.push({
      stepIndex: frames.length,
      lineNumber: 11,
      lineNumbers: { cpp: 11, python: 12, typescript: 11 },
      explanation: `Settled ${u} (dist=${d}). Distances: ${Object.entries(dist).map(([k, v]) => `${k}:${v === Infinity ? '∞' : v}`).join(' ')}`,
      variables: { settled: u, distU: d, ...dist },
      visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: pq.map(([w, n]) => `${n}(${w})`) },
      highlights: { active: [u], done: [...settled] },
    });
  }

  const summary = Object.entries(dist).map(([k, v]) => `${k}=${v}`).join(', ');
  frames.push({
    stepIndex: frames.length,
    lineNumber: 16,
    lineNumbers: { cpp: 14, python: 15, typescript: 16 },
    explanation: `Shortest distances from ${startNode}: ${summary}.`,
    variables: dist,
    visualState: { kind: 'graph', nodes: NODES, edges: EDGES, queueOrFrontier: [], resultSummary: summary },
    highlights: { solutionPath: settled },
  });

  return { algorithmId: 'dijkstra-shortest-path', approachId: 'min-heap', frames, finalResult: summary };
}

export const dijkstraAlgorithm: AlgorithmDefinition<DijkstraInput> = {
  id: 'dijkstra-shortest-path',
  slug: 'dijkstra-shortest-path',
  title: "Dijkstra's Shortest Path",
  topic: 'graphs',
  topicLabel: 'Graphs',
  subtopic: 'Weighted Shortest Path',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'graph',
  prerequisites: ['Heaps', 'Breadth-First Search (BFS)'],
  shortDescription: 'Compute shortest-path distances from a source vertex in a non-negative weighted graph.',
  problemStatement: 'Given a weighted graph with non-negative edge weights and a source vertex, find the minimum-cost path distance from source to every reachable vertex.',
  inputFormat: 'Source vertex A–E.',
  outputFormat: 'Shortest distance map from source.',
  visualExplanation: 'Greedily settles the closest unsettled vertex via a min-priority queue and relaxes its outgoing edges.',
  examples: [
    { input: 'startNode = "A"', output: 'A=0, B=3, C=1, D=4, E=6', explanation: 'Path A→C→B (1+2=3) beats direct A→B (4).' },
    { input: 'startNode = "C"', output: 'A=1, B=2, C=0, D=3, E=5', explanation: 'From C, shortest path to D is C→B→D (2+1=3).' },
  ],
  constraints: ['Non-negative edge weights only', 'Start node in {A, B, C, D, E}'],
  intuition: ['With non-negative weights, the minimum-distance vertex in the priority queue cannot be improved later.'],
  keyTakeaways: ['O((V + E) log V) with a binary min-heap.'],
  edgeCases: [{ label: 'Negative weights', input: 'Edge weight < 0', expected: 'Dijkstra fails (use Bellman-Ford)' }],
  commonMistakes: ['Forgetting the stale-entry check `if (d > dist[u]) continue;` when popping from the priority queue.'],
  interviewFollowUps: ['Why does Dijkstra fail on negative edge weights?'],
  defaultInput: { startNode: 'A' },
  rawDefaultInputs: { startNode: 'A' },
  inputFields: [{ key: 'startNode', label: 'Start Vertex (A–E)', placeholder: 'A', type: 'text' }],
  inputSchema: dijkstraSchema,
  parseRawInputs: (raw) => {
    const parsed = dijkstraSchema.safeParse({ startNode: (raw.startNode ?? '').trim().toUpperCase() });
    if (!parsed.success) return { success: false, error: 'Start node must be A–E.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'min-heap',
      name: 'Priority Queue Relaxation (Optimal)',
      tier: 'optimal',
      description: 'Relaxes edges from the closest unsettled vertex.',
      intuition: 'Greedy min-distance selection with edge relaxation.',
      pseudocode: `dist[start] = 0; pq.push((0, start))\nwhile pq:\n  (d, u) = pq.pop()\n  if d > dist[u]: continue\n  for (v, w) in adj[u]:\n    if d + w < dist[v]: dist[v] = d + w; pq.push((dist[v], v))`,
      timeComplexity: 'O((V + E) log V)',
      spaceComplexity: 'O(V + E)',
      complexityExplanation: 'Priority queue operations over edges.',
      codeLanguage: 'typescript',
      displayCode: DIJKSTRA_CODE,
      generateTrace: generateDijkstraTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> dijkstra(int n, const vector<vector<pair<int, int>>>& adj, int src) {
    const int INF = 1e9;
    vector<int> dist(n, INF);
    dist[src] = 0;
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    pq.push({0, src});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (d + w < dist[v]) { dist[v] = d + w; pq.push({dist[v], v}); }
        }
    }
    return dist;
}`,
    python: `import heapq
def dijkstra(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[int]:
    INF = 10**9
    dist = [INF] * n
    dist[src] = 0
    pq: list[tuple[int, int]] = [(0, src)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heapq.heappush(pq, (dist[v], v))
    return dist`,
  },
  starterCode: {
    cpp: `vector<int> dijkstra(int n, vector<vector<pair<int, int>>>& adj, int src) {\n    return {};\n}`,
    python: `def dijkstra(n: int, adj, src: int) -> list[int]:\n    return []`,
    typescript: `function dijkstra(start: string): Record<string, number> {\n  return {};\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'From A', inputSummary: 'startNode="A"', expectedOutput: 'A=0, B=3, C=1, D=4, E=6' },
    { id: 'tc-2', label: 'From C', inputSummary: 'startNode="C"', expectedOutput: 'A=1, B=2, C=0, D=3, E=5' },
  ],
};
