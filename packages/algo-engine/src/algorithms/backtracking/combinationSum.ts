import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const combSchema = z.object({
  candidates: z.array(z.number().int().min(1).max(20)).min(1).max(5),
  target: z.number().int().min(1).max(15),
});

type CombInput = z.infer<typeof combSchema>;

const COMB_CODE = `function combinationSum(candidates: number[], target: number): number[][] {
  const res: number[][] = [], path: number[] = [];
  function dfs(i: number, rem: number) {
    if (rem === 0) { res.push([...path]); return; }
    if (i === candidates.length || rem < 0) return;
    path.push(candidates[i]);
    dfs(i, rem - candidates[i]);
    path.pop();
    dfs(i + 1, rem);
  }
  dfs(0, target);
  return res;
}`;

function generateCombTrace({ candidates, target }: CombInput): VisualizationTrace {
  const res: number[][] = [];
  const path: number[] = [];
  const frames: StepFrame[] = [];
  const toItems = () => res.map((c, idx) => ({ id: `c-${idx}`, index: idx, value: `[${c.join('+')}]` }));

  function dfs(i: number, rem: number) {
    if (rem === 0) {
      res.push([...path]);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 2, python: 5, typescript: 4 },
        explanation: `Target reached! Combination: [${path.join(' + ')}] = ${target}.`,
        variables: { i, rem, path: `[${path.join(',')}]`, found: res.length },
        visualState: { kind: 'array', items: toItems(), pointers: [] },
        highlights: { updated: [`c-${res.length - 1}`] },
      });
      return;
    }
    if (i === candidates.length || rem < 0) return;
    path.push(candidates[i]!);
    dfs(i, rem - candidates[i]!);
    path.pop();
    dfs(i + 1, rem);
  }

  dfs(0, target);

  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 12, python: 15, typescript: 12 },
    explanation: `Found ${res.length} unique combination(s) summing to ${target}.`,
    variables: { count: res.length },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `${res.length} Combinations` },
    highlights: { solutionPath: res.map((_, idx) => `c-${idx}`) },
  });

  return { algorithmId: 'combination-sum', approachId: 'unbounded-dfs', frames, finalResult: String(res.length) };
}

export const combinationSumAlgorithm: AlgorithmDefinition<CombInput> = {
  id: 'combination-sum',
  slug: 'combination-sum',
  title: 'Combination Sum',
  topic: 'recursion-backtracking',
  topicLabel: 'Recursion & Backtracking',
  subtopic: 'Unbounded Choice Backtracking',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Subsets (Power Set)'],
  shortDescription: 'Find all unique combinations of candidates that sum to target (reuse allowed).',
  problemStatement: 'Given distinct positive integers candidates and a target integer, return all unique combinations of candidates where chosen numbers sum to target. The same number may be chosen unlimited times.',
  inputFormat: 'Distinct positive integers candidates and target.',
  outputFormat: 'List of valid combinations.',
  visualExplanation: 'At index i, picking candidates[i] stays at index i (allowing reuse), while skipping advances to i + 1 (avoiding duplicate permutations).',
  examples: [
    { input: 'candidates = [2, 3, 6, 7], target = 7', output: '[[2,2,3], [7]]', explanation: '2+2+3 = 7 and 7 = 7.' },
    { input: 'candidates = [2], target = 3', output: '0 combinations', explanation: 'No combination of 2s sums to 3.' },
  ],
  constraints: ['1 <= candidates.length <= 5', '1 <= target <= 15'],
  intuition: ['Staying at index i on pick and moving to i+1 on skip ensures combinations are generated in non-decreasing index order without duplicates.'],
  keyTakeaways: ['Classic unbounded choice recursion tree with pruning when rem < 0.'],
  edgeCases: [{ label: 'No combination', input: 'candidates=[2], target=3', expected: '0 combinations' }],
  commonMistakes: ['Restarting loop from 0 instead of `i`, which generates duplicate permutations like [2,3,2].'],
  interviewFollowUps: ['What changes if each candidate can only be used once (Combination Sum II)?'],
  defaultInput: { candidates: [2, 3, 6, 7], target: 7 },
  rawDefaultInputs: { candidates: '2, 3, 6, 7', target: '7' },
  inputFields: [
    { key: 'candidates', label: 'Candidates (1–5 positive)', placeholder: '2, 3, 6, 7', type: 'number-array' },
    { key: 'target', label: 'Target (1–15)', placeholder: '7', type: 'number' },
  ],
  inputSchema: combSchema,
  parseRawInputs: (raw) => {
    const candidates = parseNumberArray(raw.candidates ?? '', 1, 5);
    const target = Number(raw.target?.trim());
    if (!candidates) return { success: false, error: 'Provide 1–5 positive integers.' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be an integer.' };
    const parsed = combSchema.safeParse({ candidates, target });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'unbounded-dfs',
      name: 'Pick-Stay / Skip-Advance DFS (Optimal)',
      tier: 'optimal',
      description: 'Explores pick (stay at i) and skip (move to i + 1) branches.',
      intuition: 'Index monotonicity prevents duplicate combinations.',
      pseudocode: `dfs(i, rem):\n  if rem == 0: res.push(copy(path)); return\n  if i == n or rem < 0: return\n  path.push(cand[i]); dfs(i, rem - cand[i])\n  path.pop(); dfs(i + 1, rem)`,
      timeComplexity: 'O(N^(T/M))',
      spaceComplexity: 'O(T/M)',
      complexityExplanation: 'T = target, M = min(candidates).',
      codeLanguage: 'typescript',
      displayCode: COMB_CODE,
      generateTrace: generateCombTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `void combDfs(const vector<int>& cand, size_t i, int rem, vector<int>& path, vector<vector<int>>& res) {
    if (rem == 0) { res.push_back(path); return; }
    if (i == cand.size() || rem < 0) return;
    path.push_back(cand[i]);
    combDfs(cand, i, rem - cand[i], path, res);
    path.pop_back();
    combDfs(cand, i + 1, rem, path, res);
}
vector<vector<int>> combinationSum(const vector<int>& cand, int target) {
    vector<vector<int>> res; vector<int> path;
    combDfs(cand, 0, target, path, res);
    return res;
}`,
    python: `def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []
    def dfs(i: int, rem: int) -> None:
        if rem == 0:
            res.append(list(path))
            return
        if i == len(candidates) or rem < 0:
            return
        path.append(candidates[i])
        dfs(i, rem - candidates[i])
        path.pop()
        dfs(i + 1, rem)
    dfs(0, target)
    return res`,
  },
  starterCode: {
    cpp: `vector<vector<int>> combinationSum(vector<int>& candidates, int target) {\n    return {};\n}`,
    python: `def combination_sum(candidates: list[int], target: int) -> list[list[int]]:\n    return []`,
    typescript: `function combinationSum(candidates: number[], target: number): number[][] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'candidates=[2,3,6,7], target=7', expectedOutput: '2 combinations' },
    { id: 'tc-2', label: 'Impossible', inputSummary: 'candidates=[2], target=3', expectedOutput: '0 combinations' },
  ],
};
