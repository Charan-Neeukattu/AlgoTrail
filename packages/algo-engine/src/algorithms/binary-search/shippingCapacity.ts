import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const shipSchema = z.object({
  weights: z.array(z.number().int().min(1).max(100)).min(1).max(10),
  days: z.number().int().min(1).max(20),
});

type ShipInput = z.infer<typeof shipSchema>;

const SHIP_CODE = `function shipWithinDays(weights: number[], days: number): number {
  let low = Math.max(...weights);
  let high = weights.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let need = 1, load = 0;
    for (const w of weights) {
      if (load + w > mid) { need++; load = 0; }
      load += w;
    }
    if (need <= days) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateShipTrace({ weights, days }: ShipInput): VisualizationTrace {
  const items = weights.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = Math.max(...weights);
  let high = weights.reduce((a, b) => a + b, 0);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 2, python: 2, typescript: 3 },
      explanation: `Search ship capacity in [${low} .. ${high}] to ship all packages in <= ${days} days.`,
      variables: { low, high, days },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let need = 1;
    let load = 0;
    for (const w of weights) {
      if (load + w > mid) {
        need++;
        load = 0;
      }
      load += w;
    }
    const ok = need <= days;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 11,
      lineNumbers: { cpp: ok ? 12 : 13, python: ok ? 12 : 14, typescript: 11 },
      explanation: `Capacity ${mid}: requires ${need} day(s) (limit=${days}) → ${ok ? 'feasible (high=mid)' : 'insufficient (low=mid+1)'}.`,
      variables: { low, high, capacityMid: mid, daysNeeded: need, limitDays: days },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: items.map((x) => x.id) } : { comparing: items.map((x) => x.id) },
    });
    if (ok) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 15, python: 15, typescript: 14 },
    explanation: `Minimum required ship capacity is ${low}.`,
    variables: { minCapacity: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Capacity = ${low}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'shipping-capacity', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const shippingCapacityAlgorithm: AlgorithmDefinition<ShipInput> = {
  id: 'shipping-capacity',
  slug: 'capacity-to-ship-packages',
  title: 'Ship Packages Within D Days',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answer',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Binary Search', 'Greedy Partitioning'],
  shortDescription: 'Find the minimum ship weight capacity to deliver ordered packages within D days.',
  problemStatement: 'Packages on a conveyor belt have weights[i] and must be shipped in order within D days. Return the least weight capacity of the ship that completes delivery within D days.',
  inputFormat: 'Positive integer array weights and integer days >= 1.',
  outputFormat: 'Minimum ship capacity.',
  visualExplanation: 'The lower bound is max(weights) and upper bound is sum(weights). A greedy linear scan counts days needed for each candidate capacity.',
  examples: [
    { input: 'weights = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days = 5', output: '15', explanation: 'Capacity 15 ships in 5 days.' },
    { input: 'weights = [3, 2, 2, 4, 1, 4], days = 3', output: '6', explanation: 'Ship [3,2], [2,4], and [1,4] across 3 days with capacity 6.' },
  ],
  constraints: ['1 <= weights.length <= 10', '1 <= days <= 20'],
  intuition: ['Same monotonic predicate structure as Book Allocation and Split Array Largest Sum.'],
  keyTakeaways: ['Search space [max(weights), sum(weights)] with greedy O(n) feasibility check.'],
  edgeCases: [{ label: '1 day', input: 'weights=[3,2,2,4], days=1', expected: '11' }],
  commonMistakes: ['Setting `low = 1` instead of `max(weights)` (a single package heavier than capacity can never be shipped).'],
  interviewFollowUps: ['How is this problem mathematically equivalent to Split Array Largest Sum?'],
  defaultInput: { weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], days: 5 },
  rawDefaultInputs: { weights: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', days: '5' },
  inputFields: [
    { key: 'weights', label: 'Package Weights', placeholder: '1, 2, 3, 4, 5, 6, 7, 8, 9, 10', type: 'number-array' },
    { key: 'days', label: 'Days (D)', placeholder: '5', type: 'number' },
  ],
  inputSchema: shipSchema,
  parseRawInputs: (raw) => {
    const weights = parseNumberArray(raw.weights ?? '', 1, 10);
    const days = Number(raw.days?.trim());
    if (!weights) return { success: false, error: 'Weights must be 1–10 positive integers.' };
    if (Number.isNaN(days)) return { success: false, error: 'Days must be an integer.' };
    const parsed = shipSchema.safeParse({ weights, days });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Capacity (Optimal)',
      tier: 'optimal',
      description: 'Binary searches [max(weights), sum(weights)] using greedy day counting.',
      intuition: 'Higher capacity never increases the number of days needed.',
      pseudocode: `low = max(weights), high = sum(weights)\nwhile low < high:\n  mid = (low + high) / 2\n  if daysNeeded(mid) <= days: high = mid\n  else: low = mid + 1\nreturn low`,
      timeComplexity: 'O(n log S)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'S = sum(weights) - max(weights).',
      codeLanguage: 'typescript',
      displayCode: SHIP_CODE,
      generateTrace: generateShipTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int shipWithinDays(const vector<int>& weights, int days) {
    int low = *max_element(weights.begin(), weights.end());
    int high = 0;
    for (int w : weights) high += w;
    while (low < high) {
        int mid = low + (high - low) / 2;
        int need = 1, load = 0;
        for (int w : weights) {
            if (load + w > mid) { ++need; load = 0; }
            load += w;
        }
        if (need <= days) high = mid;
        else low = mid + 1;
    }
    return low;
}`,
    python: `def ship_within_days(weights: list[int], days: int) -> int:
    low, high = max(weights), sum(weights)
    while low < high:
        mid = low + (high - low) // 2
        need, load = 1, 0
        for w in weights:
            if load + w > mid:
                need += 1
                load = 0
            load += w
        if need <= days:
            high = mid
        else:
            low = mid + 1
    return low`,
  },
  starterCode: {
    cpp: `int shipWithinDays(vector<int>& weights, int days) {\n    return 0;\n}`,
    python: `def ship_within_days(weights: list[int], days: int) -> int:\n    return 0`,
    typescript: `function shipWithinDays(weights: number[], days: number): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'weights=[1..10], days=5', expectedOutput: '15' },
    { id: 'tc-2', label: 'Three Days', inputSummary: 'weights=[3,2,2,4,1,4], days=3', expectedOutput: '6' },
  ],
};
