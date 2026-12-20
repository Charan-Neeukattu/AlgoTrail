import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const stockSchema = z.object({
  prices: z.array(z.number().int().min(0).max(1000)).min(1).max(12),
});

type StockInput = z.infer<typeof stockSchema>;

const STOCK_CODE = `function maxProfit(prices: number[]): number {
  let minPrice = prices[0], best = 0;
  for (let i = 1; i < prices.length; i++) {
    best = Math.max(best, prices[i] - minPrice);
    minPrice = Math.min(minPrice, prices[i]);
  }
  return best;
}`;

function generateStockTrace({ prices }: StockInput): VisualizationTrace {
  const items = prices.map((value, index) => ({ id: `a-${index}`, index, value }));
  let minPrice = prices[0]!;
  let best = 0;
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 6, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Initialize minPrice = prices[0] = ${minPrice}, best = 0.`,
      variables: { minPrice, best },
      visualState: { kind: 'array', items, pointers: [{ name: 'min', index: 0, color: 'blue' }] },
      highlights: { active: ['a-0'] },
    },
  ];

  for (let i = 1; i < prices.length; i++) {
    const p = prices[i]!;
    const profit = p - minPrice;
    if (profit > best) best = profit;
    if (p < minPrice) minPrice = p;
    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 7, python: 5, typescript: 4 },
      eventType: 'compare',
      explanation: `Day ${i} (price=${p}): profit=${profit}, best=${best}, minPrice=${minPrice}.`,
      variables: { day: i, price: p, profit, best, minPrice },
      visualState: { kind: 'array', items, pointers: [{ name: 'day', index: i, color: 'cyan' }] },
      highlights: profit === best && profit > 0 ? { done: [`a-${i}`] } : { comparing: [`a-${i}`] },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 8, python: 7, typescript: 7 },
    eventType: 'complete',
    explanation: `Maximum single-transaction profit = ${best}.`,
    variables: { maxProfit: best },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Max Profit = ${best}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'best-time-buy-sell-stock', approachId: 'greedy-prefix-min', frames, finalResult: String(best) };
}

export const bestTimeStockAlgorithm: AlgorithmDefinition<StockInput> = {
  id: 'best-time-buy-sell-stock',
  slug: 'best-time-buy-sell-stock',
  title: 'Best Time to Buy & Sell Stock',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Prefix & Profit Optimization',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Maximum Subarray (Kadane\'s)'],
  shortDescription: 'Maximize single-transaction stock profit by tracking the minimum prefix buy price.',
  problemStatement: 'Given prices[i] for day i, choose a single day to buy and a future day to sell to maximize profit. Return 0 if no profit is possible.',
  inputFormat: 'Non-negative integer array prices.',
  outputFormat: 'Maximum profit.',
  visualExplanation: 'If you sell on day i, the best buy day is always the minimum price seen in [0..i-1].',
  examples: [
    { input: 'prices=[7, 1, 5, 3, 6, 4]', output: '5', explanation: 'Buy at 1 (day 1), sell at 6 (day 4) -> profit 5.' },
    { input: 'prices=[7, 6, 4, 3, 1]', output: '0', explanation: 'Prices strictly decline, so maximum profit is 0.' },
  ],
  constraints: ['1 <= n <= 10^5'],
  intuition: ['Equivalent to Kadane’s algorithm on daily price differences.'],
  keyTakeaways: ['O(n) time and O(1) space.'],
  edgeCases: [{ label: 'Strictly decreasing', input: 'prices=[7, 6, 4, 3, 1]', expected: '0' }],
  commonMistakes: ['Selling before buying (taking global max - global min).'],
  interviewFollowUps: ['How does the problem change if unlimited transactions are allowed?'],
  defaultInput: { prices: [7, 1, 5, 3, 6, 4] },
  rawDefaultInputs: { prices: '7, 1, 5, 3, 6, 4' },
  inputFields: [{ key: 'prices', label: 'Daily Prices', placeholder: '7, 1, 5, 3, 6, 4', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.prices ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Provide 1–12 prices.' };
    const parsed = stockSchema.safeParse({ prices: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid prices.' };
  },
  inputSchema: stockSchema,
  approaches: [
    {
      id: 'greedy-prefix-min',
      name: 'Prefix Minimum Tracking',
      tier: 'optimal',
      description: 'Track lowest price so far and best sell profit.',
      intuition: 'Best profit ending today is price[i] - minPrefixPrice.',
      pseudocode: 'for p in prices: best=max(best, p-minP); minP=min(minP, p)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single linear scan.',
      codeLanguage: 'typescript',
      displayCode: STOCK_CODE,
      generateTrace: generateStockTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  int minP = 1e9, best = 0;\n  for (int i = 0; i < n; i++) { int p; cin >> p; best = max(best, p - minP); minP = min(minP, p); }\n  cout << best;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\nmin_p, best = float('inf'), 0\nfor p in data[1:1+n]:\n    best = max(best, p - min_p)\n    min_p = min(min_p, p)\nprint(best)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint maxProfit(vector<int>& prices) { return 0; }`,
    python: `def max_profit(prices: list[int]) -> int:\n    return 0`,
    typescript: STOCK_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard Profit', inputSummary: '6\n7 1 5 3 6 4', expectedOutput: '5' },
    { id: 'tc-2', label: 'Decreasing Prices', inputSummary: '5\n7 6 4 3 1', expectedOutput: '0' },
  ],
};
