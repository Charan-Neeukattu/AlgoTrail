import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const threeSumSchema = z.object({
  nums: z.array(z.number().int().min(-99).max(99)).min(3).max(10),
});

type ThreeSumInput = z.infer<typeof threeSumSchema>;

const THREE_SUM_CODE = `function threeSum(nums: number[]): number[][] {
  nums.sort((a, b) => a - b);
  const res: number[][] = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let l = i + 1, r = nums.length - 1;
    while (l < r) {
      const sum = nums[i] + nums[l] + nums[r];
      if (sum === 0) {
        res.push([nums[i], nums[l], nums[r]]);
        while (l < r && nums[l] === nums[l + 1]) l++;
        while (l < r && nums[r] === nums[r - 1]) r--;
        l++; r--;
      } else if (sum < 0) l++;
      else r--;
    }
  }
  return res;
}`;

function generateThreeSumTrace({ nums }: ThreeSumInput): VisualizationTrace {
  const arr = [...nums].sort((a, b) => a - b);
  const items = arr.map((value, index) => ({ id: `a-${index}`, index, value }));
  const res: number[][] = [];
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Sorted array: [${arr.join(', ')}]. Fix i and use two pointers l, r.`,
      variables: { sorted: arr.join(', ') },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < arr.length - 2; i++) {
    if (i > 0 && arr[i] === arr[i - 1]) continue;
    let l = i + 1;
    let r = arr.length - 1;

    while (l < r) {
      const sum = arr[i]! + arr[l]! + arr[r]!;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 8,
        lineNumbers: { cpp: 9, python: 10, typescript: 8 },
        explanation: `i=${i} (${arr[i]}), l=${l} (${arr[l]}), r=${r} (${arr[r]}) → sum = ${sum}.`,
        variables: { i, l, r, sum, foundCount: res.length },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            { name: 'i', index: i, color: 'amber' },
            { name: 'l', index: l, color: 'cyan' },
            { name: 'r', index: r, color: 'violet' },
          ],
        },
        highlights: { comparing: [`a-${i}`, `a-${l}`, `a-${r}`] },
      });

      if (sum === 0) {
        res.push([arr[i]!, arr[l]!, arr[r]!]);
        frames.push({
          stepIndex: frames.length,
          lineNumber: 10,
          lineNumbers: { cpp: 11, python: 12, typescript: 10 },
          explanation: `Triplet found: [${arr[i]}, ${arr[l]}, ${arr[r]}]!`,
          variables: { triplet: `[${arr[i]}, ${arr[l]}, ${arr[r]}]` },
          visualState: {
            kind: 'array',
            items,
            pointers: [
              { name: 'i', index: i, color: 'emerald' },
              { name: 'l', index: l, color: 'emerald' },
              { name: 'r', index: r, color: 'emerald' },
            ],
          },
          highlights: { solutionPath: [`a-${i}`, `a-${l}`, `a-${r}`] },
        });
        while (l < r && arr[l] === arr[l + 1]) l++;
        while (l < r && arr[r] === arr[r - 1]) r--;
        l++;
        r--;
      } else if (sum < 0) {
        l++;
      } else {
        r--;
      }
    }
  }

  const summary = res.map((t) => `[${t.join(',')}]`).join(' ') || 'None';
  frames.push({
    stepIndex: frames.length,
    lineNumber: 18,
    lineNumbers: { cpp: 18, python: 20, typescript: 18 },
    explanation: `Complete! Unique zero-sum triplets: ${summary}.`,
    variables: { triplets: summary },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Triplets: ${summary}` },
    highlights: {},
  });

  return { algorithmId: 'three-sum', approachId: 'sort-two-pointers', frames, finalResult: summary };
}

export const threeSumAlgorithm: AlgorithmDefinition<ThreeSumInput> = {
  id: 'three-sum',
  slug: 'three-sum',
  title: 'Three Sum (Unique Triplets)',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Sorting + Two Pointers',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Two Sum', 'Sorting', 'Two Pointers'],
  shortDescription: 'Find all unique triplets in an array that sum to zero.',
  problemStatement: 'Given an integer array nums, return all unique triplets [nums[i], nums[j], nums[k]] with i != j != k such that nums[i] + nums[j] + nums[k] == 0.',
  inputFormat: 'Integer array nums of length >= 3.',
  outputFormat: 'List of unique triplets summing to 0.',
  visualExplanation: 'After sorting, fix index i and sweep pointers l and r inward, skipping duplicate values to avoid duplicate triplets.',
  examples: [
    { input: 'nums = [-1, 0, 1, 2, -1, -4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'Sorted [-4,-1,-1,0,1,2] yields two unique triplets.' },
    { input: 'nums = [0, 0, 0, 0]', output: '[[0,0,0]]', explanation: 'Duplicate triplets are skipped, leaving one [0,0,0].' },
  ],
  constraints: ['3 <= nums.length <= 10 (visualization limit)'],
  intuition: ['Sorting reduces 3Sum to n instances of sorted 2Sum in O(n²) total time and O(1) extra space.'],
  keyTakeaways: ['Duplicate-skipping at both i and (l, r) guarantees unique triplets without a set.'],
  edgeCases: [{ label: 'All zeros', input: '[0, 0, 0, 0]', expected: '[0,0,0]' }],
  commonMistakes: ['Forgetting to skip duplicate values for i or l/r after finding a valid triplet.'],
  interviewFollowUps: ['How does this generalize to k-Sum?'],
  defaultInput: { nums: [-1, 0, 1, 2, -1, -4] },
  rawDefaultInputs: { nums: '-1, 0, 1, 2, -1, -4' },
  inputFields: [{ key: 'nums', label: 'Array (comma-separated)', placeholder: '-1, 0, 1, 2, -1, -4', type: 'number-array' }],
  inputSchema: threeSumSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 3, 10);
    if (!nums) return { success: false, error: 'Array must contain 3–10 comma-separated integers.' };
    const parsed = threeSumSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'sort-two-pointers',
      name: 'Sort + Two Pointers (Optimal)',
      tier: 'optimal',
      description: 'Sorts array then fixes one element and solves 2Sum with two pointers.',
      intuition: 'Monotonic sum movement via sorted order.',
      pseudocode: `sort(nums)\nfor i from 0 to n-3:\n  if i>0 and nums[i]==nums[i-1]: continue\n  l=i+1, r=n-1\n  while l < r: check sum == 0`,
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(n log n) sort + O(n²) two-pointer scan.',
      codeLanguage: 'typescript',
      displayCode: THREE_SUM_CODE,
      generateTrace: generateThreeSumTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<vector<int>> threeSum(vector<int> nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> res;
    int n = static_cast<int>(nums.size());
    for (int i = 0; i < n - 2; ++i) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = n - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum == 0) {
                res.push_back({nums[i], nums[l], nums[r]});
                while (l < r && nums[l] == nums[l + 1]) ++l;
                while (l < r && nums[r] == nums[r - 1]) --r;
                ++l; --r;
            } else if (sum < 0) ++l;
            else --r;
        }
    }
    return res;
}`,
    python: `def three_sum(nums: list[int]) -> list[list[int]]:
    a = sorted(nums)
    res: list[list[int]] = []
    n = len(a)
    for i in range(n - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        l, r = i + 1, n - 1
        while l < r:
            s = a[i] + a[l] + a[r]
            if s == 0:
                res.append([a[i], a[l], a[r]])
                while l < r and a[l] == a[l + 1]: l += 1
                while l < r and a[r] == a[r - 1]: r -= 1
                l += 1; r -= 1
            elif s < 0:
                l += 1
            else:
                r -= 1
    return res`,
  },
  starterCode: {
    cpp: `vector<vector<int>> threeSum(vector<int> nums) {\n    return {};\n}`,
    python: `def three_sum(nums: list[int]) -> list[list[int]]:\n    return []`,
    typescript: `function threeSum(nums: number[]): number[][] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[-1,0,1,2,-1,-4]', expectedOutput: '[[-1,-1,2],[-1,0,1]]' },
    { id: 'tc-2', label: 'All Zeros', inputSummary: '[0,0,0,0]', expectedOutput: '[[0,0,0]]' },
  ],
};
