import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const permSchema = z.object({
  nums: z.array(z.number().int().min(-99).max(99)).min(1).max(3),
});

type PermInput = z.infer<typeof permSchema>;

const PERM_CODE = `function permute(nums: number[]): number[][] {
  const res: number[][] = [];
  function backtrack(start: number) {
    if (start === nums.length) { res.push([...nums]); return; }
    for (let i = start; i < nums.length; i++) {
      [nums[start], nums[i]] = [nums[i], nums[start]];
      backtrack(start + 1);
      [nums[start], nums[i]] = [nums[i], nums[start]];
    }
  }
  backtrack(0);
  return res;
}`;

function generatePermTrace({ nums }: PermInput): VisualizationTrace {
  const arr = [...nums];
  const res: number[][] = [];
  const frames: StepFrame[] = [];
  const toItems = () => res.map((p, idx) => ({ id: `p-${idx}`, index: idx, value: `[${p.join(',')}]` }));

  function backtrack(start: number) {
    if (start === arr.length) {
      res.push([...arr]);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 2, python: 5, typescript: 4 },
        explanation: `Permutation complete: [${arr.join(', ')}].`,
        variables: { start, perm: `[${arr.join(',')}]`, total: res.length },
        visualState: { kind: 'array', items: toItems(), pointers: [] },
        highlights: { updated: [`p-${res.length - 1}`] },
      });
      return;
    }
    for (let i = start; i < arr.length; i++) {
      [arr[start], arr[i]] = [arr[i]!, arr[start]!];
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 5, python: 9, typescript: 6 },
        explanation: `Swap index ${start} and ${i} → [${arr.join(', ')}].`,
        variables: { start, i, state: `[${arr.join(',')}]` },
        visualState: { kind: 'array', items: toItems(), pointers: [] },
        highlights: {},
      });
      backtrack(start + 1);
      [arr[start], arr[i]] = [arr[i]!, arr[start]!];
    }
  }

  backtrack(0);

  frames.push({
    stepIndex: frames.length,
    lineNumber: 11,
    lineNumbers: { cpp: 12, python: 12, typescript: 11 },
    explanation: `Generated all ${res.length} permutations.`,
    variables: { count: res.length },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `${res.length} Permutations` },
    highlights: { solutionPath: res.map((_, idx) => `p-${idx}`) },
  });

  return { algorithmId: 'permutations-backtracking', approachId: 'swap-backtrack', frames, finalResult: String(res.length) };
}

export const permutationsAlgorithm: AlgorithmDefinition<PermInput> = {
  id: 'permutations-backtracking',
  slug: 'permutations',
  title: 'All Permutations',
  topic: 'recursion-backtracking',
  topicLabel: 'Recursion & Backtracking',
  subtopic: 'In-Place Swap Backtracking',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Subsets (Power Set)'],
  shortDescription: 'Generate all n! permutations of distinct integers using in-place swaps.',
  problemStatement: 'Given an array nums of distinct integers, return all n! possible permutations.',
  inputFormat: '1–3 unique integers.',
  outputFormat: 'All n! permutations.',
  visualExplanation: 'Fixing position `start` by swapping each candidate i >= start into `start`, recursing, and swapping back.',
  examples: [
    { input: 'nums = [1, 2, 3]', output: '6 permutations', explanation: '3! = 6 orderings.' },
    { input: 'nums = [9]', output: '1 permutation', explanation: '1! = 1 ordering: [[9]].' },
  ],
  constraints: ['1 <= nums.length <= 3 (visualization limit)'],
  intuition: ['Swapping avoids allocating a `used[]` boolean array.'],
  keyTakeaways: ['O(n · n!) time and O(n) recursion stack space.'],
  edgeCases: [{ label: 'Single item', input: '[9]', expected: '[[9]]' }],
  commonMistakes: ['Forgetting to swap back (restore state) after the recursive call returns.'],
  interviewFollowUps: ['How do you handle duplicate numbers (Permutations II)?'],
  defaultInput: { nums: [1, 2, 3] },
  rawDefaultInputs: { nums: '1, 2, 3' },
  inputFields: [{ key: 'nums', label: 'Unique Elements (1–3)', placeholder: '1, 2, 3', type: 'number-array' }],
  inputSchema: permSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 3);
    if (!nums) return { success: false, error: 'Provide 1–3 integers.' };
    return { success: true, data: { nums } };
  },
  approaches: [
    {
      id: 'swap-backtrack',
      name: 'In-Place Swap Backtracking (Optimal)',
      tier: 'optimal',
      description: 'Permutes elements in-place by swapping at each depth.',
      intuition: 'Every remaining element gets a turn at index `start`.',
      pseudocode: `backtrack(start):\n  if start == n: res.push(copy(nums)); return\n  for i from start to n-1:\n    swap(nums[start], nums[i])\n    backtrack(start + 1)\n    swap(nums[start], nums[i])`,
      timeComplexity: 'O(n · n!)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'n! leaves, O(n) copy per leaf.',
      codeLanguage: 'typescript',
      displayCode: PERM_CODE,
      generateTrace: generatePermTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `void permHelper(vector<int>& nums, size_t start, vector<vector<int>>& res) {
    if (start == nums.size()) { res.push_back(nums); return; }
    for (size_t i = start; i < nums.size(); ++i) {
        swap(nums[start], nums[i]);
        permHelper(nums, start + 1, res);
        swap(nums[start], nums[i]);
    }
}
vector<vector<int>> permute(vector<int> nums) {
    vector<vector<int>> res;
    permHelper(nums, 0, res);
    return res;
}`,
    python: `def permute(nums: list[int]) -> list[list[int]]:
    a = list(nums)
    res: list[list[int]] = []
    def backtrack(start: int) -> None:
        if start == len(a):
            res.append(list(a))
            return
        for i in range(start, len(a)):
            a[start], a[i] = a[i], a[start]
            backtrack(start + 1)
            a[start], a[i] = a[i], a[start]
    backtrack(0)
    return res`,
  },
  starterCode: {
    cpp: `vector<vector<int>> permute(vector<int> nums) {\n    return {};\n}`,
    python: `def permute(nums: list[int]) -> list[list[int]]:\n    return []`,
    typescript: `function permute(nums: number[]): number[][] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '3 Items', inputSummary: '[1,2,3]', expectedOutput: '6 permutations' },
    { id: 'tc-2', label: 'Single Item', inputSummary: '[9]', expectedOutput: '1 permutation' },
  ],
};
