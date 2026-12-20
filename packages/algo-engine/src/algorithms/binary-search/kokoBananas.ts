import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const kokoSchema = z.object({
  piles: z.array(z.number().int().min(1).max(100)).min(1).max(10),
  h: z.number().int().min(1).max(100),
});

type KokoInput = z.infer<typeof kokoSchema>;

const KOKO_CODE = `function minEatingSpeed(piles: number[], h: number): number {
  let low = 1, high = Math.max(...piles);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / mid);
    if (hours <= h) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateKokoTrace({ piles, h }: KokoInput): VisualizationTrace {
  const items = piles.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = 1;
  let high = Math.max(...piles);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Search eating speed k in [1 .. ${high}] so total hours <= ${h}.`,
      variables: { low, high, h },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let hours = 0;
    for (const p of piles) hours += Math.ceil(p / mid);
    const feasible = hours <= h;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 7,
      lineNumbers: { cpp: 7, python: 6, typescript: 7 },
      explanation: `Test speed k = ${mid}: requires ${hours} hours (limit h=${h}) → ${feasible ? 'feasible, try smaller (high=mid)' : 'too slow, increase speed (low=mid+1)'}.`,
      variables: { low, high, speedMid: mid, hoursNeeded: hours, limitH: h, feasible },
      condition: { expression: `${hours} <= ${h}`, result: feasible },
      calculation: `sum(ceil(pile / ${mid})) = ${hours}`,
      visualState: { kind: 'array', items, pointers: [] },
      highlights: feasible ? { done: items.map((x) => x.id) } : { comparing: items.map((x) => x.id) },
    });

    if (feasible) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 10, python: 10, typescript: 10 },
    explanation: `Minimum feasible eating speed is k = ${low}.`,
    variables: { minSpeed: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Speed = ${low}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'koko-eating-bananas', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const kokoBananasAlgorithm: AlgorithmDefinition<KokoInput> = {
  id: 'koko-eating-bananas',
  slug: 'koko-eating-bananas',
  title: 'Koko Eating Bananas',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answer',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search', 'Lower Bound'],
  shortDescription: 'Find the minimum hourly eating speed to finish all banana piles within h hours.',
  problemStatement: 'Given piles[i] bananas in each pile and h total hours, find the minimum integer eating speed k (bananas/hour) such that all piles are finished within h hours (at most one pile per hour).',
  inputFormat: 'Positive integer array piles and integer h >= piles.length.',
  outputFormat: 'Minimum integer speed k.',
  visualExplanation: 'Binary search operates over the answer space [1..max(piles)]; higher speed monotonically decreases total hours needed.',
  examples: [
    { input: 'piles = [3, 6, 7, 11], h = 8', output: '4', explanation: 'At k = 4: ceil(3/4) + ceil(6/4) + ceil(7/4) + ceil(11/4) = 1 + 2 + 2 + 3 = 8 hours.' },
    { input: 'piles = [30, 11, 23, 4, 20], h = 5', output: '30', explanation: 'Since h equals the number of piles (5), Koko must finish each pile in 1 hour, so k = max(piles) = 30.' },
  ],
  constraints: ['1 <= piles.length <= 10', 'piles.length <= h <= 100'],
  intuition: ['Total hours is a monotonically non-increasing function of speed k, enabling binary search on k.'],
  keyTakeaways: ['Template pattern for all "minimize maximum / find min feasible rate" problems.'],
  edgeCases: [{ label: 'h == piles.length', input: 'piles=[3,6,7], h=3', expected: '7' }],
  commonMistakes: ['Integer division `p / mid` instead of ceiling `(p + mid - 1) / mid` in C++.'],
  interviewFollowUps: ['What if h < piles.length? (Impossible because you cannot split an hour across piles).'],
  defaultInput: { piles: [3, 6, 7, 11], h: 8 },
  rawDefaultInputs: { piles: '3, 6, 7, 11', h: '8' },
  inputFields: [
    { key: 'piles', label: 'Piles (comma-separated)', placeholder: '3, 6, 7, 11', type: 'number-array' },
    { key: 'h', label: 'Hours (h)', placeholder: '8', type: 'number' },
  ],
  inputSchema: kokoSchema,
  parseRawInputs: (raw) => {
    const piles = parseNumberArray(raw.piles ?? '', 1, 10);
    const h = Number(raw.h?.trim());
    if (!piles) return { success: false, error: 'Piles must be 1–10 positive integers.' };
    if (Number.isNaN(h)) return { success: false, error: 'h must be an integer.' };
    const parsed = kokoSchema.safeParse({ piles, h });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    if (parsed.data.h < parsed.data.piles.length) {
      return { success: false, error: 'h must be >= number of piles.' };
    }
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Speed (Optimal)',
      tier: 'optimal',
      description: 'Binary searches speed k in [1, max(piles)] and checks feasibility in O(n).',
      intuition: 'Monotonic feasibility predicate hours(k) <= h.',
      pseudocode: `low = 1, high = max(piles)\nwhile low < high:\n  mid = (low + high) / 2\n  if sum(ceil(p / mid)) <= h: high = mid\n  else: low = mid + 1\nreturn low`,
      timeComplexity: 'O(n log M)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'M = max(piles); O(n) check per binary search step.',
      codeLanguage: 'typescript',
      displayCode: KOKO_CODE,
      generateTrace: generateKokoTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int minEatingSpeed(const vector<int>& piles, int h) {
    int low = 1, high = *max_element(piles.begin(), piles.end());
    while (low < high) {
        int mid = low + (high - low) / 2;
        long long hours = 0;
        for (int p : piles) hours += (p + mid - 1) / mid;
        if (hours <= h) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    python: `def min_eating_speed(piles: list[int], h: int) -> int:
    low, high = 1, max(piles)
    while low < high:
        mid = low + (high - low) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            high = mid
        else:
            low = mid + 1
    return low`,
  },
  starterCode: {
    cpp: `int minEatingSpeed(vector<int>& piles, int h) {\n    return 1;\n}`,
    python: `def min_eating_speed(piles: list[int], h: int) -> int:\n    return 1`,
    typescript: `function minEatingSpeed(piles: number[], h: number): number {\n  return 1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'piles=[3,6,7,11], h=8', expectedOutput: '4' },
    { id: 'tc-2', label: 'Tight Deadline', inputSummary: 'piles=[30,11,23,4,20], h=5', expectedOutput: '30' },
  ],
};
