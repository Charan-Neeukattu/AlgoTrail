import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const twoSumSchema = z.object({
  nums: z.array(z.number().int().min(-999).max(999)).min(2).max(12),
  target: z.number().int().min(-1998).max(1998),
});

type TwoSumInput = z.infer<typeof twoSumSchema>;

const BRUTE_CODE = `function twoSumBrute(nums: number[], target: number): number[] {
  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) {
        return [i, j];
      }
    }
  }
  return [];
}`;

const HASH_CODE = `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need)!, i];
    }
    seen.set(nums[i], i);
  }
  return [];
}`;

function generateBruteTrace({ nums, target }: TwoSumInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  const frames: StepFrame[] = [];

  for (let i = 0; i < nums.length; i++) {
    for (let j = i + 1; j < nums.length; j++) {
      const sum = nums[i]! + nums[j]!;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        explanation: `Check pair (${i}, ${j}): ${nums[i]} + ${nums[j]} = ${sum} (target ${target}).`,
        variables: { i, j, sum, target },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            { name: 'i', index: i, color: 'cyan' },
            { name: 'j', index: j, color: 'violet' },
          ],
        },
        highlights: { comparing: [`a-${i}`, `a-${j}`] },
      });

      if (sum === target) {
        frames.push({
          stepIndex: frames.length,
          lineNumber: 5,
          explanation: `Found! Indices [${i}, ${j}] sum to ${target}.`,
          variables: { i, j, result: `[${i}, ${j}]` },
          visualState: {
            kind: 'array',
            items,
            pointers: [
              { name: 'i', index: i, color: 'emerald' },
              { name: 'j', index: j, color: 'emerald' },
            ],
            resultSummary: `[${i}, ${j}]`,
          },
          highlights: { solutionPath: [`a-${i}`, `a-${j}`] },
        });
        return { algorithmId: 'two-sum', approachId: 'brute-force', frames, finalResult: `[${i}, ${j}]` };
      }
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    explanation: `No pair sums to ${target}.`,
    variables: { result: '[]' },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'No Pair ([])' },
    highlights: {},
  });
  return { algorithmId: 'two-sum', approachId: 'brute-force', frames, finalResult: '[]' };
}

function generateHashTrace({ nums, target }: TwoSumInput): VisualizationTrace {
  const items = nums.map((value, index) => ({ id: `a-${index}`, index, value }));
  const seen = new Map<number, number>();
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      explanation: `Initialize empty hash map 'seen' (value → index). Target = ${target}.`,
      variables: { target, mapSize: 0 },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  for (let i = 0; i < nums.length; i++) {
    const val = nums[i]!;
    const need = target - val;

    frames.push({
      stepIndex: frames.length,
      lineNumber: 4,
      lineNumbers: { cpp: 4, python: 4, typescript: 4 },
      explanation: `At index ${i} (val=${val}): need complement ${need}. Check map.`,
      variables: { i, 'nums[i]': val, need, inMap: seen.has(need) },
      condition: { expression: `${need} in seen`, result: seen.has(need) },
      calculation: `${target} - ${val} = ${need}`,
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'i', index: i, color: 'blue' }],
      },
      highlights: { active: [`a-${i}`] },
    });

    if (seen.has(need)) {
      const prevIdx = seen.get(need)!;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 6, python: 6, typescript: 6 },
        explanation: `Found complement ${need} at index ${prevIdx}! Return [${prevIdx}, ${i}].`,
        variables: { prevIdx, i, result: `[${prevIdx}, ${i}]` },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            { name: 'match', index: prevIdx, color: 'emerald' },
            { name: 'i', index: i, color: 'emerald' },
          ],
          resultSummary: `[${prevIdx}, ${i}]`,
        },
        highlights: { solutionPath: [`a-${prevIdx}`, `a-${i}`] },
      });
      return { algorithmId: 'two-sum', approachId: 'hash-map', frames, finalResult: `[${prevIdx}, ${i}]` };
    }

    seen.set(val, i);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 8,
      lineNumbers: { cpp: 7, python: 7, typescript: 8 },
      explanation: `Store ${val} → ${i} in hash map.`,
      variables: { i, stored: `${val}:${i}`, mapSize: seen.size },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'i', index: i, color: 'cyan' }],
      },
      highlights: { done: Array.from(seen.values()).map((idx) => `a-${idx}`) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 9, python: 8, typescript: 10 },
    explanation: `No pair sums to ${target}.`,
    variables: { result: '[]' },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'No Pair ([])' },
    highlights: {},
  });
  return { algorithmId: 'two-sum', approachId: 'hash-map', frames, finalResult: '[]' };
}

export const twoSumAlgorithm: AlgorithmDefinition<TwoSumInput> = {
  id: 'two-sum',
  slug: 'two-sum',
  title: 'Two Sum',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Hashing & Pair Search',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays', 'Hash Maps'],
  shortDescription: 'Find two distinct indices in an array whose values add up to a target sum.',
  problemStatement: 'Given an integer array nums and an integer target, return the 0-based indices [i, j] (i < j) of two elements such that nums[i] + nums[j] == target, or [] if no such pair exists.',
  inputFormat: 'Integer array nums and integer target.',
  outputFormat: 'Pair of indices [i, j] or empty array [].',
  visualExplanation: 'The hash-map pass scans left to right, checking if target - nums[i] was already seen at an earlier index.',
  examples: [
    { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
    { input: 'nums = [3, 2, 4], target = 6', output: '[1, 2]', explanation: 'nums[1] + nums[2] = 2 + 4 = 6. Note that index 0 cannot be reused twice.' },
  ],
  constraints: ['2 <= nums.length <= 12 (visualization limit)'],
  intuition: [
    'Brute force tests all O(n²) pairs.',
    'Trading O(n) space for a hash map lets us look up the complement target - nums[i] in O(1) average time.',
  ],
  keyTakeaways: ['Classic space-time tradeoff: O(n²) time / O(1) space → O(n) time / O(n) space.'],
  edgeCases: [
    { label: 'Duplicate value pair', input: 'nums=[3, 3], target=6', expected: '[0, 1]' },
    { label: 'No solution', input: 'nums=[1, 2, 3], target=10', expected: '[]' },
  ],
  commonMistakes: ['Inserting nums[i] into the map before checking for its complement (matches an element with itself).'],
  interviewFollowUps: ['What if the array is already sorted? (Two pointers in O(1) space).'],
  defaultInput: { nums: [2, 7, 11, 15], target: 9 },
  rawDefaultInputs: { nums: '2, 7, 11, 15', target: '9' },
  inputFields: [
    { key: 'nums', label: 'Array (comma-separated)', placeholder: '2, 7, 11, 15', type: 'number-array' },
    { key: 'target', label: 'Target Sum', placeholder: '9', type: 'number' },
  ],
  inputSchema: twoSumSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 2, 12);
    const target = Number(raw.target?.trim());
    if (!nums) return { success: false, error: 'Array must contain 2–12 comma-separated integers.' };
    if (Number.isNaN(target)) return { success: false, error: 'Target must be a valid integer.' };
    const parsed = twoSumSchema.safeParse({ nums, target });
    if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid input' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'hash-map',
      name: 'One-Pass Hash Map (Optimal)',
      tier: 'optimal',
      description: 'Stores seen values and checks for complement target - nums[i] in O(1) time.',
      intuition: 'At index i, we only need to know if target - nums[i] appeared earlier.',
      pseudocode: `seen = {}\nfor i, x in enumerate(nums):\n  if target - x in seen: return [seen[target - x], i]\n  seen[x] = i`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'Single linear pass with hash map lookups.',
      codeLanguage: 'typescript',
      displayCode: HASH_CODE,
      generateTrace: generateHashTrace,
    },
    {
      id: 'brute-force',
      name: 'Nested Loops (Brute Force)',
      tier: 'brute-force',
      description: 'Checks every pair (i, j) with i < j.',
      intuition: 'Exhaustively test all pairs.',
      pseudocode: `for i from 0 to n-1:\n  for j from i+1 to n-1:\n    if nums[i] + nums[j] == target: return [i, j]`,
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Quadratic pair checks with constant extra memory.',
      codeLanguage: 'typescript',
      displayCode: BRUTE_CODE,
      generateTrace: generateBruteTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> twoSum(const vector<int>& nums, int target) {
    unordered_map<int, int> seen;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        auto it = seen.find(need);
        if (it != seen.end()) return {it->second, i};
        seen[nums[i]] = i;
    }
    return {};
}`,
    python: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
  },
  starterCode: {
    cpp: `vector<int> twoSum(vector<int>& nums, int target) {\n    return {};\n}`,
    python: `def two_sum(nums: list[int], target: int) -> list[int]:\n    return []`,
    typescript: `function twoSum(nums: number[], target: number): number[] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'nums=[2,7,11,15], target=9', expectedOutput: '[0, 1]' },
    { id: 'tc-2', label: 'Duplicates', inputSummary: 'nums=[3,3], target=6', expectedOutput: '[0, 1]' },
  ],
};
