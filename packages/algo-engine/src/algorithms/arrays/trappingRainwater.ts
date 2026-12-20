import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const rainSchema = z.object({
  height: z.array(z.number().int().min(0).max(100)).min(1).max(14),
});

type RainInput = z.infer<typeof rainSchema>;

const RAIN_CODE = `function trap(height: number[]): number {
  let left = 0, right = height.length - 1;
  let leftMax = 0, rightMax = 0, water = 0;
  while (left < right) {
    if (height[left] <= height[right]) {
      leftMax = Math.max(leftMax, height[left]);
      water += leftMax - height[left];
      left++;
    } else {
      rightMax = Math.max(rightMax, height[right]);
      water += rightMax - height[right];
      right--;
    }
  }
  return water;
}`;

function generateRainTrace({ height }: RainInput): VisualizationTrace {
  const items = height.map((value, index) => ({ id: `a-${index}`, index, value }));
  let left = 0;
  let right = height.length - 1;
  let leftMax = 0;
  let rightMax = 0;
  let water = 0;

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 2, python: 2, typescript: 2 },
      eventType: 'init',
      explanation: `Initialize two pointers left=0, right=${right}, leftMax=0, rightMax=0, water=0.`,
      variables: { left, right, leftMax, rightMax, water },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: left, color: 'blue' },
          { name: 'R', index: right, color: 'violet' },
        ],
      },
      highlights: {},
    },
  ];

  while (left < right) {
    const hl = height[left]!;
    const hr = height[right]!;
    const moveLeft = hl <= hr;
    if (moveLeft) {
      leftMax = Math.max(leftMax, hl);
      const added = leftMax - hl;
      water += added;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 6,
        lineNumbers: { cpp: 6, python: 6, typescript: 6 },
        eventType: 'pointer-move',
        explanation: `h[L]=${hl} <= h[R]=${hr}: leftMax=${leftMax}, trap +${added} (total=${water}), L++.`,
        variables: { left, right, leftMax, rightMax, added, water },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            { name: 'L', index: left, color: 'blue' },
            { name: 'R', index: right, color: 'violet' },
          ],
        },
        highlights: added > 0 ? { updated: [`a-${left}`] } : { active: [`a-${left}`] },
      });
      left++;
    } else {
      rightMax = Math.max(rightMax, hr);
      const added = rightMax - hr;
      water += added;
      frames.push({
        stepIndex: frames.length,
        lineNumber: 10,
        lineNumbers: { cpp: 10, python: 10, typescript: 10 },
        eventType: 'pointer-move',
        explanation: `h[R]=${hr} < h[L]=${hl}: rightMax=${rightMax}, trap +${added} (total=${water}), R--.`,
        variables: { left, right, leftMax, rightMax, added, water },
        visualState: {
          kind: 'array',
          items,
          pointers: [
            { name: 'L', index: left, color: 'blue' },
            { name: 'R', index: right, color: 'violet' },
          ],
        },
        highlights: added > 0 ? { updated: [`a-${right}`] } : { active: [`a-${right}`] },
      });
      right--;
    }
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 15,
    lineNumbers: { cpp: 14, python: 13, typescript: 15 },
    eventType: 'complete',
    explanation: `Total rainwater trapped = ${water} units.`,
    variables: { totalWater: water },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Trapped Water = ${water}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'trapping-rainwater', approachId: 'two-pointers', frames, finalResult: String(water) };
}

export const trappingRainwaterAlgorithm: AlgorithmDefinition<RainInput> = {
  id: 'trapping-rainwater',
  slug: 'trapping-rainwater',
  title: 'Trapping Rainwater',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Two Pointers & Hard Arrays',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Two Sum'],
  shortDescription: 'Calculate total water trapped between elevation bars in O(n) time and O(1) space.',
  problemStatement: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
  inputFormat: 'Non-negative integer array height.',
  outputFormat: 'Total units of trapped water.',
  visualExplanation: 'Water above bar i equals min(maxLeft, maxRight) - height[i]. Moving the smaller boundary inward guarantees the opposite side has a wall at least as tall.',
  examples: [
    { input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]', output: '6', explanation: '6 unit squares of water are trapped across the valleys between taller bars.' },
    { input: 'height = [4,2,0,3,2,5]', output: '9', explanation: 'Left wall 4 and right wall 5 trap 2 + 4 + 1 + 2 = 9 units of water.' },
  ],
  constraints: ['1 <= height.length <= 2*10^4', '0 <= height[i] <= 10^5'],
  intuition: ['Two pointers eliminate the O(n) prefix/suffix max arrays.'],
  keyTakeaways: ['Always advance the side with the smaller current bar height.'],
  edgeCases: [{ label: 'Monotonic slope', input: 'height=[1, 2, 3, 4]', expected: '0' }],
  commonMistakes: ['Comparing leftMax vs rightMax instead of height[left] vs height[right].'],
  interviewFollowUps: ['Compare two-pointer O(1) space with monotonic stack O(n) space.'],
  defaultInput: { height: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] },
  rawDefaultInputs: { height: '0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1' },
  inputFields: [{ key: 'height', label: 'Bar Heights', placeholder: '0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.height ?? '', 1, 14);
    if (!arr) return { success: false, error: 'Heights must be 1–14 integers.' };
    const parsed = rainSchema.safeParse({ height: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Heights must be 0..100.' };
  },
  inputSchema: rainSchema,
  approaches: [
    {
      id: 'two-pointers',
      name: 'Two Pointers (O(1) Space)',
      tier: 'optimal',
      description: 'Inward two pointers tracking leftMax and rightMax.',
      intuition: 'Smaller side determines the bounding water height immediately.',
      pseudocode: 'while L<R: if h[L]<=h[R] trap(leftMax-h[L++]) else trap(rightMax-h[R--])',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single inward pass using 4 scalar variables.',
      codeLanguage: 'typescript',
      displayCode: RAIN_CODE,
      generateTrace: generateRainTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> h(n); for (int i = 0; i < n; i++) cin >> h[i];\n  int l = 0, r = n - 1, lm = 0, rm = 0; long long water = 0;\n  while (l < r) {\n    if (h[l] <= h[r]) { lm = max(lm, h[l]); water += lm - h[l]; l++; }\n    else { rm = max(rm, h[r]); water += rm - h[r]; r--; }\n  }\n  cout << water;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]\nh = data[1:1+n]\nl, r, lm, rm, water = 0, n - 1, 0, 0, 0\nwhile l < r:\n    if h[l] <= h[r]:\n        lm = max(lm, h[l])\n        water += lm - h[l]\n        l += 1\n    else:\n        rm = max(rm, h[r])\n        water += rm - h[r]\n        r -= 1\nprint(water)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint trap(vector<int>& height) {\n  // TODO\n  return 0;\n}`,
    python: `def trap(height: list[int]) -> int:\n    # TODO\n    return 0`,
    typescript: RAIN_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard Valley', inputSummary: '12\n0 1 0 2 1 0 1 3 2 1 2 1', expectedOutput: '6' },
    { id: 'tc-2', label: 'Ascending Slope', inputSummary: '4\n1 2 3 4', expectedOutput: '0' },
  ],
};
