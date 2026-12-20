import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const histSchema = z.object({
  heights: z.array(z.number().int().min(0).max(999)).min(1).max(10),
});

type HistInput = z.infer<typeof histSchema>;

const HIST_CODE = `function largestRectangleArea(heights: number[]): number {
  const st: number[] = [];
  let maxArea = 0;
  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i];
    while (st.length && heights[st[st.length - 1]] > h) {
      const height = heights[st.pop()!];
      const width = st.length ? i - st[st.length - 1] - 1 : i;
      maxArea = Math.max(maxArea, height * width);
    }
    st.push(i);
  }
  return maxArea;
}`;

function generateHistTrace({ heights }: HistInput): VisualizationTrace {
  const items = heights.map((v, idx) => ({ id: `h-${idx}`, index: idx, value: v }));
  const st: number[] = [];
  let maxArea = 0;
  const frames: StepFrame[] = [];

  for (let i = 0; i <= heights.length; i++) {
    const h = i === heights.length ? 0 : heights[i]!;
    while (st.length > 0 && heights[st[st.length - 1]!]! > h) {
      const popped = st.pop()!;
      const height = heights[popped]!;
      const width = st.length > 0 ? i - st[st.length - 1]! - 1 : i;
      const area = height * width;
      maxArea = Math.max(maxArea, area);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 9,
        lineNumbers: { cpp: 9, python: 9, typescript: 9 },
        explanation: `Popped bar #${popped} (h=${height}), width=${width} → area=${area}, maxArea=${maxArea}.`,
        variables: { i, popped, height, width, area, maxArea },
        visualState: {
          kind: 'array',
          items,
          pointers: [{ name: 'bar', index: popped, color: 'amber' }],
        },
        highlights: { active: [`h-${popped}`] },
      });
    }
    st.push(i);
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 14, python: 12, typescript: 13 },
    explanation: `Largest rectangle area is ${maxArea}.`,
    variables: { maxArea },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Max Area = ${maxArea}` },
    highlights: {},
  });

  return { algorithmId: 'largest-rectangle-histogram', approachId: 'monotonic-stack', frames, finalResult: String(maxArea) };
}

export const largestRectangleAlgorithm: AlgorithmDefinition<HistInput> = {
  id: 'largest-rectangle-histogram',
  slug: 'largest-rectangle-in-histogram',
  title: 'Largest Rectangle in Histogram',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Monotonic Increasing Stack',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Next Greater Element', 'Stock Span'],
  shortDescription: 'Find the maximum rectangular area in a histogram in O(n) time.',
  problemStatement: 'Given an array of bar heights (each of width 1), return the area of the largest rectangle that can be formed within the histogram.',
  inputFormat: 'Non-negative integer array heights.',
  outputFormat: 'Maximum rectangle area.',
  visualExplanation: 'An increasing stack tracks left boundaries; when a shorter bar arrives at i, each popped bar computes its maximum width spanning from the new stack top to i - 1.',
  examples: [
    { input: 'heights = [2, 1, 5, 6, 2, 3]', output: '10', explanation: 'Bars 5 and 6 form a 5 × 2 = 10 rectangle.' },
    { input: 'heights = [7]', output: '7', explanation: 'Single bar of height 7 has area 7.' },
  ],
  constraints: ['1 <= heights.length <= 10'],
  intuition: ['Appending a sentinel height 0 at index n flushes all remaining bars cleanly.'],
  keyTakeaways: ['O(n) time and O(n) space.'],
  edgeCases: [{ label: 'Single bar', input: '[7]', expected: '7' }],
  commonMistakes: ['Forgetting the sentinel 0 at the end, leaving bars unpopped on the stack.'],
  interviewFollowUps: ['How does this solve Maximal Rectangle in a binary 2D matrix?'],
  defaultInput: { heights: [2, 1, 5, 6, 2, 3] },
  rawDefaultInputs: { heights: '2, 1, 5, 6, 2, 3' },
  inputFields: [{ key: 'heights', label: 'Bar Heights', placeholder: '2, 1, 5, 6, 2, 3', type: 'number-array' }],
  inputSchema: histSchema,
  parseRawInputs: (raw) => {
    const heights = parseNumberArray(raw.heights ?? '', 1, 10);
    if (!heights) return { success: false, error: 'Provide 1–10 non-negative integers.' };
    return { success: true, data: { heights } };
  },
  approaches: [
    {
      id: 'monotonic-stack',
      name: 'Monotonic Increasing Stack (Optimal)',
      tier: 'optimal',
      description: 'Computes left and right smaller boundaries in one pass.',
      intuition: 'Popping a taller bar reveals both its left and right smaller neighbors.',
      pseudocode: `for i in 0..n:\n  h = 0 if i == n else heights[i]\n  while st and heights[st.top()] > h:\n    ht = heights[st.pop()]\n    w = i - st.top() - 1 if st else i\n    ans = max(ans, ht * w)\n  st.push(i)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Single pass with sentinel flush.',
      codeLanguage: 'typescript',
      displayCode: HIST_CODE,
      generateTrace: generateHistTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int largestRectangleArea(const vector<int>& heights) {
    vector<int> st;
    int maxArea = 0, n = static_cast<int>(heights.size());
    for (int i = 0; i <= n; ++i) {
        int h = (i == n) ? 0 : heights[i];
        while (!st.empty() && heights[st.back()] > h) {
            int ht = heights[st.back()];
            st.pop_back();
            int w = st.empty() ? i : (i - st.back() - 1);
            maxArea = max(maxArea, ht * w);
        }
        st.push_back(i);
    }
    return maxArea;
}`,
    python: `def largest_rectangle_area(heights: list[int]) -> int:
    st: list[int] = []
    max_area = 0
    n = len(heights)
    for i in range(n + 1):
        h = 0 if i == n else heights[i]
        while st and heights[st[-1]] > h:
            ht = heights[st.pop()]
            w = i if not st else (i - st[-1] - 1)
            max_area = max(max_area, ht * w)
        st.append(i)
    return max_area`,
  },
  starterCode: {
    cpp: `int largestRectangleArea(vector<int>& heights) {\n    return 0;\n}`,
    python: `def largest_rectangle_area(heights: list[int]) -> int:\n    return 0`,
    typescript: `function largestRectangleArea(heights: number[]): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[2,1,5,6,2,3]', expectedOutput: '10' },
    { id: 'tc-2', label: 'Single Bar', inputSummary: '[7]', expectedOutput: '7' },
  ],
};
