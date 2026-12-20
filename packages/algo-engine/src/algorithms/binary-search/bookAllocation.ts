import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';
import { parseNumberArray } from '../../utils/parse';

const booksSchema = z.object({
  pages: z.array(z.number().int().min(1).max(1000)).min(1).max(12),
  students: z.number().int().min(1).max(12),
});

type BooksInput = z.infer<typeof booksSchema>;

const BOOKS_CODE = `function allocateBooks(pages: number[], students: number): number {
  if (students > pages.length) return -1;
  let low = Math.max(...pages), high = pages.reduce((a, b) => a + b, 0);
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let count = 1, curr = 0;
    for (const p of pages) {
      if (curr + p > mid) { count++; curr = p; }
      else curr += p;
    }
    if (count <= students) high = mid;
    else low = mid + 1;
  }
  return low;
}`;

function generateBooksTrace({ pages, students }: BooksInput): VisualizationTrace {
  const items = pages.map((value, index) => ({ id: `a-${index}`, index, value }));
  if (students > pages.length) {
    return {
      algorithmId: 'book-allocation',
      approachId: 'bs-on-answer',
      frames: [
        {
          stepIndex: 0,
          lineNumber: 2,
          lineNumbers: { cpp: 2, python: 2, typescript: 2 },
          eventType: 'complete',
          explanation: `${students} students > ${pages.length} books; every student cannot get a book (-1).`,
          variables: { students, books: pages.length, result: -1 },
          visualState: { kind: 'array', items, pointers: [], resultSummary: 'Impossible (-1)' },
          highlights: {},
        },
      ],
      finalResult: '-1',
    };
  }

  let low = Math.max(...pages);
  let high = pages.reduce((a, b) => a + b, 0);
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 3,
      lineNumbers: { cpp: 3, python: 3, typescript: 3 },
      eventType: 'init',
      explanation: `Search min max-pages in [${low} .. ${high}] for ${students} students.`,
      variables: { low, high, students },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: {},
    },
  ];

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    let count = 1;
    let curr = 0;
    for (const p of pages) {
      if (curr + p > mid) {
        count++;
        curr = p;
      } else {
        curr += p;
      }
    }
    const ok = count <= students;
    frames.push({
      stepIndex: frames.length,
      lineNumber: ok ? 11 : 12,
      lineNumbers: { cpp: ok ? 11 : 12, python: ok ? 12 : 14, typescript: ok ? 11 : 12 },
      eventType: 'compare',
      explanation: `Cap mid = ${mid}: requires ${count} students (limit ${students}) → ${ok ? 'feasible, high=mid' : 'too many students, low=mid+1'}.`,
      variables: { low, high, maxPagesMid: mid, studentsNeeded: count, limitStudents: students, feasible: ok },
      visualState: { kind: 'array', items, pointers: [] },
      highlights: ok ? { done: items.map((x) => x.id) } : { comparing: items.map((x) => x.id) },
    });
    if (ok) high = mid;
    else low = mid + 1;
  }

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 14, python: 15, typescript: 14 },
    eventType: 'complete',
    explanation: `Minimum possible maximum pages per student is ${low}.`,
    variables: { minMaxPages: low },
    visualState: { kind: 'array', items, pointers: [], resultSummary: `Min Max Pages = ${low}` },
    highlights: { solutionPath: items.map((x) => x.id) },
  });

  return { algorithmId: 'book-allocation', approachId: 'bs-on-answer', frames, finalResult: String(low) };
}

export const bookAllocationAlgorithm: AlgorithmDefinition<BooksInput> = {
  id: 'book-allocation',
  slug: 'book-allocation',
  title: 'Book Allocation Problem',
  topic: 'binary-search',
  topicLabel: 'Binary Search',
  subtopic: 'Binary Search on Answers',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'array',
  prerequisites: ['Aggressive Cows (Max Min Distance)'],
  shortDescription: 'Allocate contiguous books to m students minimizing the maximum pages assigned.',
  problemStatement: 'Given pages[i] for n books and m students, allocate contiguous segments of books so every student gets at least one book and the maximum pages assigned to any student is minimized. Return -1 if m > n.',
  inputFormat: 'Integer array pages and integer students m.',
  outputFormat: 'Minimized maximum pages or -1.',
  visualExplanation: 'The lower bound is max(pages) and upper bound is sum(pages). Binary search the page cap mid and greedily count students needed.',
  examples: [
    { input: 'pages = [12, 34, 67, 90], students = 2', output: '113', explanation: 'Split as [12, 34, 67] (113 pages) and [90] (90 pages); the maximum workload is 113.' },
    { input: 'pages = [25, 46, 28, 49, 24], students = 4', output: '71', explanation: 'Split as [25, 46] (71), [28], [49], [24]; no allocation can achieve a lower max than 71.' },
  ],
  constraints: ['1 <= pages.length <= 10^5', '1 <= students'],
  intuition: ['Classic "minimize the maximum" contiguous partition binary search.'],
  keyTakeaways: ['Identical core logic to Split Array Largest Sum and Painter’s Partition.'],
  edgeCases: [{ label: 'More students than books', input: 'pages=[10, 20], students=3', expected: '-1' }],
  commonMistakes: ['Setting low = 0 instead of max(pages).'],
  interviewFollowUps: ['Can this also be solved with O(n * m) DP? Why is binary search better here?'],
  defaultInput: { pages: [12, 34, 67, 90], students: 2 },
  rawDefaultInputs: { pages: '12, 34, 67, 90', students: '2' },
  inputFields: [
    { key: 'pages', label: 'Book Pages', placeholder: '12, 34, 67, 90', type: 'number-array' },
    { key: 'students', label: 'Students (m)', placeholder: '2', type: 'number' },
  ],
  parseRawInputs: (raw) => {
    const arr = parseNumberArray(raw.pages ?? '', 1, 12);
    if (!arr) return { success: false, error: 'Pages must be 1–12 integers.' };
    const parsed = booksSchema.safeParse({ pages: arr, students: Number(raw.students) });
    return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Invalid pages or students.' };
  },
  inputSchema: booksSchema,
  approaches: [
    {
      id: 'bs-on-answer',
      name: 'Binary Search on Max Pages',
      tier: 'optimal',
      description: 'Binary search [max(pages)..sum(pages)] counting greedy contiguous partitions.',
      intuition: 'Higher page limits require fewer students.',
      pseudocode: 'binary search cap in [max..sum]; count partitions exceeding cap',
      timeComplexity: 'O(n log(sum - max))',
      spaceComplexity: 'O(1)',
      complexityExplanation: 'O(log S) binary search steps, each scanning n books.',
      codeLanguage: 'typescript',
      displayCode: BOOKS_CODE,
      generateTrace: generateBooksTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\nint main() {\n  int n, m; if (!(cin >> n >> m)) return 0;\n  vector<int> a(n); long long lo = 0, hi = 0;\n  for (int i = 0; i < n; i++) { cin >> a[i]; lo = max<long long>(lo, a[i]); hi += a[i]; }\n  if (m > n) { cout << -1; return 0; }\n  while (lo < hi) {\n    long long mid = lo + (hi - lo) / 2, curr = 0; int cnt = 1;\n    for (int p : a) { if (curr + p > mid) { cnt++; curr = p; } else curr += p; }\n    if (cnt <= m) hi = mid; else lo = mid + 1;\n  }\n  cout << lo;\n  return 0;\n}`,
    python: `import sys\ndata = list(map(int, sys.stdin.read().strip().split()))\nn, m = data[0], data[1]\na = data[2:2+n]\nif m > n:\n    print(-1)\nelse:\n    lo, hi = max(a), sum(a)\n    while lo < hi:\n        mid = (lo + hi) // 2\n        cnt, curr = 1, 0\n        for p in a:\n            if curr + p > mid:\n                cnt += 1\n                curr = p\n            else:\n                curr += p\n        if cnt <= m:\n            hi = mid\n        else:\n            lo = mid + 1\n    print(lo)`,
  },
  starterCode: {
    cpp: `#include <vector>\nusing namespace std;\nint findPages(vector<int>& arr, int m) {\n  // TODO\n  return -1;\n}`,
    python: `def find_pages(arr: list[int], m: int) -> int:\n    # TODO\n    return -1`,
    typescript: BOOKS_CODE,
  },
  sampleTestCases: [
    { id: 'tc-1', label: '4 Books, 2 Students', inputSummary: '4 2\n12 34 67 90', expectedOutput: '113' },
    { id: 'tc-2', label: 'Too Many Students', inputSummary: '2 3\n10 20', expectedOutput: '-1' },
  ],
};
