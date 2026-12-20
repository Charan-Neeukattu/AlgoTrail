import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const dsuSchema = z.object({ preset: z.enum(['union-demo']) });
type DsuInput = z.infer<typeof dsuSchema>;

const DSU_CODE = `class DSU {
  parent: number[]; rank: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.rank = new Array(n).fill(0);
  }
  find(x: number): number {
    return this.parent[x] === x ? x : (this.parent[x] = this.find(this.parent[x]));
  }
  union(a: number, b: number): void {
    let ra = this.find(a), rb = this.find(b);
    if (ra === rb) return;
    if (this.rank[ra] < this.rank[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    if (this.rank[ra] === this.rank[rb]) this.rank[ra]++;
  }
}`;

function generateDsuTrace(): VisualizationTrace {
  const n = 6;
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array<number>(n).fill(0);
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x]!)));
  const ops: Array<[number, number]> = [[0, 1], [1, 2], [3, 4], [2, 4], [4, 5]];
  const toCells = () => parent.map((p, i) => ({ id: `d-${i}`, label: `node ${i}`, value: `p=${p}` }));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 4,
      lineNumbers: { cpp: 3, python: 2, typescript: 4 },
      explanation: 'Initialize 6 singleton sets: parent[i] = i.',
      variables: { parent: parent.join(',') },
      visualState: { kind: 'grid1d', cells: toCells() },
      highlights: {},
    },
  ];

  for (const [a, b] of ops) {
    let ra = find(a);
    let rb = find(b);
    if (ra !== rb) {
      if (rank[ra]! < rank[rb]!) [ra, rb] = [rb, ra];
      parent[rb] = ra;
      if (rank[ra] === rank[rb]) rank[ra]!++;
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: 14,
      lineNumbers: { cpp: 9, python: 13, typescript: 14 },
      explanation: `Union(${a}, ${b}): root(${b})=${rb} attached to root(${a})=${ra}.`,
      variables: { union: `(${a}, ${b})`, root: ra, parent: parent.join(',') },
      visualState: { kind: 'grid1d', cells: toCells() },
      highlights: { updated: [`d-${a}`, `d-${b}`] },
    });
  }

  const roots = new Set(Array.from({ length: n }, (_, i) => find(i)));
  frames.push({
    stepIndex: frames.length,
    lineNumber: 16,
      lineNumbers: { cpp: 15, python: 16, typescript: 16 },
    explanation: `All nodes unified into ${roots.size} connected component (root=${Array.from(roots)[0]}).`,
    variables: { components: roots.size },
    visualState: { kind: 'grid1d', cells: toCells(), resultSummary: `Components = ${roots.size}` },
    highlights: { solutionPath: parent.map((_, i) => `d-${i}`) },
  });

  return { algorithmId: 'union-find-dsu', approachId: 'path-compression-rank', frames, finalResult: String(roots.size) };
}

export const unionFindAlgorithm: AlgorithmDefinition<DsuInput> = {
  id: 'union-find-dsu',
  slug: 'disjoint-set-union-find',
  title: 'Disjoint Set Union (Union-Find)',
  topic: 'advanced-ds',
  topicLabel: 'Advanced Data Structures',
  subtopic: 'Path Compression + Rank',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Trees', 'Arrays'],
  shortDescription: 'Track dynamic connected components in near-constant O(α(n)) amortized time.',
  problemStatement: 'Maintain a collection of disjoint sets supporting fast Find(x) and Union(a, b) operations using Path Compression and Union by Rank.',
  inputFormat: 'Built-in 6-node union sequence.',
  outputFormat: 'Final connected component count.',
  visualExplanation: 'Each cell shows `p=parent[i]`. Union by rank attaches the shorter tree under the taller root; Find compresses paths directly to the root.',
  examples: [
    { input: 'n=6, unions: (0,1), (1,2), (3,4), (2,4), (4,5)', output: '1 component', explanation: 'All 6 nodes merge into 1 set.' },
    { input: 'n=3, unions: (0,1)', output: '2 components', explanation: 'Nodes 0 and 1 merge; node 2 stays separate.' },
  ],
  constraints: ['O(α(n)) amortized per operation'],
  intuition: ['Flattening paths on Find + balancing tree height on Union keeps trees nearly flat.'],
  keyTakeaways: ['Essential for Kruskal’s MST, cycle detection in undirected graphs, and dynamic connectivity.'],
  edgeCases: [{ label: 'Self-union', input: 'union(2, 2)', expected: 'No-op (ra == rb)' }],
  commonMistakes: ['Incrementing rank unconditionally instead of only when `rank[ra] == rank[rb]`.'],
  interviewFollowUps: ['What is the inverse Ackermann function α(n)?'],
  defaultInput: { preset: 'union-demo' },
  rawDefaultInputs: { preset: 'union-demo' },
  inputFields: [],
  inputSchema: dsuSchema,
  parseRawInputs: () => ({ success: true, data: { preset: 'union-demo' } }),
  approaches: [
    {
      id: 'path-compression-rank',
      name: 'Path Compression + Union by Rank (Optimal)',
      tier: 'optimal',
      description: 'Achieves O(α(n)) amortized time per operation.',
      intuition: 'Flat trees via path compression + balanced rank.',
      pseudocode: `find(x): return x if p[x]==x else p[x]=find(p[x])\nunion(a, b): attach smaller rank root to larger rank root`,
      timeComplexity: 'O(α(n))',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Inverse Ackermann amortized time.',
      codeLanguage: 'typescript',
      displayCode: DSU_CODE,
      generateTrace: generateDsuTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `struct DSU {
    vector<int> p, r;
    DSU(int n) : p(n), r(n, 0) { for (int i = 0; i < n; ++i) p[i] = i; }
    int find(int x) { return p[x] == x ? x : (p[x] = find(p[x])); }
    void unite(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return;
        if (r[ra] < r[rb]) swap(ra, rb);
        p[rb] = ra;
        if (r[ra] == r[rb]) ++r[ra];
    }
};
int countComponentsDSU(int n, const vector<pair<int, int>>& edges) {
    DSU dsu(n);
    for (auto [u, v] : edges) dsu.unite(u, v);
    int comps = 0;
    for (int i = 0; i < n; ++i) if (dsu.find(i) == i) ++comps;
    return comps;
}`,
    python: `def count_components_dsu(n: int, edges: list[tuple[int, int]]) -> int:
    p = list(range(n))
    r = [0] * n
    def find(x: int) -> int:
        if p[x] != x:
            p[x] = find(p[x])
        return p[x]
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            continue
        if r[ra] < r[rb]:
            ra, rb = rb, ra
        p[rb] = ra
        if r[ra] == r[rb]:
            r[ra] += 1
    return sum(1 for i in range(n) if find(i) == i)`,
  },
  starterCode: {
    cpp: `int countComponentsDSU(int n, vector<pair<int, int>>& edges) {\n    return n;\n}`,
    python: `def count_components_dsu(n: int, edges: list[tuple[int, int]]) -> int:\n    return n`,
    typescript: `class DSU {\n  // Implement find and union\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '6 Nodes', inputSummary: 'n=6, 5 unions', expectedOutput: '1' },
    { id: 'tc-2', label: 'Two Components', inputSummary: 'n=3, union (0,1)', expectedOutput: '2' },
  ],
};
