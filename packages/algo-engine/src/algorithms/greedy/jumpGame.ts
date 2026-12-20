import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const jumpSchema = z.object({
  nums: z.array(z.number().int().min(0).max(20)).min(1).max(12),
});

type JumpInput = z.infer<typeof jumpSchema>;

const JUMP_CODE = `function canJump(nums: number[]): boolean {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
  }
  return true;
}`;

function generateJumpTrace({ nums }: JumpInput): VisualizationTrace {
  const items = nums.map((v, idx) => ({ id: `j-${idx}`, index: idx, value: v }));
  let reach = 0;
  const frames: StepFrame[] = [];

  for (let i = 0; i < nums.length; i++) {
    if (i > reach) {
      frames.push({
        stepIndex: frames.length,
        lineNumber: 4,
        lineNumbers: { cpp: 4, python: 4, typescript: 4 },
        explanation: `Index ${i} exceeds max reachable index ${reach} → Cannot reach end (false).`,
        variables: { i, reach, result: false },
        visualState: { kind: 'array', items, pointers: [{ name: 'stuck', index: i, color: 'amber' }], resultSummary: 'Unreachable (false)' },
        highlights: { active: [`j-${i}`] },
      });
      return { algorithmId: 'jump-game', approachId: 'greedy-reach', frames, finalResult: 'false' };
    }
    reach = Math.max(reach, i + nums[i]!);
    frames.push({
      stepIndex: frames.length,
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 6, typescript: 5 },
      explanation: `At index ${i} (jump=${nums[i]}): farthest reach = max(${reach}, ${i}+${nums[i]}) = ${reach}.`,
      variables: { i, jump: nums[i]!, reach },
      visualState: {
        kind: 'array',
        items,
        pointers: [{ name: 'i', index: i, color: 'cyan' }],
        range: { start: 0, end: Math.min(reach, nums.length - 1), label: `Reachable <= ${reach}` },
      },
      highlights: { done: Array.from({ length: Math.min(reach + 1, nums.length) }, (_, k) => `j-${k}`) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 7,
    lineNumbers: { cpp: 7, python: 7, typescript: 7 },
    explanation: `Reached the end! (true).`,
    variables: { reach, result: true },
    visualState: { kind: 'array', items, pointers: [], resultSummary: 'Reachable (true)' },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'jump-game', approachId: 'greedy-reach', frames, finalResult: 'true' };
}

export const jumpGameAlgorithm: AlgorithmDefinition<JumpInput> = {
  id: 'jump-game',
  slug: 'jump-game',
  title: 'Jump Game (Reachability)',
  topic: 'greedy',
  topicLabel: 'Greedy Algorithms',
  subtopic: 'Farthest Reachable Index',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Arrays'],
  shortDescription: 'Determine if you can reach the last index when nums[i] is your max jump length.',
  problemStatement: 'Given an array of non-negative integers nums where nums[i] represents your maximum jump length from index i, return true if you can reach the last index.',
  inputFormat: 'Non-negative integer array nums.',
  outputFormat: 'Boolean true or false.',
  visualExplanation: 'Track the farthest reachable index `reach`; if `i > reach` at any step, the end is unreachable.',
  examples: [
    { input: 'nums = [2, 3, 1, 1, 4]', output: 'true', explanation: 'Jump 1 step to index 1, then 3 steps to index 4.' },
    { input: 'nums = [3, 2, 1, 0, 4]', output: 'false', explanation: 'Maximum reach stalls at index 3 (value 0), so index 4 is unreachable.' },
  ],
  constraints: ['1 <= nums.length <= 12'],
  intuition: ['We only need the farthest reachable boundary, not the exact jump path.'],
  keyTakeaways: ['O(n) time and O(1) space — beats O(n²) DP.'],
  edgeCases: [{ label: 'Zero trap', input: '[3, 2, 1, 0, 4]', expected: 'false' }],
  commonMistakes: ['Returning true early without checking `i > reach` (fails on `[0, 2, 3]`).'],
  interviewFollowUps: ['How do you find the MINIMUM number of jumps to reach the end (Jump Game II)?'],
  defaultInput: { nums: [2, 3, 1, 1, 4] },
  rawDefaultInputs: { nums: '2, 3, 1, 1, 4' },
  inputFields: [{ key: 'nums', label: 'Max Jumps', placeholder: '2, 3, 1, 1, 4', type: 'number-array' }],
  inputSchema: jumpSchema,
  parseRawInputs: (raw) => {
    const nums = parseNumberArray(raw.nums ?? '', 1, 12);
    if (!nums) return { success: false, error: 'Provide 1–12 non-negative integers.' };
    return { success: true, data: { nums } };
  },
  approaches: [
    {
      id: 'greedy-reach',
      name: 'Farthest Reach Greedy (Optimal)',
      tier: 'optimal',
      description: 'Maintains running maximum reachable index.',
      intuition: 'If every index up to n-1 is within reach, end is reachable.',
      pseudocode: `reach = 0\nfor i in 0..n-1:\n  if i > reach: return false\n  reach = max(reach, i + nums[i])\nreturn true`,
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single linear scan.',
      codeLanguage: 'typescript',
      displayCode: JUMP_CODE,
      generateTrace: generateJumpTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `bool canJump(const vector<int>& nums) {
    int reach = 0;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        if (i > reach) return false;
        reach = max(reach, i + nums[i]);
    }
    return true;
}`,
    python: `def can_jump(nums: list[int]) -> bool:
    reach = 0
    for i, jump in enumerate(nums):
        if i > reach:
            return False
        reach = max(reach, i + jump)
    return True`,
  },
  starterCode: {
    cpp: `bool canJump(vector<int>& nums) {\n    return false;\n}`,
    python: `def can_jump(nums: list[int]) -> bool:\n    return False`,
    typescript: `function canJump(nums: number[]): boolean {\n  return false;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Reachable', inputSummary: '[2,3,1,1,4]', expectedOutput: 'true' },
    { id: 'tc-2', label: 'Stuck at 0', inputSummary: '[3,2,1,0,4]', expectedOutput: 'false' },
  ],
};
