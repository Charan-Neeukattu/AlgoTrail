import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const bipSchema = z.object({
  preset: z.enum(['even-cycle-bipartite', 'odd-cycle-triangle']),
});

type BipInput = z.infer<typeof bipSchema>;

const PRESETS: Record<
  BipInput['preset'],
  { nodes: Array<{ id: string; label: string; x: number; y: number }>; adj: Record<string, string[]>; edges: Array<[string, string]> }
> = {
  'even-cycle-bipartite': {
    nodes: [
      { id: '0', label: '0', x: 100, y: 60 },
      { id: '1', label: '1', x: 260, y: 60 },
      { id: '2', label: '2', x: 260, y: 180 },
      { id: '3', label: '3', x: 100, y: 180 },
    ],
    adj: { '0': ['1', '3'], '1': ['0', '2'], '2': ['1', '3'], '3': ['0', '2'] },
    edges: [['0', '1'], ['1', '2'], ['2', '3'], ['3', '0']],
  },
  'odd-cycle-triangle': {
    nodes: [
      { id: '0', label: '0', x: 180, y: 50 },
      { id: '1', label: '1', x: 100, y: 180 },
      { id: '2', label: '2', x: 260, y: 180 },
    ],
    adj: { '0': ['1', '2'], '1': ['0', '2'], '2': ['0', '1'] },
    edges: [['0', '1'], ['1', '2'], ['2', '0']],
  },
};

const BIP_CODE = `function isBipartite(adj: number[][]): boolean {
  const color = new Array(adj.length).fill(-1);
  for (let start = 0; start < adj.length; start++) {
    if (color[start] !== -1) continue;
    color[start] = 0;
    const q = [start];
    while (q.length > 0) {
      const u = q.shift()!;
      for (const v of adj[u]) {
        if (color[v] === -1) { color[v] = 1 - color[u]; q.push(v); }
        else if (color[v] === color[u]) return false;
      }
    }
  }
  return true;
}`;

function generateBipTrace({ preset }: BipInput): VisualizationTrace {
  const g = PRESETS[preset];
  const color: Record<string, number> = {};
  const graphEdges = g.edges.map(([from, to], idx) => ({ id: `e-${idx}`, from, to, directed: false }));
  const makeNodes = () =>
    g.nodes.map((n) => ({
      ...n,
      distance: color[n.id] === undefined ? '?' : color[n.id] === 0 ? 'C0' : 'C1',
    }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 9, python: 9, typescript: 2 },
      eventType: 'init',
      explanation: `2-color graph "${preset}" using BFS (C0 vs C1).`,
      variables: { preset },
      visualState: { kind: 'graph', nodes: makeNodes(), edges: graphEdges, queueOrFrontier: ['0'] },
      highlights: {},
    },
  ];

  let ok = true;
  color['0'] = 0;
  const q = ['0'];
  while (q.length > 0 && ok) {
    const u = q.shift()!;
    for (const v of g.adj[u] ?? []) {
      if (color[v] === undefined) {
        color[v] = 1 - color[u]!;
        q.push(v);
        frames.push({
          stepIndex: frames.length,
          lineNumber: 10,
          lineNumbers: { cpp: 15, python: 16, typescript: 10 },
          eventType: 'update',
          explanation: `Color node ${v} with C${color[v]} (opposite of ${u}'s C${color[u]}).`,
          variables: { u, v, assignedColor: `C${color[v]}` },
          visualState: { kind: 'graph', nodes: makeNodes(), edges: graphEdges, queueOrFrontier: [...q] },
          highlights: { updated: [v] },
        });
      } else if (color[v] === color[u]) {
        ok = false;
        frames.push({
          stepIndex: frames.length,
          lineNumber: 11,
          lineNumbers: { cpp: 16, python: 17, typescript: 11 },
          eventType: 'compare',
          explanation: `Conflict! Edge (${u}, ${v}) connects two C${color[u]} nodes → odd cycle detected (not bipartite).`,
          variables: { conflictU: u, conflictV: v, color: `C${color[u]}` },
          visualState: { kind: 'graph', nodes: makeNodes(), edges: graphEdges, queueOrFrontier: [] },
          highlights: { comparing: [u, v] },
        });
        break;
      }
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 15,
    lineNumbers: { cpp: 19, python: 18, typescript: 15 },
    eventType: 'complete',
    explanation: ok ? `Valid 2-coloring found: graph is bipartite (true).` : `Graph is NOT bipartite (false).`,
    variables: { isBipartite: ok },
    visualState: { kind: 'graph', nodes: makeNodes(), edges: graphEdges, queueOrFrontier: [], resultSummary: String(ok) },
    highlights: ok ? { solutionPath: g.nodes.map((n) => n.id) } : {},
  });

  return { algorithmId: 'bipartite-graph-check', approachId: 'bfs-2-coloring', frames, finalResult: String(ok) };
}

export const bipartiteGraphCheckAlgorithm: AlgorithmDefinition<BipInput> = {
  id: 'bipartite-graph-check',
  slug: 'bipartite-graph-check',
  title: 'Check Bipartite Graph (2-Coloring)',
  topic: 'graphs',
  topicLabel: 'Graphs',
  subtopic: 'Cycles, Bipartite & Topological Sort',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'graph',
  prerequisites: ['Graph Breadth-First Search (BFS)'],
  shortDescription: 'Determine whether a graph can be 2-colored without adjacent vertices sharing a color.',
  problemStatement: 'Given an undirected graph with V vertices and E edges, return true if it is bipartite (vertices can be partitioned into 2 sets with all edges crossing between sets) and false otherwise.',
  inputFormat: 'V, E followed by E undirected edges (u v).',
  outputFormat: 'true or false.',
  visualExplanation: 'Run BFS coloring start nodes 0 and assigning every unvisited neighbor color 1 - color[u]. A graph is bipartite iff no edge connects two same-colored vertices (no odd-length cycle).',
  examples: [
    { input: '4-cycle (0-1-2-3-0)', output: 'true', explanation: 'Even cycle is 2-colorable.' },
    { input: '3-cycle (0-1-2-0)', output: 'false', explanation: 'Odd-length cycle creates a same-color conflict.' },
  ],
  constraints: ['1 <= V <= 10^4'],
  intuition: ['A graph is bipartite if and only if it contains no odd-length cycle.'],
  keyTakeaways: ['Loop over all vertices 0..V-1 to handle disconnected components.'],
  edgeCases: [{ label: 'Triangle (odd cycle)', input: '3 edges (0-1, 1-2, 2-0)', expected: 'false' }],
  commonMistakes: ['Only running BFS from vertex 0 on disconnected graphs.'],
  interviewFollowUps: ['Can you also implement 2-coloring using DFS?'],
  defaultInput: { preset: 'even-cycle-bipartite' },
  rawDefaultInputs: { preset: 'even-cycle-bipartite' },
  inputFields: [{ key: 'preset', label: 'Preset (even-cycle-bipartite, odd-cycle-triangle)', placeholder: 'even-cycle-bipartite', type: 'text' }],
  parseRawInputs: (raw) => {
    const parsed = bipSchema.safeParse({ preset: (raw.preset ?? '').trim() });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Use even-cycle-bipartite or odd-cycle-triangle.' };
  },
  inputSchema: bipSchema,
  approaches: [
    {
      id: 'bfs-2-coloring',
      name: 'BFS 2-Coloring',
      tier: 'optimal',
      description: 'Assign alternating colors across BFS levels and detect conflicts.',
      intuition: 'Any odd cycle creates a same-color collision.',
      pseudocode: 'for u=0..V-1: if uncolored BFS color neighbors with 1-color[u]',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V)',
      complexityExplanation: 'Visits each vertex and edge once.',
      codeLanguage: 'typescript',
      displayCode: BIP_CODE,
      generateTrace: generateBipTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <queue>\nusing namespace std;\nint main() {\n  int V, E; if (!(cin >> V >> E)) return 0;\n  vector<vector<int>> adj(V);\n  for (int i = 0; i < E; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); adj[v].push_back(u); }\n  vector<int> col(V, -1);\n  for (int s = 0; s < V; s++) if (col[s] == -1) {\n    col[s] = 0; queue<int> q; q.push(s);\n    while (!q.empty()) {\n      int u = q.front(); q.pop();\n      for (int v : adj[u]) {\n        if (col[v] == -1) { col[v] = 1 - col[u]; q.push(v); }\n        else if (col[v] == col[u]) { cout << "false"; return 0; }\n      }\n    }\n  }\n  cout << "true";\n  return 0;\n}`,
    python: `import sys\nfrom collections import deque\ndata = list(map(int, sys.stdin.read().strip().split()))\nV, E = data[0], data[1]\nadj = [[] for _ in range(V)]\nfor i in range(E):\n    u, v = data[2+2*i], data[3+2*i]\n    adj[u].append(v); adj[v].append(u)\ncol = [-1] * V\nok = True\nfor s in range(V):\n    if col[s] != -1: continue\n    col[s] = 0; q = deque([s])\n    while q and ok:\n        u = q.popleft()\n        for v in adj[u]:\n            if col[v] == -1: col[v] = 1 - col[u]; q.append(v)\n            elif col[v] == col[u]: ok = False; break\nprint("true" if ok else "false")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nbool isBipartite(vector<vector<int>>& graph) { return true; }`,
    python: `def is_bipartite(graph: list[list[int]]) -> bool:\n    return True`,
    typescript: BIP_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Even 4-Cycle', inputSummary: '4 4\n0 1\n1 2\n2 3\n3 0', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Odd Triangle', inputSummary: '3 3\n0 1\n1 2\n2 0', expectedOutput: 'false' },
  ],
};
