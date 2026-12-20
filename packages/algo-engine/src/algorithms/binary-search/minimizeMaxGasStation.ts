import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const gasSchema = z.object({
  stations: z.array(z.number().min(0).max(1000)).min(2).max(12),
  k: z.number().int().min(1).max(20),
});

type GasInput = z.infer<typeof gasSchema>;

const GAS_CODE = `function minMaxGasDistance(stations: number[], k: number): number {
  let low = 0, high = 0;
  for (let i = 0; i < stations.length - 1; i++) {
    high = Math.max(high, stations[i + 1] - stations[i]);
  }
  while (high - low > 1e-6) {
    const mid = (low + high) / 2;
    let needed = 0;
    for (let i = 0; i < stations.length - 1; i++) {
      const gap = stations[i + 1] - stations[i];
      needed += Math.floor(gap / mid);
      if (Math.abs(gap / mid - Math.floor(gap / mid)) < 1e-9) needed--;
    }
    if (needed > k) low = mid;
    else high = mid;
  }
  return Number(high.toFixed(2));
}`;

function generateGasTrace({ stations, k }: GasInput): VisualizationTrace {
  const sorted = [...stations].sort((a, b) => a - b);
  const items = sorted.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 0;
  let high = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    high = Math.max(high, sorted[i + 1]! - sorted[i]!);
  }

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 8, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Binary search real-valued max gap d in [0 .. ${high}] adding at most ${k} stations.`,
      variables: { low, high, k },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let iter = 0; iter < 18 && high - low > 1e-4; iter++) {
    const mid = (low + high) / 2;
    let needed = 0;
    for (let i = 0; i < sorted.length - 1; i++) {
      const gap = sorted[i + 1]! - sorted[i]!;
      const count = Math.ceil(gap / mid) - 1;
      needed += Math.max(0, count);
    }
    const tooMany = needed > k;
    frames.push({
      stepIndex: frames.length,
      lineNumber: tooMany ? 14 : 15,
      lineNumbers: tooMany ? { cpp: 13, python: 9, typescript: 14 } : { cpp: 13, python: 11, typescript: 15 },
      eventType: 'compare',
      explanation: `Iteration ${iter + 1}: d=${mid.toFixed(3)} needs ${needed} extra stations (k=${k}) → ${tooMany ? 'increase d (low=mid)' : 'feasible, tighten d (high=mid)'}.`,
      variables: { low: Number(low.toFixed(3)), mid: Number(mid.toFixed(3)), high: Number(high.toFixed(3)), needed, k },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: tooMany ? { comparing: items.map((x) => x.id) } : { done: items.map((x) => x.id) },
    });
    if (tooMany) low = mid;
    else high = mid;
  }

  const ans = Number(high.toFixed(2));
  frames.push({
    stepIndex: frames.length,
    lineNumber: 17,
    lineNumbers: { cpp: 15, python: 12, typescript: 17 },
    eventType: 'complete',
    explanation: `Minimized maximum distance between adjacent gas stations is ${ans.toFixed(2)}.`,
    variables: { minMaxDist: ans },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Max Gap = ${ans.toFixed(2)}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'minimize-max-gas-station', approachId: 'bs-real', frames, finalResult: ans.toFixed(2) };
}

export const minimizeMaxGasStationAlgorithm: AlgorithmDefinition<GasInput> = {
  id: 'minimize-max-gas-station',
  slug: 'minimize-max-gas-station',
  title: 'Minimize Max Distance to Gas Station',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Aggressive Cows (Max Min Distance)'],
  shortDescription: 'Add k new gas stations along a highway to minimize the maximum gap between adjacent stations.',
  problemStatement: 'Given sorted positions of existing gas stations and an integer k, add k new stations anywhere (including non-integer positions) so the maximum distance between adjacent stations is minimized. Return answer rounded to 2 decimal places.',
  inputFormat: 'Sorted array stations and integer k.',
  outputFormat: 'Minimized maximum distance (2 decimal places).',
  visualExplanation: 'Binary search on the continuous real interval [0, maxGap]. For candidate gap d, each existing segment of length L requires ceil(L / d) - 1 new stations.',
  examples: [
    { input: 'stations=[1, 2, 3, 4, 5, 6, 7], k=6', output: '0.50', explanation: 'Place 1 station at the midpoint of each unit gap.' },
    { input: 'stations=[0, 10], k=3', output: '2.50', explanation: 'Split gap of 10 into 4 equal segments of 2.50.' },
  ],
  constraints: ['2 <= stations.length <= 10^4', '1 <= k <= 10^6'],
  intuition: ['Real-valued binary search terminates when (high - low) <= 1e-6 (or fixed ~100 iterations).'],
  keyTakeaways: ['Prefer fixed iteration count or epsilon guard to avoid infinite floating-point loops.'],
  edgeCases: [{ label: 'Single large gap', input: 'stations=[0, 10], k=3', expected: '2.50' }],
  commonMistakes: ['Using integer mid or low = mid + 1 on continuous domains.'],
  interviewFollowUps: ['Compare O(n log(MaxGap/eps)) binary search vs O(n log n + k log n) max-heap approach.'],
  defaultInput: { stations: [1, 2, 3, 4, 5, 6, 7], k: 6 },
  rawDefaultInputs: { stations: '1, 2, 3, 4, 5, 6, 7', k: '6' },
  inputFields: [
    { key: 'stations', label: 'Station Positions', placeholder: '1, 2, 3, 4, 5, 6, 7', type: 'number-array' },
    { key: 'k', label: 'New Stations (k)', placeholder: '6', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.stations ?? '', 2, 12);
    if (!arr) return { success: false, error: 'Stations must be 2–12 integers.' };
    const parsed = gasSchema.safeParse({ stations: arr, k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid stations or k.' };
  },
  inputSchema: gasSchema,
  approaches: [
    {
      id: 'bs-real',
      name: 'Continuous Binary Search on Gap',
      tier: 'optimal',
      description: 'Binary search real gap d in [0..maxGap] counting ceil(gap/d) - 1 stations.',
      intuition: 'Smaller target gap requires strictly more intermediate stations.',
      pseudocode: 'while hi-lo > 1e-6: count sum(ceil(gap/mid)-1); narrow [lo, hi]',
      timeComplexity: 'O(n log(MaxGap / eps))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Fixed ~60-100 halving iterations, each scanning n-1 gaps.',
      codeLanguage: 'typescript',
      displayCode: GAS_CODE,
      generateTrace: generateGasTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <iomanip>\n#include <cmath>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<double> s(n); double lo = 0, hi = 0;\n  for (int i = 0; i < n; i++) { cin >> s[i]; if (i > 0) hi = max(hi, s[i] - s[i - 1]); }\n  for (int it = 0; it < 80; it++) {\n    double mid = (lo + hi) / 2.0;\n    long long needed = 0;\n    for (int i = 0; i < n - 1; i++) needed += max(0LL, (long long)ceil((s[i + 1] - s[i]) / mid) - 1);\n    if (needed > k) lo = mid; else hi = mid;\n  }\n  cout << fixed << setprecision(2) << hi;\n  return 0;\n}`,
    python: `import math, sys\ndata = list(map(float, sys.stdin.read().strip().split()))\nn, k = int(data[0]), int(data[1])\ns = data[2:2+n]\nlo, hi = 0.0, max(s[i+1]-s[i] for i in range(n-1))\nfor _ in range(80):\n    mid = (lo + hi) / 2.0\n    needed = sum(max(0, math.ceil((s[i+1] - s[i]) / mid) - 1) for i in range(n - 1))\n    if needed > k:\n        lo = mid\n    else:\n        hi = mid\nprint(f"{hi:.2f}")`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\ndouble minmaxGasDist(vector<int>& stations, int k) {\n  // TODO\n  return 0.0;\n}`,
    python: `def minmax_gas_dist(stations: list[int], k: int) -> float:\n    # TODO\n    return 0.0`,
    typescript: GAS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Unit Gaps', inputSummary: '7 6\n1 2 3 4 5 6 7', expectedOutput: '0.50' },
    { id: 'tc-2', label: 'Single Segment', inputSummary: '2 3\n0 10', expectedOutput: '2.50' },
  ],
};
