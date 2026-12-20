import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const waterSchema = z.object({
  height: z.array(z.number().int().min(0).max(100)).min(2).max(12),
});

type WaterInput = z.infer<typeof waterSchema>;

const WATER_CODE = `function maxArea(height: number[]): number {
  let l = 0, r = height.length - 1, best = 0;
  while (l < r) {
    const area = Math.min(height[l], height[r]) * (r - l);
    best = Math.max(best, area);
    if (height[l] < height[r]) l++;
    else r--;
  }
  return best;
}`;

function generateWaterTrace({ height }: WaterInput): VisualizationTrace {
  const items = height.map((value, index) => ({ id: `a-${index}`, index, value }));
  let l = 0;
  let r = height.length - 1;
  let best = 0;
  let bestPair: [number, number] = [0, r];
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 3, typescript: 2 },
      eventType: 'init',
      explanation: `Start two pointers at widest container [0, ${r}].`,
      variables: { l, r, best },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: l, color: 'blue' },
          { name: 'R', index: r, color: 'violet' },
        ],
      },
      highlights: {},
    },
  ];

  while (l < r) {
    const hl = height[l]!;
    const hr = height[r]!;
    const area = Math.min(hl, hr) * (r - l);
    if (area > best) {
      best = area;
      bestPair = [l, r];
    }
    const moveL = hl < hr;
    frames.push({
      stepIndex: frames.length,
      lineNumber: moveL ? 6 : 7,
      lineNumbers: moveL ? { cpp: 10, python: 6, typescript: 6 } : { cpp: 10, python: 7, typescript: 7 },
      eventType: 'compare',
      explanation: `[${l}, ${r}] (h=${hl}, ${hr}): area = min(${hl},${hr}) * ${r - l} = ${area}, best=${best}. Move shorter ${moveL ? 'L++' : 'R--'}.`,
      variables: { l, r, area, best },
      visualState: {
        kind: 'array',
        items,
        pointers: [
          { name: 'L', index: l, color: 'blue' },
          { name: 'R', index: r, color: 'violet' },
        ],
      },
      highlights: { comparing: [`a-${l}`, `a-${r}`] },
    });
    if (moveL) l++;
    else r--;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 9,
    lineNumbers: { cpp: 12, python: 8, typescript: 9 },
    eventType: 'complete',
    explanation: `Maximum water container area = ${best} using lines [${bestPair[0]}, ${bestPair[1]}].`,
    variables: { maxArea: best },
    visualState: {
      kind: 'array',
      items,
      pointers: [
        { name: 'L', index: bestPair[0], color: 'emerald' },
        { name: 'R', index: bestPair[1], color: 'emerald' },
      ],
      resultSummary: `Max Area = ${best}`,
    },
    highlights: { solutionPath: [`a-${bestPair[0]}`, `a-${bestPair[1]}`] },
  });

  return { algorithmId: 'container-with-most-water', approachId: 'two-pointers', frames, finalResult: String(best) };
}

export const containerWithMostWaterAlgorithm: AlgorithmDefinition<WaterInput> = {
  id: 'container-with-most-water',
  slug: 'container-with-most-water',
  title: 'Container With Most Water',
  topic: 'sliding-window',
  topicLabel: 'Sliding Window',
  subtopic: 'Two Pointers',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Trapping Rainwater'],
  shortDescription: 'Pick two vertical lines maximizing min(h[l], h[r]) * (r - l) in O(n).',
  problemStatement: 'Given n non-negative integers height[i] representing vertical lines at x = i, find two lines that together with the x-axis form a container holding the most water.',
  inputFormat: 'Non-negative integer array height.',
  outputFormat: 'Maximum container area.',
  visualExplanation: 'Start at maximum width (0, n-1). Moving the taller line inward can only shrink width without raising height; only moving the shorter line inward can possibly increase area.',
  examples: [
    { input: 'height=[1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'Lines at index 1 (h=8) and 8 (h=7): min(8,7)*(8-1) = 49.' },
    { input: 'height=[4,1,4]', output: '8', explanation: 'Outer walls of height 4 span width 2 for area 8.' },
  ],
  constraints: ['2 <= n <= 10^5'],
  intuition: ['Greedy two-pointer narrowing safely prunes all pairs dominated by the shorter wall.'],
  keyTakeaways: ['O(n) time, O(1) space.'],
  edgeCases: [{ label: 'Equal walls', input: 'height=[4, 1, 4]', expected: '8' }],
  commonMistakes: ['Confusing Container With Most Water with Trapping Rainwater.'],
  interviewFollowUps: ['Prove why moving the shorter pointer never skips the global optimum.'],
  defaultInput: { height: [1, 8, 6, 2, 5, 4, 8, 3, 7] },
  rawDefaultInputs: { height: '1, 8, 6, 2, 5, 4, 8, 3, 7' },
  inputFields: [{ key: 'height', label: 'Line Heights', placeholder: '1, 8, 6, 2, 5, 4, 8, 3, 7', type: 'number-array' }],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.height ?? '', 2, 12);
    if (!arr) return { success: false, error: 'Provide 2–12 heights.' };
    const parsed = waterSchema.safeParse({ height: arr });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid heights.' };
  },
  inputSchema: waterSchema,
  approaches: [
    {
      id: 'two-pointers',
      name: 'Greedy Inward Two Pointers',
      tier: 'optimal',
      description: 'Advance the shorter vertical wall inward.',
      intuition: 'Area is bounded by the shorter wall; keeping it while shrinking width cannot improve.',
      pseudocode: 'while l<r: best=max(best, min(h[l],h[r])*(r-l)); if h[l]<h[r] l++ else r--',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'Single inward pass.',
      codeLanguage: 'typescript',
      displayCode: WATER_CODE,
      generateTrace: generateWaterTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n; if (!(cin >> n)) return 0;\n  vector<int> h(n); for (int i = 0; i < n; i++) cin >> h[i];\n  int l = 0, r = n - 1; long long best = 0;\n  while (l < r) {\n    best = max(best, 1LL * min(h[l], h[r]) * (r - l));\n    if (h[l] < h[r]) l++; else r--;\n  }\n  cout << best;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn = data[0]; h = data[1:1+n]\nl, r, best = 0, n - 1, 0\nwhile l < r:\n    best = max(best, min(h[l], h[r]) * (r - l))\n    if h[l] < h[r]: l += 1\n    else: r -= 1\nprint(best)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint maxArea(vector<int>& height) { return 0; }`,
    python: `def max_area(height: list[int]) -> int:\n    return 0`,
    typescript: WATER_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '9\n1 8 6 2 5 4 8 3 7', expectedOutput: '49' },
    { id: 'tc-2', label: 'Equal Ends', inputSummary: '3\n4 1 4', expectedOutput: '8' },
  ],
};
