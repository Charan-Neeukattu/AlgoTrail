import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const bouquetsSchema = z.object({
  bloomDay: z.array(z.number().int().min(1).max(1000)).min(1).max(12),
  m: z.number().int().min(1).max(10),
  k: z.number().int().min(1).max(10),
});

type BouquetsInput = z.infer<typeof bouquetsSchema>;

const BOUQUETS_CODE = `function minDays(bloomDay: number[], m: number, k: number): number {
  if (m * k > bloomDay.length) return -1;
  let low = Math.min(...bloomDay), high = Math.max(...bloomDay);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let bouquets = 0, consec = 0;
    for (const d of bloomDay) {
      if (d <= mid) {
        consec++;
        if (consec === k) { bouquets++; consec = 0; }
      } else consec = 0;
    }
    if (bouquets >= m) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateBouquetsTrace({ bloomDay, m, k }: BouquetsInput): VisualizationTrace {
  const items = bloomDay.map((value, index) => ({ id: `a-${index}`, index, value }));
  if (m * k > bloomDay.length) {
    return {
      algorithmId: 'min-days-bouquets',
      approachId: 'bs-on-answer',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 2,
          lineNumbers: { cpp: 6, python: 6, typescript: 2 },
          eventType: 'complete',
          explanation: `Need m*k = ${m * k} flowers, but only ${bloomDay.length} exist. Impossible (-1).`,
          variables: { needed: m * k, available: bloomDay.length, result: -1 },
          visualState: { kind: 'array', items, pointers: [], resultSummary: 'Impossible (-1)' },
          highlights: {},
        },
      ],
      finalResult: '-1',
    };
  }

  let low = Math.min(...bloomDay);
  let high = Math.max(...bloomDay);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 7, python: 8, typescript: 3 },
      eventType: 'init',
      explanation: `Search day in [${low} .. ${high}] to form ${m} bouquets of ${k} adjacent flowers.`,
      variables: { low, high, m, k },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let bouquets = 0;
    let consec = 0;
    const bloomedIds: string[] = [];
    bloomDay.forEach((d, idx) => {
      if (d <= mid) {
        bloomedIds.push(`a-${idx}`);
        consec++;
        if (consec === k) {
          bouquets++;
          consec = 0;
        }
      } else {
        consec = 0;
      }
    });
    const ok = bouquets >= m;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 13 : 14,
      lineNumbers: { cpp: 11, python: ok ? 19 : 21, typescript: ok ? 13 : 14 },
      eventType: 'compare',
      explanation: `Day ${mid}: ${bouquets} bouquets formed (need ${m}) → ${ok ? 'feasible, high=mid' : 'not enough, low=mid+1'}.`,
      variables: { low, high, dayMid: mid, bouquets, targetM: m, feasible: ok },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: bloomedIds } : { active: bloomedIds },
    });
    if (ok) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 16,
    lineNumbers: { cpp: 13, python: 22, typescript: 16 },
    eventType: 'complete',
    explanation: `Minimum days required = ${low}.`,
    variables: { minDays: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Days = ${low}` },
    highlights: { solutionPath: items.filter((x) => Number(x.value) <= low).map((x) => x.id) },
  });

  return { algorithmId: 'min-days-bouquets', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const minDaysBouquetsAlgorithm: AlgorithmDefinition<BouquetsInput> = {
  id: 'min-days-bouquets',
  slug: 'min-days-bouquets',
  title: 'Minimum Days to Make Bouquets',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Koko Eating Bananas'],
  shortDescription: 'Find the earliest day to form m bouquets of k adjacent bloomed flowers.',
  problemStatement: 'Given bloomDay[i] (day flower i blooms), integers m and k, return the minimum days to wait to make m bouquets, each requiring k adjacent bloomed flowers, or -1 if impossible.',
  inputFormat: 'Array bloomDay and integers m, k.',
  outputFormat: 'Minimum day or -1.',
  visualExplanation: 'If day D yields >= m bouquets, any day > D also works. Binary search [min(bloomDay)..max(bloomDay)] using a greedy adjacency counter.',
  examples: [
    { input: 'bloomDay=[7,7,7,7,13,11,12,7], m=2, k=3', output: '12', explanation: 'At day 12, [7,7,7,7] gives 1 bouquet and [11,12,7] gives 1 bouquet.' },
    { input: 'bloomDay=[1,10,3,10,2], m=3, k=2', output: '-1', explanation: 'Need 6 flowers but only 5 exist, so impossible (-1).' },
  ],
  constraints: ['1 <= bloomDay.length <= 10^5', '1 <= m, k'],
  intuition: ['Contiguous runs of bloomed flowers reset to 0 whenever an unbloomed flower is encountered.'],
  keyTakeaways: ['Check m * k > n using 64-bit math to prevent overflow.'],
  edgeCases: [{ label: 'Insufficient flowers', input: 'bloomDay=[1,10,3,10,2], m=3, k=2', expected: '-1' }],
  commonMistakes: ['Not resetting consecutive count when bloomDay[i] > mid.'],
  interviewFollowUps: ['What if bouquets do not require adjacent flowers? (Just pick the (m*k)-th smallest bloomDay).'],
  defaultInput: { bloomDay: [7, 7, 7, 7, 13, 11, 12, 7], m: 2, k: 3 },
  rawDefaultInputs: { bloomDay: '7, 7, 7, 7, 13, 11, 12, 7', m: '2', k: '3' },
  inputFields: [
    { key: 'bloomDay', label: 'Bloom Days', placeholder: '7, 7, 7, 7, 13, 11, 12, 7', type: 'number-array' },
    { key: 'm', label: 'Bouquets (m)', placeholder: '2', type: 'number' },
    { key: 'k', label: 'Adjacent Size (k)', placeholder: '3', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.bloomDay ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Bloom days must be 1–12 integers.' };
    const parsed = bouquetsSchema.safeParse({ bloomDay: arr, m: Number(raw.m), k: Number(raw.k) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid bloomDay, m, or k.' };
  },
  inputSchema: bouquetsSchema,
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Days',
      tier: 'optimal',
      description: 'Binary search [min..max] day with O(n) greedy adjacency check.',
      intuition: 'Number of bouquets is monotonically non-decreasing with days.',
      pseudocode: 'binary search day mid; count consecutive <= mid runs of size k',
      timeComplexity: 'O(n log(max - min))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(log R) day probes, each scanning n flowers.',
      codeLanguage: 'typescript',
      displayCode: BOUQUETS_CODE,
      generateTrace: generateBouquetsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, m, k; if (!(cin >> n >> m >> k)) return 0;\n  vector<int> b(n); int lo = 1e9, hi = 0;\n  for (int i = 0; i < n; i++) { cin >> b[i]; lo = min(lo, b[i]); hi = max(hi, b[i]); }\n  if (1LL * m * k > n) { cout << -1; return 0; }\n  while (lo < hi) {\n    int mid = lo + (hi - lo) / 2, cnt = 0, run = 0;\n    for (int d : b) { if (d <= mid) { if (++run == k) { cnt++; run = 0; } } else run = 0; }\n    if (cnt >= m) hi = mid; else lo = mid + 1;\n  }\n  cout << lo;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, m, k = data[0], data[1], data[2]\nb = data[3:3+n]\nif m * k > n:\n    print(-1)\nelse:\n    lo, hi = min(b), max(b)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        cnt = run = 0\n        for d in b:\n            if d <= mid:\n                run += 1\n                if run == k:\n                    cnt += 1\n                    run = 0\n            else:\n                run = 0\n        if cnt >= m:\n            hi = mid\n        else:\n            lo = mid + 1\n    print(lo)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint minDays(vector<int>& bloomDay, int m, int k) {\n  // TODO\n  return -1;\n}`,
    python: `def min_days(bloom_day: list[int], m: int, k: int) -> int:\n    # TODO\n    return -1`,
    typescript: BOUQUETS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard Case', inputSummary: '8 2 3\n7 7 7 7 13 11 12 7', expectedOutput: '12' },
    { id: 'tc-2', label: 'Impossible Case', inputSummary: '5 3 2\n1 10 3 10 2', expectedOutput: '-1' },
  ],
};
