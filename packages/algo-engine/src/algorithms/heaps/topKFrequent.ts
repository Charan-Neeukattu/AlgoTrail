import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const topKSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(12),
  k: z.number().int().min(1).max(6),
});

type TopKInput = z.infer<typeof topKSchema>;

const TOPK_CODE = `function topKFrequent(nums: number[], k: number): number[] {
  const freq = new Map<number, number>();
  for (const x of nums) freq.set(x, (freq.get(x) ?? 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([val]) => val);
}`;

function generateTopKTrace({ nums, k }: TopKInput): VisualizationTrace {
  const freq = new Map<number, number>();
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 4 },
      eventType: 'init',
      explanation: `Initialize frequency map for [${nums.join(', ')}] with k=${k}.`,
      variables: { n: nums.length, k },
      visualState: {
        kind: 'array',
        items: nums.map((v, i) => ({ id: `n-${i}`, index: i, value: v })),
        pointers: [],
      },
      highlights: {},
    },
  ];
  nums.forEach((x, idx) => {
    freq.set(x, (freq.get(x) ?? 0) + 1);
    const entriesNow = Array.from(freq.entries());
    frames.push({
      stepIndex: frames.length,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 4 },
      eventType: 'update',
      explanation: `Read nums[${idx}]=${x}: freq[${x}] becomes ${freq.get(x)}.`,
      variables: { idx, val: x, count: freq.get(x)! },
      visualState: {
        kind: 'array',
        items: entriesNow.map(([val, cnt], i) => ({ id: `f-${i}`, index: i, value: `${val}(×${cnt})` })),
        pointers: [{ name: 'i', index: entriesNow.findIndex(([v]) => v === x), color: 'blue' }],
      },
      highlights: {},
    });
  });
  const entries = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]);
  const effK = Math.min(k, entries.length);
  const top = entries.slice(0, effK).map(([v]) => v);
  const items = entries.map(([val, cnt], idx) => ({ id: `f-${idx}`, index: idx, value: `${val}(×${cnt})` }));
  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 12, python: 5 },
    eventType: 'complete',
    explanation: `Top ${effK} most frequent elements: [${top.join(', ')}].`,
    variables: { result: `[${top.join(', ')}]` },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Top ${effK}: [${top.join(', ')}]` },
    highlights: { solutionPath: Array.from({ length: effK }, (_, idx) => `f-${idx}`) },
  });

  return { algorithmId: 'top-k-frequent', approachId: 'freq-heap', frames, finalResult: `[${top.join(', ')}]` };
}

export const topKFrequentAlgorithm: AlgorithmDefinition<TopKInput> = {
  id: 'top-k-frequent',
  slug: 'top-k-frequent-elements',
  title: 'Top K Frequent Elements',
  topic: 'heaps',
  topicLabel: 'Heaps & Priority Queues',
  subtopic: 'Frequency + Heap',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Kth Largest Element', 'Hash Maps'],
  shortDescription: 'Return the k most frequent elements in an array.',
  problemStatement: 'Given an integer array nums and an integer k, return the k most frequent elements.',
  inputFormat: 'Integer array nums and integer k.',
  outputFormat: 'k most frequent values.',
  visualExplanation: 'Count occurrences in a hash map, then extract the top k entries via a size-k min-heap or bucket sort.',
  examples: [
    { input: 'nums = [1,1,1,2,2,3], k = 2', output: '[1, 2]', explanation: '1 appears 3 times, 2 appears 2 times.' },
    { input: 'nums = [5,5,5], k = 1', output: '[5]', explanation: '5 is the sole most frequent value.' },
  ],
  constraints: ['1 <= nums.length <= 12', '1 <= k <= unique elements'],
  intuition: ['Frequency counting followed by a min-heap of size k runs in O(n log k).'],
  keyTakeaways: ['Bucket sort by frequency even achieves O(n) worst-case time.'],
  edgeCases: [{ label: 'Single unique', input: 'nums=[5,5,5], k=1', expected: '[5]' }],
  commonMistakes: ['Sorting the entire n-element array instead of the u unique entries.'],
  interviewFollowUps: ['How does bucket sort achieve O(n) time without a heap?'],
  defaultInput: { nums: [1, 1, 1, 2, 2, 3], k: 2 },
  rawDefaultInputs: { nums: '1, 1, 1, 2, 2, 3', k: '2' },
  inputFields: [
    { key: 'nums', label: 'Array', placeholder: '1, 1, 1, 2, 2, 3', type: 'number-array' },
    { key: 'k', label: 'k', placeholder: '2', type: 'number' },
  ],
  inputSchema: topKSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    const k = Number(raw.k?.trim());
    if (!nums) return { success: false, error: 'Provide 1–12 integers.' };
    if (Number.isNaN(k) || k < 1) return { success: false, error: 'k must be >= 1.' };
    return { success: true, data: { nums, k } };
  },
  approaches: [
    {
      id: 'freq-heap',
      name: 'Hash Map + Min-Heap (Optimal)',
      tier: 'optimal',
      description: 'Counts frequencies then keeps top k via min-heap.',
      intuition: 'Same size-k min-heap pattern keyed by frequency.',
      pseudocode: `freq = Counter(nums)\npq = MinHeap()\nfor val, cnt in freq: pq.push((cnt, val)); if len(pq) > k: pq.pop()`,
      timeComplexity: 'O(n log k)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Frequency map stores up to n entries.',
      codeLanguage: 'typescript',
      displayCode: TOPK_CODE,
      generateTrace: generateTopKTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> topKFrequent(const vector<int>& nums, int k) {
    unordered_map<int, int> freq;
    for (int x : nums) ++freq[x];
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
    for (auto& [val, cnt] : freq) {
        pq.push({cnt, val});
        if (static_cast<int>(pq.size()) > k) pq.pop();
    }
    vector<int> res;
    while (!pq.empty()) { res.push_back(pq.top().second); pq.pop(); }
    reverse(res.begin(), res.end());
    return res;
}`,
    python: `from collections import Counter
import heapq
def top_k_frequent(nums: list[int], k: int) -> list[int]:
    freq = Counter(nums)
    return [val for val, _ in heapq.nlargest(k, freq.items(), key=lambda x: x[1])]`,
  },
  starterCode: {
    cpp: `vector<int> topKFrequent(vector<int>& nums, int k) {\n    return {};\n}`,
    python: `def top_k_frequent(nums: list[int], k: int) -> list[int]:\n    return []`,
    typescript: `function topKFrequent(nums: number[], k: number): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'nums=[1,1,1,2,2,3], k=2', expectedOutput: '[1, 2]' },
    { id: 'tc-2', label: 'Single Unique', inputSummary: 'nums=[5,5,5], k=1', expectedOutput: '[5]' },
  ],
};
