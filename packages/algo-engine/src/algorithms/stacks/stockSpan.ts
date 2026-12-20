import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const spanSchema = z.object({
  prices: z.array(z.number().int().min(1).max(999)).min(1).max(12),
});

type SpanInput = z.infer<typeof spanSchema>;

const SPAN_CODE = `function stockSpan(prices: number[]): number[] {
  const spans = new Array(prices.length).fill(1);
  const stack: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    while (stack.length && prices[stack[stack.length - 1]] <= prices[i]) {
      stack.pop();
    }
    spans[i] = stack.length ? i - stack[stack.length - 1] : i + 1;
    stack.push(i);
  }
  return spans;
}`;

function generateSpanTrace({ prices }: SpanInput): VisualizationTrace {
  const spans = new Array<number>(prices.length).fill(1);
  const stack: number[] = [];
  const frames: StepFrame[] = [];
  const toItems = () => prices.map((p, idx) => ({ id: `a-${idx}`, index: idx, value: `${p} (s=${spans[idx]})` }));

  for (let i = 0; i < prices.length; i++) {
    while (stack.length > 0 && prices[stack[stack.length - 1]!]! <= prices[i]!) {
      stack.pop();
    }
    spans[i] = stack.length > 0 ? i - stack[stack.length - 1]! : i + 1;
    stack.push(i);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 5, python: 7, typescript: 8 },
      explanation: `Day ${i} (price=${prices[i]}): span = ${spans[i]}. Stack indices: [${stack.join(',')}].`,
      variables: { day: i, price: prices[i]!, span: spans[i]!, stack: `[${stack.join(',')}]` },
      visualState: { kind: 'array', items: toItems(), pointers: [{ name: 'day', index: i, color: 'cyan' }] },
      highlights: { updated: [`a-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 8, python: 9, typescript: 11 },
    explanation: `Stock spans: [${spans.join(', ')}].`,
    variables: { spans: `[${spans.join(', ')}]` },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${spans.join(', ')}]` },
    highlights: { solutionPath: spans.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'stock-span', approachId: 'monotonic-stack', frames, finalResult: `[${spans.join(', ')}]` };
}

export const stockSpanAlgorithm: AlgorithmDefinition<SpanInput> = {
  id: 'stock-span',
  slug: 'online-stock-span',
  title: 'Stock Span Problem',
  topic: 'stacks-queues',
  topicLabel: 'Stacks & Queues',
  subtopic: 'Previous Greater Element',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Next Greater Element'],
  shortDescription: 'Compute consecutive days with price <= today using a monotonic decreasing stack.',
  problemStatement: 'For each day i with price prices[i], compute the span: the maximum number of consecutive days (ending at i) where the stock price was <= prices[i].',
  inputFormat: 'Positive integer array prices.',
  outputFormat: 'Array of daily spans.',
  visualExplanation: 'Popping all days with price <= prices[i] leaves the previous strictly greater day on top of the stack; span is `i - prevGreaterIdx`.',
  examples: [
    { input: 'prices = [100, 80, 60, 70, 60, 75, 85]', output: '[1, 1, 1, 2, 1, 4, 6]', explanation: 'On day 6 (85), 6 consecutive days had price <= 85.' },
    { input: 'prices = [10, 20, 30]', output: '[1, 2, 3]', explanation: 'Strictly increasing prices span all preceding days.' },
  ],
  constraints: ['1 <= prices.length <= 12'],
  intuition: ['Finding the previous strictly greater price gives the span in O(1) per day amortized.'],
  keyTakeaways: ['O(n) total time across all days.'],
  edgeCases: [{ label: 'Strictly increasing', input: '[10, 20, 30]', expected: '[1, 2, 3]' }],
  commonMistakes: ['Using `<` instead of `<=` when popping (equal prices count toward the span).'],
  interviewFollowUps: ['How do you adapt this for an online stream via `next(price)`?'],
  defaultInput: { prices: [100, 80, 60, 70, 60, 75, 85] },
  rawDefaultInputs: { prices: '100, 80, 60, 70, 60, 75, 85' },
  inputFields: [{ key: 'prices', label: 'Daily Prices', placeholder: '100, 80, 60, 70, 60, 75, 85', type: 'number-array' }],
  inputSchema: spanSchema,
  parseRawInputs: (raw) => {
    const prices = parseNumberArray(raw.prices ?? '', 1, 12);
    if (!prices) return { success: false, error: 'Provide 1–12 positive integers.' };
    return { success: true, data: { prices } };
  },
  approaches: [
    {
      id: 'monotonic-stack',
      name: 'Monotonic Decreasing Stack (Optimal)',
      tier: 'optimal',
      description: 'Tracks indices of previous strictly greater prices.',
      intuition: 'Previous greater index determines span directly.',
      pseudocode: `for i in 0..n-1:\n  while st and prices[st.top()] <= prices[i]: st.pop()\n  span[i] = i - st.top() if st else i + 1\n  st.push(i)`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Each day pushed/popped once.',
      codeLanguage: 'typescript',
      displayCode: SPAN_CODE,
      generateTrace: generateSpanTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> stockSpan(const vector<int>& prices) {
    vector<int> spans(prices.size(), 1), st;
    for (int i = 0; i < static_cast<int>(prices.size()); ++i) {
        while (!st.empty() && prices[st.back()] <= prices[i]) st.pop_back();
        spans[i] = st.empty() ? (i + 1) : (i - st.back());
        st.push_back(i);
    }
    return spans;
}`,
    python: `def stock_span(prices: list[int]) -> list[int]:
    spans = [1] * len(prices)
    st: list[int] = []
    for i, p in enumerate(prices):
        while st and prices[st[-1]] <= p:
            st.pop()
        spans[i] = (i + 1) if not st else (i - st[-1])
        st.append(i)
    return spans`,
  },
  starterCode: {
    cpp: `vector<int> stockSpan(vector<int>& prices) {\n    return {};\n}`,
    python: `def stock_span(prices: list[int]) -> list[int]:\n    return []`,
    typescript: `function stockSpan(prices: number[]): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[100,80,60,70,60,75,85]', expectedOutput: '[1, 1, 1, 2, 1, 4, 6]' },
    { id: 'tc-2', label: 'Increasing', inputSummary: '[10,20,30]', expectedOutput: '[1, 2, 3]' },
  ],
};
