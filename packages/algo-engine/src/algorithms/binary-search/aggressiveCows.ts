import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const cowsSchema = z.object({
  stalls: z.array(z.number().int().min(0).max(1000)).min(2).max(12),
  cows: z.number().int().min(2).max(12),
});

type CowsInput = z.infer<typeof cowsSchema>;

const COWS_CODE = `function aggressiveCows(stalls: number[], cows: number): number {
  const s = [...stalls].sort((a, b) => a - b);
  let low = 1, high = s[s.length - 1] - s[0], ans = 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    let placed = 1, last = s[0];
    for (let i = 1; i < s.length; i++) {
      if (s[i] - last >= mid) { placed++; last = s[i]; }
    }
    if (placed >= cows) { ans = mid; low = mid + 1; }
    else high = mid - 1;
  }
  return ans;
}`;

function generateCowsTrace({ stalls, cows }: CowsInput): VisualizationTrace {
  const sorted = [...stalls].sort((a, b) => a - b);
  const items = sorted.map((value, index) => ({ id: `a-${index}`, index, value }));
  const count = Math.min(cows, sorted.length);
  let low = 1;
  let high = sorted[sorted.length - 1]! - sorted[0]!;
  let ans = 1;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 3, typescript: 3 },
      eventType: 'init',
      explanation: `Sorted stalls [${sorted.join(', ')}]. Maximize min distance in [1 .. ${high}] for ${count} cows.`,
      variables: { low, high, cows: count, ans },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    let placed = 1;
    let last = sorted[0]!;
    const placedIds = ['a-0'];
    for (let i = 1; i < sorted.length; i++) {
      const pos = sorted[i]!;
      if (pos - last >= mid) {
        placed++;
        last = pos;
        placedIds.push(`a-${i}`);
      }
    }
    const ok = placed >= count;
    if (ok) ans = mid;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 10 : 11,
      lineNumbers: { cpp: ok ? 10 : 11, python: ok ? 11 : 13, typescript: ok ? 10 : 11 },
      eventType: 'compare',
      explanation: `Test min distance d = ${mid}: placed ${placed} cows (need ${count}) → ${ok ? `feasible, ans=${mid}, low=mid+1` : 'too tight, high=mid-1'}.`,
      variables: { low, high, distMid: mid, placedCows: placed, targetCows: count, ans },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: placedIds } : { comparing: placedIds },
    });
    if (ok) low = mid + 1;
    else high = mid - 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 13, python: 14, typescript: 13 },
    eventType: 'complete',
    explanation: `Maximum minimum distance between ${count} cows is ${ans}.`,
    variables: { maxMinDistance: ans },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Max Min Dist = ${ans}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'aggressive-cows', approachId: 'bs-on-answer', frames, finalResult: String(ans) };
}

export const aggressiveCowsAlgorithm: AlgorithmDefinition<CowsInput> = {
  id: 'aggressive-cows',
  slug: 'aggressive-cows',
  title: 'Aggressive Cows (Max Min Distance)',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Capacity to Ship Packages Within D Days'],
  shortDescription: 'Place k cows in stalls to maximize the minimum distance between any two cows.',
  problemStatement: 'Given n stall positions on a 1D line and k cows (2 <= k <= n), assign each cow to a stall such that the minimum distance between any two cows is as large as possible.',
  inputFormat: 'Integer array stalls and integer k.',
  outputFormat: 'Largest possible minimum distance.',
  visualExplanation: 'Sort stalls first. If distance d is achievable greedily (always place the next cow at the earliest stall >= last + d), any distance < d is also achievable.',
  examples: [
    { input: 'stalls = [1, 2, 8, 4, 9], cows = 3', output: '3', explanation: 'Sort stalls to [1, 2, 4, 8, 9]. Place cows at 1, 4, and 8 (or 9); the minimum gap is 3.' },
    { input: 'stalls = [1, 5, 10], cows = 2', output: '9', explanation: 'With 2 cows, place them at the two outermost stalls 1 and 10 for a maximum distance of 9.' },
  ],
  constraints: ['2 <= stalls.length <= 10^5', '2 <= k <= stalls.length'],
  intuition: ['Classic "maximize the minimum" binary search on answer pattern.'],
  keyTakeaways: ['Always sort stall positions before greedy placement.'],
  edgeCases: [{ label: 'k == 2', input: 'stalls=[1, 5, 10], cows=2', expected: '9' }],
  commonMistakes: ['Forgetting to sort stalls or returning low instead of ans/high.'],
  interviewFollowUps: ['Why is greedy leftmost placement optimal for checking feasibility?'],
  defaultInput: { stalls: [1, 2, 8, 4, 9], cows: 3 },
  rawDefaultInputs: { stalls: '1, 2, 8, 4, 9', cows: '3' },
  inputFields: [
    { key: 'stalls', label: 'Stall Positions', placeholder: '1, 2, 8, 4, 9', type: 'number-array' },
    { key: 'cows', label: 'Number of Cows (k)', placeholder: '3', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.stalls ?? '', 2, 12);
    if (!arr) return { success: false, error: 'Stalls must be 2–12 integers.' };
    const parsed = cowsSchema.safeParse({ stalls: arr, cows: Number(raw.cows) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Need >= 2 stalls and cows >= 2.' };
  },
  inputSchema: cowsSchema,
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Sort + Binary Search on Distance',
      tier: 'optimal',
      description: 'Binary search distance d in [1..max-min] with greedy placement.',
      intuition: 'Feasibility is monotonic: larger minimum gaps place fewer cows.',
      pseudocode: 'sort(stalls); binary search d; greedily place cow whenever s[i]-last >= d',
      timeComplexity: 'O(n log n + n log(max - min))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Sorting takes O(n log n) and binary search runs O(log R) greedy passes.',
      codeLanguage: 'typescript',
      displayCode: COWS_CODE,
      generateTrace: generateCowsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<int> s(n); for (int i = 0; i < n; i++) cin >> s[i];\n  sort(s.begin(), s.end());\n  int lo = 1, hi = s.back() - s[0], ans = 1;\n  while (lo <= hi) {\n    int mid = lo + (hi - lo) / 2, placed = 1, last = s[0];\n    for (int i = 1; i < n; i++) if (s[i] - last >= mid) { placed++; last = s[i]; }\n    if (placed >= k) { ans = mid; lo = mid + 1; } else hi = mid - 1;\n  }\n  cout << ans;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, k = data[0], data[1]\ns = sorted(data[2:2+n])\nlo, hi, ans = 1, s[-1] - s[0], 1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    placed, last = 1, s[0]\n    for x in s[1:]:\n        if x - last >= mid:\n            placed += 1\n            last = x\n    if placed >= k:\n        ans = mid\n        lo = mid + 1\n    else:\n        hi = mid - 1\nprint(ans)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint aggressiveCows(vector<int>& stalls, int k) {\n  // TODO\n  return 0;\n}`,
    python: `def aggressive_cows(stalls: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    typescript: COWS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '5 Stalls, 3 Cows', inputSummary: '5 3\n1 2 8 4 9', expectedOutput: '3' },
    { id: 'tc-2', label: '2 Cows Endpoints', inputSummary: '3 2\n1 5 10', expectedOutput: '9' },
  ],
};
