import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const intervalSchema = z.object({
  intervals: z.array(z.tuple([z.number().int(), z.number().int()])).min(1).max(8),
});

type IntervalInput = z.infer<typeof intervalSchema>;

const MERGE_CODE = `function mergeIntervals(intervals: number[][]): number[][] {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const last = merged[merged.length - 1];
    if (intervals[i][0] <= last[1]) {
      last[1] = Math.max(last[1], intervals[i][1]);
    } else {
      merged.push(intervals[i]);
    }
  }
  return merged;
}`;

function generateMergeIntervalsTrace({ intervals }: IntervalInput): VisualizationTrace {
  const sorted = [...intervals].map(([s, e]) => (s <= e ? [s, e] : [e, s]) as [number, number]).sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [sorted[0]!];

  const toItems = (list: Array<[number, number]>) =>
    list.map(([s, e], idx) => ({ id: `m-${idx}`, index: idx, value: `[${s},${e}]` }));

  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 2, python: 2, typescript: 3 },
      explanation: `Sorted intervals by start time. Seed merged with [${sorted[0]![0]}, ${sorted[0]![1]}].`,
      variables: { mergedCount: 1 },
      visualState: { kind: 'array', items: toItems(merged), pointers: [] },
      highlights: { done: ['m-0'] },
    },
  ];

  for (let i = 1; i < sorted.length; i++) {
    const [curS, curE] = sorted[i]!;
    const last = merged[merged.length - 1]!;
    if (curS <= last[1]) {
      last[1] = Math.max(last[1], curE);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 7,
        lineNumbers: { cpp: 8, python: 8, typescript: 7 },
        explanation: `[${curS},${curE}] overlaps with [${last[0]},${last[1]}] → extended end to ${last[1]}.`,
        variables: { i, current: `[${curS},${curE}]`, mergedEnd: last[1] },
        visualState: { kind: 'array', items: toItems(merged), pointers: [{ name: 'last', index: merged.length - 1, color: 'cyan' }] },
        highlights: { updated: [`m-${merged.length - 1}`] },
      });
    } else {
      merged.push([curS, curE]);
      frames.push({
        stepIndex: frames.length,
        lineNumber: 9,
        lineNumbers: { cpp: 6, python: 6, typescript: 9 },
        explanation: `[${curS},${curE}] does not overlap → append new interval.`,
        variables: { i, current: `[${curS},${curE}]`, mergedCount: merged.length },
        visualState: { kind: 'array', items: toItems(merged), pointers: [{ name: 'new', index: merged.length - 1, color: 'emerald' }] },
        highlights: { updated: [`m-${merged.length - 1}`] },
      });
    }
  }

  const finalStr = merged.map(([s, e]) => `[${s},${e}]`).join(' ');
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 11, python: 9, typescript: 12 },
    explanation: `Merged into ${merged.length} non-overlapping interval(s): ${finalStr}.`,
    variables: { result: finalStr },
    visualState: { kind: 'array', items: toItems(merged), pointers: [], resultSummary: finalStr },
    highlights: { solutionPath: merged.map((_, idx) => `m-${idx}`) },
  });

  return { algorithmId: 'merge-intervals', approachId: 'sort-scan', frames, finalResult: finalStr };
}

export const mergeIntervalsAlgorithm: AlgorithmDefinition<IntervalInput> = {
  id: 'merge-intervals',
  slug: 'merge-intervals',
  title: 'Merge Overlapping Intervals',
  topic: 'arrays',
  topicLabel: 'Arrays',
  subtopic: 'Interval Scheduling',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Sorting'],
  shortDescription: 'Sort intervals by start time and merge all overlapping ranges.',
  problemStatement: 'Given a collection of intervals [start, end], merge all overlapping intervals and return an array of the non-overlapping intervals covering all input intervals.',
  inputFormat: 'Pairs of integers formatted as "1-3, 2-6, 8-10, 15-18".',
  outputFormat: 'Merged non-overlapping intervals.',
  visualExplanation: 'Sorting by start time ensures any overlapping interval must overlap with the last interval in the merged list.',
  examples: [
    { input: '[1,3], [2,6], [8,10], [15,18]', output: '[1,6], [8,10], [15,18]', explanation: '[1,3] and [2,6] overlap and merge into [1,6].' },
    { input: '[1,4], [4,5]', output: '[1,5]', explanation: 'Touching endpoints at 4 merge into [1,5].' },
  ],
  constraints: ['1 <= intervals.length <= 8'],
  intuition: ['Once sorted by start, we only compare each interval against the tail of the merged list.'],
  keyTakeaways: ['O(n log n) time dominated by sorting.'],
  edgeCases: [{ label: 'Touching boundaries', input: '1-4, 4-5', expected: '[1,5]' }],
  commonMistakes: ['Setting `last[1] = cur[1]` instead of `max(last[1], cur[1])` when one interval is nested inside another.'],
  interviewFollowUps: ['How do you insert a new interval into an already sorted list in O(n)?'],
  defaultInput: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] },
  rawDefaultInputs: { intervals: '1-3, 2-6, 8-10, 15-18' },
  inputFields: [{ key: 'intervals', label: 'Intervals (start-end, comma-separated)', placeholder: '1-3, 2-6, 8-10, 15-18', type: 'text' }],
  inputSchema: intervalSchema,
  parseRawInputs: (raw) => {
    const parts = (raw.intervals ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length < 1 || parts.length > 8) return { success: false, error: 'Provide 1–8 intervals like "1-3, 2-6".' };
    const intervals: Array<[number, number]> = [];
    for (const p of parts) {
      const m = /^(-?\d+)\s*-\s*(-?\d+)$/.exec(p);
      if (!m) return { success: false, error: `Invalid interval "${p}". Use "start-end" format.` };
      intervals.push([Number(m[1]), Number(m[2])]);
    }
    return { success: true, data: { intervals } };
  },
  approaches: [
    {
      id: 'sort-scan',
      name: 'Sort by Start + Linear Merge (Optimal)',
      tier: 'optimal',
      description: 'Sorts intervals by start coordinate and merges overlapping tails.',
      intuition: 'Sorted starts guarantee all overlaps are contiguous.',
      pseudocode: `sort(intervals by start)\nmerged = [intervals[0]]\nfor [s, e] in intervals[1:]:\n  if s <= merged[-1][1]: merged[-1][1] = max(merged[-1][1], e)\n  else: merged.append([s, e])`,
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      complexityExplanation: 'O(n log n) sort + O(n) single pass.',
      codeLanguage: 'typescript',
      displayCode: MERGE_CODE,
      generateTrace: generateMergeIntervalsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `vector<vector<int>> mergeIntervals(vector<vector<int>> intervals) {
    sort(intervals.begin(), intervals.end());
    vector<vector<int>> merged;
    for (const auto& iv : intervals) {
        if (merged.empty() || merged.back()[1] < iv[0]) {
            merged.push_back(iv);
        } else {
            merged.back()[1] = max(merged.back()[1], iv[1]);
        }
    }
    return merged;
}`,
    python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals_sorted = sorted(intervals, key=lambda x: x[0])
    merged: list[list[int]] = []
    for s, e in intervals_sorted:
        if not merged or merged[-1][1] < s:
            merged.append([s, e])
        else:
            merged[-1][1] = max(merged[-1][1], e)
    return merged`,
  },
  starterCode: {
    cpp: `vector<vector<int>> mergeIntervals(vector<vector<int>> intervals) {\n    return {};\n}`,
    python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:\n    return []`,
    typescript: `function mergeIntervals(intervals: number[][]): number[][] {\n  return [];\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '1-3, 2-6, 8-10, 15-18', expectedOutput: '[1,6] [8,10] [15,18]' },
    { id: 'tc-2', label: 'Touching', inputSummary: '1-4, 4-5', expectedOutput: '[1,5]' },
  ],
};
