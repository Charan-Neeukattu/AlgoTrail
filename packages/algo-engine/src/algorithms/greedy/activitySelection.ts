import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const actSchema = z.object({
  intervals: z.array(z.tuple([z.number().int(), z.number().int()])).min(1).max(8),
});

type ActInput = z.infer<typeof actSchema>;

const ACT_CODE = `function maxActivities(intervals: number[][]): number {
  intervals.sort((a, b) => a[1] - b[1]);
  let count = 0, lastEnd = -Infinity;
  for (const [s, e] of intervals) {
    if (s >= lastEnd) {
      count++;
      lastEnd = e;
    }
  }
  return count;
}`;

function generateActTrace({ intervals }: ActInput): VisualizationTrace {
  const sorted = [...intervals].sort((a, b) => a[1] - b[1]);
  const items = sorted.map(([s, e], idx) => ({ id: `a-${idx}`, index: idx, value: `[${s},${e}]` }));
  let count = 0;
  let lastEnd = -Infinity;
  const pickedIds: string[] = [];
  const frames: StepFrame[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const [s, e] = sorted[i]!;
    const ok = s >= lastEnd;
    if (ok) {
      count++;
      lastEnd = e;
      pickedIds.push(`a-${i}`);
    }
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 6 : 4,
      lineNumbers: ok ? { cpp: 5, python: 7, typescript: 6 } : { cpp: 5, python: 5, typescript: 4 },
      explanation: ok
        ? `Pick [${s},${e}] (starts >= ${lastEnd === e ? '-∞/prev' : lastEnd}) → count=${count}, lastEnd=${e}.`
        : `Skip [${s},${e}] (overlaps with lastEnd=${lastEnd}).`,
      variables: { i, interval: `[${s},${e}]`, count, lastEnd },
      visualState: { kind: 'array', items, pointers: [{ name: 'i', index: i, color: ok ? 'emerald' : 'amber' }] },
      highlights: { solutionPath: [...pickedIds], ...(!ok ? { active: [`a-${i}`] } : {}) },
    });
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 10,
    lineNumbers: { cpp: 7, python: 9, typescript: 10 },
    explanation: `Maximum non-overlapping activities = ${count}.`,
    variables: { result: count },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Max Activities = ${count}` },
    highlights: { solutionPath: pickedIds },
  });

  return { algorithmId: 'activity-selection', approachId: 'earliest-finish', frames, finalResult: String(count) };
}

export const activitySelectionAlgorithm: AlgorithmDefinition<ActInput> = {
  id: 'activity-selection',
  slug: 'activity-selection-greedy',
  title: 'Activity Selection (Greedy)',
  topic: 'greedy',
  topicLabel: 'Greedy Algorithms',
  subtopic: 'Interval Scheduling',
  difficulty: 'Easy',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Sorting'],
  shortDescription: 'Select the maximum number of non-overlapping intervals by sorting by finish time.',
  problemStatement: 'Given intervals [start, end], return the maximum number of mutually non-overlapping activities (touching endpoints allowed).',
  inputFormat: 'Intervals as "1-3, 2-5, 4-7, 6-9".',
  outputFormat: 'Maximum count of non-overlapping activities.',
  visualExplanation: 'Always picking the compatible activity that finishes earliest leaves the largest remaining time for future activities.',
  examples: [
    { input: '1-3, 2-5, 4-7, 6-9', output: '2', explanation: 'Pick [1,3] and [4,7] (or [6,9]).' },
    { input: '1-10, 2-9, 3-8', output: '1', explanation: 'All intervals overlap, so only 1 activity can be scheduled.' },
  ],
  constraints: ['1 <= intervals.length <= 8'],
  intuition: ['Earliest finish time is provably greedy-optimal via an exchange argument.'],
  keyTakeaways: ['O(n log n) time; sorting by start time or duration fails!'],
  edgeCases: [{ label: 'All overlap', input: '1-10, 2-9, 3-8', expected: '1' }],
  commonMistakes: ['Sorting by start time or shortest duration instead of earliest end time.'],
  interviewFollowUps: ['What if each interval has a weight/profit? (Weighted Interval Scheduling → DP + Binary Search).'],
  defaultInput: { intervals: [[1, 3], [2, 5], [4, 7], [6, 9]] },
  rawDefaultInputs: { intervals: '1-3, 2-5, 4-7, 6-9' },
  inputFields: [{ key: 'intervals', label: 'Activities (start-end)', placeholder: '1-3, 2-5, 4-7, 6-9', type: 'text' }],
  inputSchema: actSchema,
  parseRawInputs: (raw) => {
    const parts = (raw.intervals ?? '').split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length < 1 || parts.length > 8) return { success: false, error: 'Provide 1–8 intervals.' };
    const intervals: Array<[number, number]> = [];
    for (const p of parts) {
      const m = /^(-?\d+)\s*-\s*(-?\d+)$/.exec(p);
      if (!m) return { success: false, error: `Invalid interval "${p}".` };
      intervals.push([Number(m[1]), Number(m[2])]);
    }
    return { success: true, data: { intervals } };
  },
  approaches: [
    {
      id: 'earliest-finish',
      name: 'Earliest Finish Time Greedy (Optimal)',
      tier: 'optimal',
      description: 'Sorts by end time and greedily selects compatible intervals.',
      intuition: 'Finish earliest to maximize remaining schedule.',
      pseudocode: `sort(intervals by end)\ncount = 0, lastEnd = -INF\nfor [s, e] in intervals:\n  if s >= lastEnd: count++; lastEnd = e`,
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(n log n) sort + O(n) scan.',
      codeLanguage: 'typescript',
      displayCode: ACT_CODE,
      generateTrace: generateActTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int maxActivities(vector<pair<int, int>> intervals) {
    sort(intervals.begin(), intervals.end(), [](auto& a, auto& b) { return a.second < b.second; });
    int count = 0, lastEnd = INT_MIN;
    for (auto [s, e] : intervals) {
        if (s >= lastEnd) { ++count; lastEnd = e; }
    }
    return count;
}`,
    python: `def max_activities(intervals: list[tuple[int, int]]) -> int:
    intervals_sorted = sorted(intervals, key=lambda x: x[1])
    count = 0
    last_end = float('-inf')
    for s, e in intervals_sorted:
        if s >= last_end:
            count += 1
            last_end = e
    return count`,
  },
  starterCode: {
    cpp: `int maxActivities(vector<pair<int, int>>& intervals) {\n    return 0;\n}`,
    python: `def max_activities(intervals: list[tuple[int, int]]) -> int:\n    return 0`,
    typescript: `function maxActivities(intervals: number[][]): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: '1-3, 2-5, 4-7, 6-9', expectedOutput: '2' },
    { id: 'tc-2', label: 'All Overlap', inputSummary: '1-10, 2-9, 3-8', expectedOutput: '1' },
  ],
};
