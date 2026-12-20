import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const coinSchema = z.object({
  coins: z.array(z.number().int().min(1).max(20)).min(1).max(5),
  amount: z.number().int().min(0).max(14),
});

type CoinInput = z.infer<typeof coinSchema>;

const COIN_CODE = `function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (a - coin >= 0) {
        dp[a] = Math.min(dp[a], 1 + dp[a - coin]);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`;

function toCells(dp: number[]) {
  return dp.map((v, i) => ({
    id: `c-${i}`,
    label: `dp[${i}]`,
    value: v === Infinity ? '∞' : v,
  }));
}

function generateCoinTrace({ coins, amount }: CoinInput): VisualizationTrace {
  const dp = new Array<number>(amount + 1).fill(Infinity);
  dp[0] = 0;
  const doneIds = new Set<string>(['c-0']);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 4, python: 4, typescript: 3 },
      explanation: `Initialize dp[0] = 0 and all other amounts to ∞ (unreachable).`,
      variables: { amount, coins: coins.join(','), a: 0 },
      visualState: { kind: 'grid1d', cells: toCells(dp) },
      highlights: { done: ['c-0'], updated: ['c-0'] },
    },
  ];

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (a - coin >= 0) {
        const prev = dp[a - coin]!;
        frames.push({
          stepIndex: frames.length,
          lineNumber: 7,
          lineNumbers: { cpp: 7, python: 7, typescript: 7 },
          explanation: `Amount ${a}, coin ${coin}: check dp[${a - coin}] = ${prev === Infinity ? '∞' : prev}.`,
          variables: { a, coin, 'a-coin': a - coin, currentBest: dp[a] === Infinity ? '∞' : dp[a]! },
          visualState: { kind: 'grid1d', cells: toCells(dp) },
          highlights: { active: [`c-${a}`], comparing: [`c-${a - coin}`], done: Array.from(doneIds) },
        });
        if (prev + 1 < dp[a]!) {
          dp[a] = prev + 1;
          frames.push({
            stepIndex: frames.length,
            lineNumber: 8,
            lineNumbers: { cpp: 7, python: 8, typescript: 8 },
            explanation: `Improved dp[${a}] to ${dp[a]} using coin ${coin}.`,
            variables: { a, coin, [`dp[${a}]`]: dp[a]! },
            visualState: { kind: 'grid1d', cells: toCells(dp) },
            highlights: { updated: [`c-${a}`], done: Array.from(doneIds) },
          });
        }
      }
    }
    doneIds.add(`c-${a}`);
  }

  const ans = dp[amount] === Infinity ? -1 : dp[amount]!;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 10, python: 9, typescript: 12 },
    explanation: ans === -1 ? `Amount ${amount} cannot be formed.` : `Minimum coins for ${amount} is ${ans}.`,
    variables: { amount, result: ans },
    visualState: {
      kind: 'grid1d',
      cells: toCells(dp),
      resultSummary: ans === -1 ? 'Impossible (-1)' : `Min Coins = ${ans}`,
    },
    highlights: { done: Array.from(doneIds), solutionPath: [`c-${amount}`] },
  });

  return { algorithmId: 'coin-change', approachId: 'tabulation', frames, finalResult: String(ans) };
}

export const coinChangeAlgorithm: AlgorithmDefinition<CoinInput> = {
  id: 'coin-change',
  slug: 'minimum-coin-change',
  title: 'Minimum Coin Change',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'Unbounded Knapsack DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid1d',
  prerequisites: ['Fibonacci Sequence', '1D Arrays'],
  shortDescription: 'Find the fewest coins required to make up a target amount.',
  problemStatement:
    'Given an array of distinct positive coin denominations and a target integer amount, return the minimum number of coins needed to form that amount, or -1 if it is impossible.',
  inputFormat: 'Positive integer array coins and non-negative integer amount.',
  outputFormat: 'Minimum coin count or -1 if unreachable.',
  visualExplanation:
    'Each cell dp[a] tries subtracting every coin c <= a and taking 1 + dp[a - c], keeping the minimum.',
  examples: [
    { input: 'coins = [1, 3, 4], amount = 6', output: '2', explanation: '3 + 3 = 6 uses 2 coins (better than 4 + 1 + 1).' },
    { input: 'coins = [2], amount = 3', output: '-1', explanation: 'Cannot form 3 using only 2-unit coins.' },
  ],
  constraints: ['1 <= coins.length <= 5', '0 <= amount <= 14 (visualization limit)'],
  intuition: [
    'Greedy (always picking the largest coin) fails for denominations like [1, 3, 4] with target 6.',
    'dp[a] represents the minimum coins needed for amount a, computed from 1 + dp[a - coin].',
  ],
  keyTakeaways: ['Unbounded knapsack pattern where each denomination can be reused.'],
  edgeCases: [
    { label: 'Zero amount', input: 'coins=[1,2], amount=0', expected: '0' },
    { label: 'Unreachable', input: 'coins=[2], amount=3', expected: '-1' },
  ],
  commonMistakes: [
    'Initializing dp with INT_MAX and adding 1 without overflow guard.',
    'Assuming greedy coin selection always works.',
  ],
  interviewFollowUps: ['How would you count the number of distinct combinations instead of minimum coins?'],
  defaultInput: { coins: [1, 3, 4], amount: 6 },
  rawDefaultInputs: { coins: '1, 3, 4', amount: '6' },
  inputFields: [
    { key: 'coins', label: 'Coins (comma-separated)', placeholder: '1, 3, 4', type: 'number-array' },
    { key: 'amount', label: 'Target Amount', placeholder: '6', type: 'number' },
  ],
  inputSchema: coinSchema,
  parseRawInputs: (raw) => {
    const coins = parseNumberArray(raw.coins ?? '', 1, 5);
    const amount = Number(raw.amount?.trim());
    if (!coins) return { success: false, error: 'Coins must be 1–5 comma-separated integers.' };
    if (Number.isNaN(amount)) return { success: false, error: 'Amount must be a valid integer.' };
    const parsed = coinSchema.safeParse({ coins, amount });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'tabulation',
      name: 'Bottom-Up 1D DP',
      tier: 'optimal',
      description: 'Computes minimum coins for every amount from 1 up to target.',
      intuition: 'Build optimal coin counts for smaller amounts first.',
      pseudocode: `dp[0..amount] = INF; dp[0] = 0\nfor a from 1 to amount:\n  for coin in coins:\n    if a >= coin and dp[a-coin] != INF:\n      dp[a] = min(dp[a], 1 + dp[a-coin])`,
      timeComplexity: 'O(amount · k)',
      spaceComplexity: 'O(amount)',
      complexityExplanation: 'Iterates amount states across k coin denominations.',
      codeLanguage: 'typescript',
      displayCode: COIN_CODE,
      generateTrace: generateCoinTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int coinChange(const vector<int>& coins, int amount) {
    const int INF = amount + 1;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a) {
        for (int coin : coins) {
            if (a >= coin) dp[a] = min(dp[a], 1 + dp[a - coin]);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`,
    python: `def coin_change(coins: list[int], amount: int) -> int:
    inf = amount + 1
    dp = [inf] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for coin in coins:
            if a >= coin:
                dp[a] = min(dp[a], 1 + dp[a - coin])
    return -1 if dp[amount] > amount else dp[amount]`,
  },
  starterCode: {
    cpp: `int coinChange(vector<int>& coins, int amount) {\n    return -1;\n}`,
    python: `def coin_change(coins: list[int], amount: int) -> int:\n    return -1`,
    typescript: `function coinChange(coins: number[], amount: number): number {\n  return -1;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Non-Greedy', inputSummary: 'coins=[1,3,4], amount=6', expectedOutput: '2' },
    { id: 'tc-2', label: 'Impossible', inputSummary: 'coins=[2], amount=3', expectedOutput: '-1' },
  ],
};
