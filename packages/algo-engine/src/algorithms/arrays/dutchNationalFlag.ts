import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const dnfSchema = z.object({
  nums: z.array(z.number().int().min(0).max(2)).min(2).max(12),
});

type DnfInput = z.infer<typeof dnfSchema>;

const DNF_CODE = `function sortColors(nums: number[]): number[] {
  let low = 0, mid = 0, high = nums.length - 1;
  while (mid <= high) {
    if (nums[mid] === 0) {
      [nums[low], nums[mid]] = [nums[mid], nums[low]];
      low++; mid++;
    } else if (nums[mid] === 1) {
      mid++;
    } else {
      [nums[mid], nums[high]] = [nums[high], nums[mid]];
      high--;
    }
  }
  return nums;
}`;

function generateDnfTrace({ nums }: DnfInput): VisualizationTrace {
  const arr = [...nums];
  let low = 0;
  let mid = 0;
  let high = arr.length - 1;
  const frames: StepFrame[] = [];
  const toItems = () => arr.map((value, index) => ({ id: `a-${index}`, index, value }));

  frames.push({
    stepIndex: 0,
    lineNumber: 2,
    lineNumbers: { cpp: 2, python: 3, typescript: 2 },
    explanation: `Initialize 3 pointers: low=0, mid=0, high=${high}.`,
    variables: { low, mid, high },
    visualState: {
      kind: 'array',
      items: toItems(),
      pointers: [
        { name: 'low', index: low, color: 'cyan' },
        { name: 'mid', index: mid, color: 'blue' },
        { name: 'high', index: high, color: 'violet' },
      ],
    },
    highlights: {},
  });

  while (mid <= high) {
    const val = arr[mid]!;
    if (val === 0) {
      const tmp = arr[low]!;
      arr[low] = arr[mid]!;
      arr[mid] = tmp;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 5,
        lineNumbers: { cpp: 4, python: 6, typescript: 5 },
        explanation: `nums[mid]=0: swap low (${low}) and mid (${mid}), advance both.`,
        variables: { low, mid, high, val },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [
            { name: 'low', index: low, color: 'cyan' },
            { name: 'mid', index: mid, color: 'blue' },
            { name: 'high', index: high, color: 'violet' },
          ],
        },
        highlights: { updated: [`a-${low}`, `a-${mid}`] },
      });
      low++;
      mid++;
    } else if (val === 1) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 8,
        lineNumbers: { cpp: 5, python: 9, typescript: 8 },
        explanation: `nums[mid]=1: already in middle region, advance mid to ${mid + 1}.`,
        variables: { low, mid, high, val },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [
            { name: 'low', index: low, color: 'cyan' },
            { name: 'mid', index: mid, color: 'blue' },
            { name: 'high', index: high, color: 'violet' },
          ],
        },
        highlights: { done: [`a-${mid}`] },
      });
      mid++;
    } else {
      const tmp = arr[mid]!;
      arr[mid] = arr[high]!;
      arr[high] = tmp;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 10,
        lineNumbers: { cpp: 6, python: 11, typescript: 10 },
        explanation: `nums[mid]=2: swap mid (${mid}) and high (${high}), decrement high (keep mid to inspect swapped element).`,
        variables: { low, mid, high, val },
        visualState: {
          kind: 'array',
          items: toItems(),
          pointers: [
            { name: 'low', index: low, color: 'cyan' },
            { name: 'mid', index: mid, color: 'blue' },
            { name: 'high', index: high, color: 'violet' },
          ],
        },
        highlights: { updated: [`a-${mid}`, `a-${high}`] },
      });
      high--;
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 8, python: 13, typescript: 14 },
    explanation: `Sorted 0s, 1s, and 2s in a single pass: [${arr.join(', ')}].`,
    variables: { result: `[${arr.join(', ')}]` },
    visualState: { kind: 'array', items: toItems(), pointers: [], resultSummary: `[${arr.join(', ')}]` },
    highlights: { solutionPath: arr.map((_, idx) => `a-${idx}`) },
  });

  return { algorithmId: 'dutch-national-flag', approachId: 'three-pointer', frames, finalResult: `[${arr.join(', ')}]` };
}

export const dutchNationalFlagAlgorithm: AlgorithmDefinition<DnfInput> = {
  id: 'dutch-national-flag',
  slug: 'dutch-national-flag',
  title: 'Dutch National Flag (0/1/2 Sort)',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Three-Way Partitioning',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays', 'Two Pointers'],
  shortDescription: 'Sort an array containing only 0, 1, and 2 in-place in a single pass.',
  problemStatement: 'Given an array containing only 0s, 1s, and 2s, sort it in-place in a single O(n) pass using O(1) extra space.',
  inputFormat: 'Integer array with values in {0, 1, 2}.',
  outputFormat: 'Sorted array with all 0s, then 1s, then 2s.',
  visualExplanation: 'Three pointers partition the array into [0..low-1]=0s, [low..mid-1]=1s, [mid..high]=unknown, [high+1..n-1]=2s.',
  examples: [
    { input: 'nums = [2, 0, 2, 1, 1, 0]', output: '[0, 0, 1, 1, 2, 2]', explanation: 'Single pass 3-way partition.' },
    { input: 'nums = [2, 0, 1]', output: '[0, 1, 2]', explanation: 'Moves 2 to high, 0 to low, leaving 1 in the middle.' },
  ],
  constraints: ['2 <= nums.length <= 12', 'nums[i] in {0, 1, 2}'],
  intuition: ['Maintain four invariants simultaneously with low, mid, and high pointers.'],
  keyTakeaways: ['O(n) single-pass in-place 3-way partitioning.'],
  edgeCases: [{ label: 'All identical', input: '[1, 1, 1]', expected: '[1, 1, 1]' }],
  commonMistakes: ['Incrementing mid after swapping with high (skips inspecting the element brought from high).'],
  interviewFollowUps: ['How does 3-way partitioning help Quick Sort when there are many duplicate keys?'],
  defaultInput: { nums: [2, 0, 2, 1, 1, 0] },
  rawDefaultInputs: { nums: '2, 0, 2, 1, 1, 0' },
  inputFields: [{ key: 'nums', label: '0/1/2 Array (comma-separated)', placeholder: '2, 0, 2, 1, 1, 0', type: 'number-array' }],
  inputSchema: dnfSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 2, 12);
    if (!nums) return { success: false, error: 'Array must contain 2–12 comma-separated integers.' };
    const parsed = dnfSchema.safeParse({ nums });
    if (!parsed.success) return { success: false, error: 'Values must be 0, 1, or 2.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'three-pointer',
      name: 'Three-Pointer Partition (Optimal)',
      tier: 'optimal',
      description: 'Single-pass partitioning with low, mid, and high pointers.',
      intuition: 'Shrink the unknown region [mid..high] one element per step.',
      pseudocode: `low = 0, mid = 0, high = n - 1\nwhile mid <= high:\n  if a[mid] == 0: swap(a[low++], a[mid++])\n  elif a[mid] == 1: mid++\n  else: swap(a[mid], a[high--])`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Each iteration either advances mid or decrements high.',
      codeLanguage: 'typescript',
      displayCode: DNF_CODE,
      generateTrace: generateDnfTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<int> sortColors(vector<int> nums) {
    int low = 0, mid = 0, high = static_cast<int>(nums.size()) - 1;
    while (mid <= high) {
        if (nums[mid] == 0) swap(nums[low++], nums[mid++]);
        else if (nums[mid] == 1) ++mid;
        else swap(nums[mid], nums[high--]);
    }
    return nums;
}`,
    python: `def sort_colors(nums: list[int]) -> list[int]:
    a = list(nums)
    low, mid, high = 0, 0, len(a) - 1
    while mid <= high:
        if a[mid] == 0:
            a[low], a[mid] = a[mid], a[low]
            low += 1; mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[high] = a[high], a[mid]
            high -= 1
    return a`,
  },
  starterCode: {
    cpp: `vector<int> sortColors(vector<int> nums) {\n    return nums;\n}`,
    python: `def sort_colors(nums: list[int]) -> list[int]:\n    return nums`,
    typescript: `function sortColors(nums: number[]): number[] {\n  return nums;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '[2,0,2,1,1,0]', expectedOutput: '[0,0,1,1,2,2]' },
    { id: 'tc-2', label: 'Three Colors', inputSummary: '[2,0,1]', expectedOutput: '[0,1,2]' },
  ],
};
