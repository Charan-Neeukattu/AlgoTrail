import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const swmSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(1).max(12),
  k: z.number().int().min(1).max(12),
});

type SwmInput = z.infer<typeof swmSchema>;

const SWM_CODE = `function maxSlidingWindow(nums: number[], k: number): number[] {
  const dq: number[] = [];
  const res: number[] = [];
  for (let i = 0; i < nums.length; i++) {
    if (dq.length && dq[0] <= i - k) dq.shift();
    while (dq.length && nums[dq[dq.length - 1]] <= nums[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) res.push(nums[dq[0]]);
  }
  return res;
}`;

function generateSwmTrace({ nums, k }: SwmInput): VisualizationTrace {
  const effK = Math.min(k, nums.length);
  const items = nums.map((v, idx) => ({ id: `a-${idx}`, index: idx, value: v }));
  const dq: number[] = [];
  const res: number[] = [];
  const frames: StepFrame[] = [];

  for (let i = 0; i < nums.length; i++) {
    if (dq.length > 0 && dq[0]! <= i - effK) dq.shift();
    while (dq.length > 0 && nums[dq[dq.length - 1]!]! <= nums[i]!) dq.pop();
    dq.push(i);
    if (i >= effK - 1) res.push(nums[dq[0]!]!);

    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 8, python: 12, typescript: 8 },
      explanation: `i=${i} (val=${nums[i]}): deque=${JSON.stringify(dq)}${i >= effK - 1 ? `, window max = ${nums[dq[0]!]}` : ''}.`,
      variables: { i, deque: `[${dq.join(',')}]`, result: `[${res.join(',')}]` },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'max', index: dq[0]!, color: 'emerald' }],
        ...(i >= effK - 1 ? { range: { start: i - effK + 1, end: i, label: `Window Max = ${nums[dq[0]!]}` } } : {}),
      },
      highlights: { active: [`a-${dq[0]}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 10, python: 13, typescript: 10 },
    explanation: `Sliding window maximums: [${res.join(', ')}].`,
    variables: { result: `[${res.join(', ')}]` },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `[${res.join(', ')}]` },
    highlights: {},
  });

  return { algorithmId: 'sliding-window-maximum', approachId: 'monotonic-deque', frames, finalResult: `[${res.join(', ')}]` };
}

export const slidingWindowMaxAlgorithm: AlgorithmDefinition<SwmInput> = {
  id: 'sliding-window-maximum',
  slug: 'sliding-window-maximum',
  title: 'Sliding Window Maximum',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Monotonic Deque',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Queues', 'Sliding Window'],
  shortDescription: 'Find the maximum value in every contiguous window of size k in O(n) time.',
  problemStatement: 'Given an integer array nums and window size k, return the maximum element for each contiguous subarray of length k.',
  inputFormat: 'Integer array nums and window size k.',
  outputFormat: 'Array of window maximums.',
  visualExplanation: 'A monotonic decreasing deque stores candidate indices; front always holds the current window maximum, while expired indices (<= i - k) are evicted.',
  examples: [
    { input: 'nums=[1,3,-1,-3,5,3,6,7], k=3', output: '[3,3,5,5,6,7]', explanation: 'Deque front tracks each window maximum in O(1) amortized.' },
    { input: 'nums=[4,2,7], k=1', output: '[4,2,7]', explanation: 'Window size 1 returns each element unchanged.' },
  ],
  constraints: ['1 <= k <= nums.length <= 12'],
  intuition: ['Any smaller element before a larger element in the same window can never be the maximum again.'],
  keyTakeaways: ['O(n) time and O(k) space.'],
  edgeCases: [{ label: 'k = 1', input: 'nums=[4,2,7], k=1', expected: '[4, 2, 7]' }],
  commonMistakes: ['Evicting by value instead of index, or forgetting `dq.front() <= i - k`.'],
  interviewFollowUps: ['How does this compare to a max-heap approach O(n log n)?'],
  defaultInput: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 },
  rawDefaultInputs: { nums: '1, 3, -1, -3, 5, 3, 6, 7', k: '3' },
  inputFields: [
    { key: 'nums', label: 'Array', placeholder: '1, 3, -1, -3, 5, 3, 6, 7', type: 'number-array' },
    { key: 'k', label: 'Window Size (k)', placeholder: '3', type: 'number' },
  ],
  inputSchema: swmSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    const k = Number(raw.k?.trim());
    if (!nums) return { success: false, error: 'Provide 1–12 integers.' };
    if (Number.isNaN(k) || k < 1 || k > nums.length) return { success: false, error: `k must be 1..${nums.length}.` };
    return { success: true, data: { nums, k } };
  },
  approaches: [
    {
      id: 'monotonic-deque',
      name: 'Monotonic Decreasing Deque (Optimal)',
      tier: 'optimal',
      description: 'Maintains decreasing candidate indices inside the active window.',
      intuition: 'Front of deque is always the max of the current window.',
      pseudocode: `for i in 0..n-1:\n  if dq and dq.front() <= i - k: dq.pop_front()\n  while dq and nums[dq.back()] <= nums[i]: dq.pop_back()\n  dq.push_back(i)\n  if i >= k - 1: res.push(nums[dq.front()])`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(k)',
      complexityExplanation: 'Each index is pushed and popped at most once.',
      codeLanguage: 'typescript',
      displayCode: SWM_CODE,
      generateTrace: generateSwmTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> maxSlidingWindow(const vector<int>& nums, int k) {
    deque<int> dq;
    vector<int> res;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        if (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) res.push_back(nums[dq.front()]);
    }
    return res;
}`,
    python: `from collections import deque
def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()
    res: list[int] = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res`,
  },
  starterCode: {
    cpp: `vector<int> maxSlidingWindow(vector<int>& nums, int k) {\n    return {};\n}`,
    python: `def max_sliding_window(nums: list[int], k: int) -> list[int]:\n    return []`,
    typescript: `function maxSlidingWindow(nums: number[], k: number): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'nums=[1,3,-1,-3,5,3,6,7], k=3', expectedOutput: '[3, 3, 5, 5, 6, 7]' },
    { id: 'tc-2', label: 'k = 1', inputSummary: 'nums=[4,2,7], k=1', expectedOutput: '[4, 2, 7]' },
  ],
};
