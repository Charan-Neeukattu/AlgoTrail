import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const painterSchema = z.object({
  boards: z.array(z.number().int().min(1).max(1000)).min(1).max(12),
  painters: z.number().int().min(1).max(12),
});

type PainterInput = z.infer<typeof painterSchema>;

const PAINTER_CODE = `function paintersPartition(boards: number[], painters: number): number {
  let low = Math.max(...boards), high = boards.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let used = 1, curr = 0;
    for (const b of boards) {
      if (curr + b > mid) { used++; curr = b; }
      else curr += b;
    }
    if (used <= painters) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generatePainterTrace({ boards, painters }: PainterInput): VisualizationTrace {
  const items = boards.map((value, index) => ({ id: `a-${index}`, index, value }));
  let low = Math.max(...boards);
  let high = boards.reduce((a, b) => a + b, 0);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 2,
      lineNumbers: { cpp: 7, python: 4, typescript: 2 },
      eventType: 'init',
      explanation: `Search min max-board-time in [${low} .. ${high}] for ${painters} painters.`,
      variables: { low, high, painters },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let used = 1;
    let curr = 0;
    for (const b of boards) {
      if (curr + b > mid) {
        used++;
        curr = b;
      } else {
        curr += b;
      }
    }
    const ok = used <= painters;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 10 : 11,
      lineNumbers: ok ? { cpp: 11, python: 14, typescript: 10 } : { cpp: 11, python: 16, typescript: 11 },
      eventType: 'compare',
      explanation: `Time cap mid = ${mid}: needs ${used} painters (have ${painters}) → ${ok ? 'feasible, high=mid' : 'not enough painters, low=mid+1'}.`,
      variables: { low, high, timeMid: mid, paintersNeeded: used, painters, feasible: ok },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: items.map((x) => x.id) } : { comparing: items.map((x) => x.id) },
    });
    if (ok) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 13,
    lineNumbers: { cpp: 13, python: 17, typescript: 13 },
    eventType: 'complete',
    explanation: `Minimum time to paint all boards = ${low}.`,
    variables: { minTime: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Time = ${low}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'painters-partition', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const paintersPartitionAlgorithm: AlgorithmDefinition<PainterInput> = {
  id: 'painters-partition',
  slug: 'painters-partition',
  title: 'Painter’s Partition Problem',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Book Allocation Problem'],
  shortDescription: 'Paint contiguous boards with k painters minimizing total completion time.',
  problemStatement: 'Given n boards of lengths boards[i] and k painters (each painting 1 unit per unit time, contiguous boards only), find the minimum time required to paint all boards.',
  inputFormat: 'Positive integer array boards and integer k.',
  outputFormat: 'Minimum total painting time.',
  visualExplanation: 'Binary search the maximum board sum assigned to any painter between max(boards) and sum(boards).',
  examples: [
    { input: 'boards=[10, 20, 30, 40], painters=2', output: '60', explanation: 'Painter 1: [10,20,30]=60, Painter 2: [40]=40.' },
    { input: 'boards=[5, 10], painters=4', output: '10', explanation: 'Extra painters stay idle; minimum time is max board length 10.' },
  ],
  constraints: ['1 <= boards.length <= 10^5', '1 <= k <= 10^5'],
  intuition: ['Even if k > boards.length, extra painters simply remain idle; answer is still max(boards).'],
  keyTakeaways: ['Notice unlike Book Allocation, k > n does not return -1 here.'],
  edgeCases: [{ label: 'More painters than boards', input: 'boards=[5, 10], painters=4', expected: '10' }],
  commonMistakes: ['Returning -1 when painters > boards.length.'],
  interviewFollowUps: ['What if each painter paints at speed B units/sec? (Multiply final answer by B).'],
  defaultInput: { boards: [10, 20, 30, 40], painters: 2 },
  rawDefaultInputs: { boards: '10, 20, 30, 40', painters: '2' },
  inputFields: [
    { key: 'boards', label: 'Board Lengths', placeholder: '10, 20, 30, 40', type: 'number-array' },
    { key: 'painters', label: 'Painters (k)', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.boards ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Boards must be 1–12 integers.' };
    const parsed = painterSchema.safeParse({ boards: arr, painters: Number(raw.painters) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid boards or painters.' };
  },
  inputSchema: painterSchema,
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Partition Time',
      tier: 'optimal',
      description: 'Binary search [max(boards)..sum(boards)] checking greedy painter count.',
      intuition: 'Higher time limit reduces number of painters needed.',
      pseudocode: 'binary search cap in [max..sum]; count painters needed',
      timeComplexity: 'O(n log(sum))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(log S) iterations of O(n) greedy scan.',
      codeLanguage: 'typescript',
      displayCode: PAINTER_CODE,
      generateTrace: generatePainterTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, k; if (!(cin >> n >> k)) return 0;\n  vector<int> a(n); long long lo = 0, hi = 0;\n  for (int i = 0; i < n; i++) { cin >> a[i]; lo = max<long long>(lo, a[i]); hi += a[i]; }\n  while (lo < hi) {\n    long long mid = lo + (hi - lo) / 2, curr = 0; int cnt = 1;\n    for (int b : a) { if (curr + b > mid) { cnt++; curr = b; } else curr += b; }\n    if (cnt <= k) hi = mid; else lo = mid + 1;\n  }\n  cout << lo;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, k = data[0], data[1]\na = data[2:2+n]\nlo, hi = max(a), sum(a)\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    cnt, curr = 1, 0\n    for b in a:\n        if curr + b > mid:\n            cnt += 1\n            curr = b\n        else:\n            curr += b\n    if cnt <= k:\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint paintersPartition(vector<int>& boards, int k) {\n  // TODO\n  return 0;\n}`,
    python: `def painters_partition(boards: list[int], k: int) -> int:\n    # TODO\n    return 0`,
    typescript: PAINTER_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '4 Boards, 2 Painters', inputSummary: '4 2\n10 20 30 40', expectedOutput: '60' },
    { id: 'tc-2', label: 'Extra Painters', inputSummary: '2 4\n5 10', expectedOutput: '10' },
  ],
};
