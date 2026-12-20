import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const subSchema = z.object({
  nums: z.array(z.number().int().min(-99).max(99)).min(1).max(4),
});

type SubInput = z.infer<typeof subSchema>;

const SUBSETS_CODE = `function subsets(nums: number[]): number[][] {
  const res: number[][] = [];
  const path: number[] = [];
  function dfs(i: number) {
    if (i === nums.length) { res.push([...path]); return; }
    path.push(nums[i]);
    dfs(i + 1);
    path.pop();
    dfs(i + 1);
  }
  dfs(0);
  return res;
}`;

function generateSubsetsTrace({ nums }: SubInput): VisualizationTrace {
  const res: number[][] = [];
  const path: number[] = [];
  const frames: StepFrame[] = [];

  const toItems = () =>
    res.map((sub, idx) => ({ id: `s-${idx}`, index: idx, value: `[${sub.join(',')}]` }));

  function dfs(i: number) {
    if (i === nums.length) {
      res.push([...path]);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 5,
        lineNumbers: { cpp: 2, python: 5, typescript: 5 },
        explanation: `Leaf reached: record subset [${path.join(', ')}].`,
        variables: { i, path: `[${path.join(',')}]`, totalSubsets: res.length },
        visualState: { kind: 'array', items: toItems(), pointers: [] },
        highlights: { updated: [`s-${res.length - 1}`] },
      });
      return;
    }
    path.push(nums[i]!);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 7,
      lineNumbers: { cpp: 4, python: 9, typescript: 7 },
      explanation: `Include nums[${i}] = ${nums[i]} → path = [${path.join(', ')}].`,
      variables: { i, choice: 'include', path: `[${path.join(',')}]` },
      visualState: { kind: 'array', items: toItems(), pointers: [] },
      highlights: {},
    });
    dfs(i + 1);
    path.pop();
    frames.push({
      stepIndex: frames.length,
      lineNumber: 9,
      lineNumbers: { cpp: 6, python: 11, typescript: 9 },
      explanation: `Backtrack & exclude nums[${i}] = ${nums[i]} → path = [${path.join(', ')}].`,
      variables: { i, choice: 'exclude', path: `[${path.join(',')}]` },
      visualState: { kind: 'array', items: toItems(), pointers: [] },
      highlights: {},
    });
    dfs(i + 1);
  }

  dfs(0);

  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 11, python: 13, typescript: 12 },
    explanation: `Generated all ${res.length} subsets.`,
    variables: { count: res.length },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `${res.length} Subsets` },
    highlights: { solutionPath: res.map((_, idx) => `s-${idx}`) },
  });

  return { algorithmId: 'subsets-backtracking', approachId: 'include-exclude', frames, finalResult: String(res.length) };
}

export const subsetsAlgorithm: AlgorithmDefinition<SubInput> = {
  id: 'subsets-backtracking',
  slug: 'subsets-power-set',
  title: 'Subsets (Power Set)',
  topic: 'recursion-backtracking',
  topicLabel: 'Recursion & Backtracking',
  subtopic: 'Include / Exclude Tree',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Recursion'],
  shortDescription: 'Generate all 2^n subsets of a distinct integer array via backtracking.',
  problemStatement: 'Given an integer array nums of unique elements, return all possible subsets (the power set).',
  inputFormat: 'Array of 1–4 unique integers.',
  outputFormat: 'All 2^n subsets.',
  visualExplanation: 'Each index i branches into two recursive calls: include nums[i] or exclude nums[i], popping on backtrack.',
  examples: [
    { input: 'nums = [1, 2, 3]', output: '8 subsets', explanation: '[], [1], [2], [3], [1,2], [1,3], [2,3], [1,2,3].' },
    { input: 'nums = [5]', output: '2 subsets', explanation: '[] and [5].' },
  ],
  constraints: ['1 <= nums.length <= 4 (visualization limit)'],
  intuition: ['Every element has a binary choice (in or out), forming a recursion tree of 2^n leaves.'],
  keyTakeaways: ['O(n · 2^n) time to copy all 2^n subsets.'],
  edgeCases: [{ label: 'Single element', input: '[5]', expected: '[], [5]' }],
  commonMistakes: ['Pushing reference `path` instead of a copy `[...path]` into `res`.'],
  interviewFollowUps: ['How do you handle duplicate elements in the input (Subsets II)?'],
  defaultInput: { nums: [1, 2, 3] },
  rawDefaultInputs: { nums: '1, 2, 3' },
  inputFields: [{ key: 'nums', label: 'Unique Elements (1–4)', placeholder: '1, 2, 3', type: 'number-array' }],
  inputSchema: subSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 4);
    if (!nums) return { success: false, error: 'Provide 1–4 integers.' };
    return { success: true, data: { nums } };
  },
  approaches: [
    {
      id: 'include-exclude',
      name: 'Include / Exclude Backtracking (Optimal)',
      tier: 'optimal',
      description: 'Recursively branches on including or excluding each element.',
      intuition: 'Binary decision tree of depth n.',
      pseudocode: `dfs(i):\n  if i == n: res.push(copy(path)); return\n  path.push(nums[i]); dfs(i + 1)\n  path.pop(); dfs(i + 1)`,
      timeComplexity: 'O(n · 2^n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Recursion depth is n; 2^n subsets produced.',
      codeLanguage: 'typescript',
      displayCode: SUBSETS_CODE,
      generateTrace: generateSubsetsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `void subsetsDfs(const vector<int>& nums, size_t i, vector<int>& path, vector<vector<int>>& res) {
    if (i == nums.size()) { res.push_back(path); return; }
    path.push_back(nums[i]);
    subsetsDfs(nums, i + 1, path, res);
    path.pop_back();
    subsetsDfs(nums, i + 1, path, res);
}
vector<vector<int>> subsets(const vector<int>& nums) {
    vector<vector<int>> res; vector<int> path;
    subsetsDfs(nums, 0, path, res);
    return res;
}`,
    python: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []
    def dfs(i: int) -> None:
        if i == len(nums):
            res.append(list(path))
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res`,
  },
  starterCode: {
    cpp: `vector<vector<int>> subsets(vector<int>& nums) {\n    return {};\n}`,
    python: `def subsets(nums: list[int]) -> list[list[int]]:\n    return []`,
    typescript: `function subsets(nums: number[]): number[][] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '3 Elements', inputSummary: '[1,2,3]', expectedOutput: '8 subsets' },
    { id: 'tc-2', label: 'Single Element', inputSummary: '[5]', expectedOutput: '2 subsets' },
  ],
};
