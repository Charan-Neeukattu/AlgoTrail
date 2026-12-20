import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const kthLargeSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(12),
  k: z.number().int().min(1).max(12),
});

type KthLargeInput = z.infer<typeof kthLargeSchema>;

const KTH_LARGE_CODE = `function findKthLargest(nums: number[], k: number): number {
  const minHeap: number[] = [];
  for (const x of nums) {
    minHeap.push(x);
    minHeap.sort((a, b) => a - b);
    if (minHeap.length > k) minHeap.shift();
  }
  return minHeap[0];
}`;

function generateKthLargeTrace({ nums, k }: KthLargeInput): VisualizationTrace {
  const effK = Math.min(k, nums.length);
  const heap: number[] = [];
  const frames: StepFrame[] = [];
  const toItems = () => heap.map((v, idx) => ({ id: `h-${idx}`, index: idx, value: v }));

  for (let i = 0; i < nums.length; i++) {
    heap.push(nums[i]!);
    heap.sort((a, b) => a - b);
    if (heap.length > effK) heap.shift();
    frames.push({
      stepIndex: frames.length,
      lineNumber: 6,
      lineNumbers: { cpp: 5, python: 6, typescript: 6 },
      explanation: `Process ${nums[i]}: min-heap of size <= ${effK} is [${heap.join(', ')}] (top = ${heap[0]}).`,
      variables: { i, x: nums[i]!, heapTop: heap[0]!, heapSize: heap.length },
      visualState: { kind: 'array', items: toItems(), pointers: [{ name: 'min', index: 0, color: 'cyan' }] },
      highlights: { active: ['h-0'] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 8,
    lineNumbers: { cpp: 7, python: 8, typescript: 8 },
    explanation: `${effK}-th largest element is heap top = ${heap[0]}.`,
    variables: { result: heap[0]! },
    visualState: { kind: 'array', items: toItems(), pointers: [{ name: 'ans', index: 0, color: 'emerald' }], resultSummary: `${effK}-th Largest = ${heap[0]}` },
    highlights: { solutionPath: ['h-0'] },
  });

  return { algorithmId: 'kth-largest-element', approachId: 'min-heap', frames, finalResult: String(heap[0]) };
}

export const kthLargestAlgorithm: AlgorithmDefinition<KthLargeInput> = {
  id: 'kth-largest-element',
  slug: 'kth-largest-element',
  title: 'Kth Largest Element (Min-Heap)',
  topic: 'heaps',
  topicLabel: 'Heaps & Priority Queues',
  subtopic: 'Top-K Min-Heap',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Heaps'],
  shortDescription: 'Find the k-th largest element in an unsorted array using a min-heap of size k.',
  problemStatement: 'Given an integer array nums and an integer k, return the k-th largest element in the array.',
  inputFormat: 'Integer array nums and integer k (1 <= k <= n).',
  outputFormat: 'The k-th largest integer.',
  visualExplanation: 'Maintaining a min-heap of size k evicts the smallest seen elements; after scanning all n items, the heap root is the k-th largest.',
  examples: [
    { input: 'nums = [3, 2, 1, 5, 6, 4], k = 2', output: '5', explanation: 'Top 2 largest are [5, 6], root of min-heap is 5.' },
    { input: 'nums = [3, 9, 1], k = 1', output: '9', explanation: 'When k = 1, the min-heap tracks the maximum element 9.' },
  ],
  constraints: ['1 <= k <= nums.length <= 12'],
  intuition: ['A min-heap of size k keeps only the k largest elements seen so far.'],
  keyTakeaways: ['O(n log k) time and O(k) space — beats sorting when k << n.'],
  edgeCases: [{ label: 'k = 1 (max)', input: 'nums=[3,9,1], k=1', expected: '9' }],
  commonMistakes: ['Using a max-heap of size n (uses O(n) space instead of O(k)).'],
  interviewFollowUps: ['How does Quickselect achieve O(n) average time?'],
  defaultInput: { nums: [3, 2, 1, 5, 6, 4], k: 2 },
  rawDefaultInputs: { nums: '3, 2, 1, 5, 6, 4', k: '2' },
  inputFields: [
    { key: 'nums', label: 'Array', placeholder: '3, 2, 1, 5, 6, 4', type: 'number-array' },
    { key: 'k', label: 'k', placeholder: '2', type: 'number' },
  ],
  inputSchema: kthLargeSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    const k = Number(raw.k?.trim());
    if (!nums) return { success: false, error: 'Provide 1–12 integers.' };
    if (Number.isNaN(k) || k < 1 || k > nums.length) return { success: false, error: `k must be 1..${nums.length}.` };
    return { success: true, data: { nums, k } };
  },
  approaches: [
    {
      id: 'min-heap',
      name: 'Size-K Min-Heap (Optimal)',
      tier: 'optimal',
      description: 'Maintains the k largest elements in a min-heap.',
      intuition: 'Smallest of the top k sits at the root.',
      pseudocode: `pq = MinHeap()\nfor x in nums:\n  pq.push(x)\n  if pq.size() > k: pq.pop()\nreturn pq.top()`,
      timeComplexity: 'O(n log k)',
      spaceComplexity: 'O(k)',
      complexityExplanation: 'Heap size capped at k.',
      codeLanguage: 'typescript',
      displayCode: KTH_LARGE_CODE,
      generateTrace: generateKthLargeTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int findKthLargest(const vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x : nums) {
        pq.push(x);
        if (static_cast<int>(pq.size()) > k) pq.pop();
    }
    return pq.top();
}`,
    python: `import heapq
def find_kth_largest(nums: list[int], k: int) -> int:
    pq: list[int] = []
    for x in nums:
        heapq.heappush(pq, x)
        if len(pq) > k:
            heapq.heappop(pq)
    return pq[0]`,
  },
  starterCode: {
    cpp: `int findKthLargest(vector<int>& nums, int k) {\n    return 0;\n}`,
    python: `def find_kth_largest(nums: list[int], k: int) -> int:\n    return 0`,
    typescript: `function findKthLargest(nums: number[], k: number): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'nums=[3,2,1,5,6,4], k=2', expectedOutput: '5' },
    { id: 'tc-2', label: 'k = 1', inputSummary: 'nums=[3,9,1], k=1', expectedOutput: '9' },
  ],
};
