import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const editSchema = z.object({
  word1: z.string().trim().min(1).max(8),
  word2: z.string().trim().min(1).max(8),
});

type EditInput = z.infer<typeof editSchema>;

const EDIT_CODE = `function minDistance(a: string, b: string): number {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
      else dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[n][m];
}`;

function generateEditTrace({ word1, word2 }: EditInput): VisualizationTrace {
  const n = word1.length;
  const m = word2.length;
  const dp = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i]![0] = i;
  for (let j = 0; j <= m; j++) dp[0]![j] = j;
  const rowHeaders = ['∅', ...word1.split('')];
  const colHeaders = ['∅', ...word2.split('')];
  const snapshot = () => dp.map((r, i) => r.map((v, j) => ({ id: `c-${i}-${j}`, value: v })));
  const frames: StepFrame[] = [
    {
      stepIndex: 0,
      lineNumber: 5,
      lineNumbers: { cpp: 5, python: 5, typescript: 5 },
      explanation: `Initialized base cases: converting to/from empty prefix costs i or j edits.`,
      variables: { word1, word2 },
      visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshot() },
      highlights: {},
    },
  ];

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const eq = word1[i - 1] === word2[j - 1];
      dp[i]![j] = eq
        ? dp[i - 1]![j - 1]!
        : 1 + Math.min(dp[i - 1]![j]!, dp[i]![j - 1]!, dp[i - 1]![j - 1]!);
      frames.push({
        stepIndex: frames.length,
        lineNumber: eq ? 8 : 9,
        lineNumbers: { cpp: eq ? 8 : 9, python: eq ? 9 : 11, typescript: eq ? 8 : 9 },
        explanation: eq
          ? `'${word1[i - 1]}' == '${word2[j - 1]}': no edit needed → dp[${i}][${j}] = ${dp[i]![j]}.`
          : `'${word1[i - 1]}' != '${word2[j - 1]}': 1 + min(del=${dp[i - 1]![j]}, ins=${dp[i]![j - 1]}, rep=${dp[i - 1]![j - 1]}) = ${dp[i]![j]}.`,
        variables: { i, j, [`dp[${i}][${j}]`]: dp[i]![j]! },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshot() },
        highlights: { updated: [`c-${i}-${j}`] },
      });
    }
  }

  const ans = dp[n]![m]!;
  frames.push({
    stepIndex: frames.length,
    lineNumber: 12,
    lineNumbers: { cpp: 12, python: 12, typescript: 12 },
    explanation: `Minimum Edit Distance between "${word1}" and "${word2}" is ${ans}.`,
    variables: { result: ans },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshot(), resultSummary: `Edit Distance = ${ans}` },
    highlights: { solutionPath: [`c-${n}-${m}`] },
  });

  return { algorithmId: 'edit-distance', approachId: 'tabulation-2d', frames, finalResult: String(ans) };
}

export const editDistanceAlgorithm: AlgorithmDefinition<EditInput> = {
  id: 'edit-distance',
  slug: 'edit-distance',
  title: 'Edit Distance (Levenshtein)',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'String Transformation DP',
  difficulty: 'Hard',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  prerequisites: ['Longest Common Subsequence'],
  shortDescription: 'Find the minimum insertions, deletions, and replacements to convert word1 into word2.',
  problemStatement: 'Given two strings word1 and word2, return the minimum number of single-character operations (insert, delete, replace) required to convert word1 to word2.',
  inputFormat: 'Two strings word1 and word2 (max length 8 for grid).',
  outputFormat: 'Minimum edit operations.',
  visualExplanation: 'dp[i][j] transitions from top (delete), left (insert), or diagonal (replace/match).',
  examples: [
    { input: 'word1="horse", word2="ros"', output: '3', explanation: 'horse → rorse → rose → ros.' },
    { input: 'word1="abc", word2="abc"', output: '0', explanation: 'Identical strings require 0 edits.' },
  ],
  constraints: ['1 <= word1.length, word2.length <= 8'],
  intuition: ['Prefix-by-prefix optimal substructure over 3 edit operations.'],
  keyTakeaways: ['O(n · m) time and space; space reducible to O(min(n, m)).'],
  edgeCases: [{ label: 'Identical', input: 'word1="abc", word2="abc"', expected: '0' }],
  commonMistakes: ['Forgetting base cases `dp[i][0] = i` and `dp[0][j] = j`.'],
  interviewFollowUps: ['How do you reconstruct the exact sequence of edit operations?'],
  defaultInput: { word1: 'horse', word2: 'ros' },
  rawDefaultInputs: { word1: 'horse', word2: 'ros' },
  inputFields: [
    { key: 'word1', label: 'Word 1', placeholder: 'horse', type: 'text' },
    { key: 'word2', label: 'Word 2', placeholder: 'ros', type: 'text' },
  ],
  inputSchema: editSchema,
  parseRawInputs: (raw) => {
    const parsed = editSchema.safeParse({ word1: raw.word1 ?? '', word2: raw.word2 ?? '' });
    if (!parsed.success) return { success: false, error: 'Strings must be 1–8 chars.' };
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'tabulation-2d',
      name: '2D Levenshtein Tabulation (Optimal)',
      tier: 'optimal',
      description: 'Computes edit distance over all prefix pairs.',
      intuition: 'Minimum of insert, delete, replace.',
      pseudocode: `dp[i][0] = i; dp[0][j] = j\nfor i in 1..n, j in 1..m:\n  if a[i-1]==b[j-1]: dp[i][j] = dp[i-1][j-1]\n  else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])`,
      timeComplexity: 'O(n · m)',
      spaceComplexity: 'O(n · m)',
      complexityExplanation: 'Evaluates n × m cells.',
      codeLanguage: 'typescript',
      displayCode: EDIT_CODE,
      generateTrace: generateEditTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int minDistance(const string& a, const string& b) {
    int n = static_cast<int>(a.size()), m = static_cast<int>(b.size());
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 0; i <= n; ++i) dp[i][0] = i;
    for (int j = 0; j <= m; ++j) dp[0][j] = j;
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = dp[i - 1][j - 1];
            else dp[i][j] = 1 + min({dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]});
        }
    }
    return dp[n][m];
}`,
    python: `def min_distance(a: str, b: str) -> int:
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): dp[i][0] = i
    for j in range(m + 1): dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[n][m]`,
  },
  starterCode: {
    cpp: `int minDistance(string a, string b) {\n    return 0;\n}`,
    python: `def min_distance(a: str, b: str) -> int:\n    return 0`,
    typescript: `function minDistance(a: string, b: string): number {\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Standard', inputSummary: 'horse -> ros', expectedOutput: '3' },
    { id: 'tc-2', label: 'Identical', inputSummary: 'abc -> abc', expectedOutput: '0' },
  ],
};
