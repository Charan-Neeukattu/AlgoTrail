import { z } from 'zod';
import type { AlgorithmDefinition, StepFrame, VisualizationTrace } from '../../types';

const lcsSchema = z.object({
  textA: z.string().trim().min(1, 'String A cannot be empty').max(10, 'Max length 10 for clear grid'),
  textB: z.string().trim().min(1, 'String B cannot be empty').max(10, 'Max length 10 for clear grid'),
});

type LcsInput = z.infer<typeof lcsSchema>;

const LCS_CODE = `function longestCommonSubsequence(a: string, b: string): number {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = 1 + dp[i - 1][j - 1];
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[n][m];
}`;

function snapshotRows(dp: number[][]) {
  return dp.map((row, i) =>
    row.map((val, j) => ({
      id: `c-${i}-${j}`,
      value: val,
    }))
  );
}

function generateLcsTrace({ textA, textB }: LcsInput): VisualizationTrace {
  const n = textA.length;
  const m = textB.length;
  const dp = Array.from({ length: n + 1 }, () => Array<number>(m + 1).fill(0));
  const rowHeaders = ['∅', ...textA.split('')];
  const colHeaders = ['∅', ...textB.split('')];
  const frames: StepFrame[] = [];
  const doneIds = new Set<string>();

  for (let i = 0; i <= n; i++) doneIds.add(`c-${i}-0`);
  for (let j = 0; j <= m; j++) doneIds.add(`c-0-${j}`);

  frames.push({
    stepIndex: 0,
    lineNumber: 3,
    lineNumbers: { cpp: 3, python: 3, typescript: 3 },
    explanation: `Initialize (${n + 1} × ${m + 1}) LCS table with 0s for empty prefixes.`,
    variables: { textA, textB, i: 0, j: 0 },
    visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshotRows(dp) },
    highlights: { done: Array.from(doneIds) },
  });

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const chA = textA[i - 1]!;
      const chB = textB[j - 1]!;
      const match = chA === chB;
      const cellId = `c-${i}-${j}`;
      const diagId = `c-${i - 1}-${j - 1}`;
      const topId = `c-${i - 1}-${j}`;
      const leftId = `c-${i}-${j - 1}`;

      frames.push({
        stepIndex: frames.length,
        lineNumber: match ? 7 : 9,
        lineNumbers: { cpp: match ? 6 : 7, python: match ? 7 : 9, typescript: match ? 7 : 9 },
        explanation: match
          ? `Match '${chA}' === '${chB}': take 1 + diagonal dp[${i - 1}][${j - 1}] (${dp[i - 1]![j - 1]}).`
          : `Mismatch '${chA}' !== '${chB}': take max(top dp[${i - 1}][${j}]=${dp[i - 1]![j]}, left dp[${i}][${j - 1}]=${dp[i]![j - 1]}).`,
        variables: { i, j, chA, chB, match },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshotRows(dp) },
        highlights: {
          active: [cellId],
          comparing: match ? [diagId] : [topId, leftId],
          done: Array.from(doneIds),
        },
      });

      dp[i]![j] = match
        ? 1 + (dp[i - 1]![j - 1] ?? 0)
        : Math.max(dp[i - 1]![j] ?? 0, dp[i]![j - 1] ?? 0);
      doneIds.add(cellId);

      frames.push({
        stepIndex: frames.length,
        lineNumber: match ? 8 : 10,
        lineNumbers: { cpp: match ? 6 : 7, python: match ? 7 : 9, typescript: match ? 8 : 10 },
        explanation: `Set dp[${i}][${j}] = ${dp[i]![j]}.`,
        variables: { i, j, [`dp[${i}][${j}]`]: dp[i]![j] ?? 0 },
        visualState: { kind: 'grid2d', rowHeaders, colHeaders, rows: snapshotRows(dp) },
        highlights: { updated: [cellId], done: Array.from(doneIds) },
      });
    }
  }

  const solutionPath: string[] = [];
  const chars: string[] = [];
  let r = n;
  let c = m;
  while (r > 0 && c > 0) {
    solutionPath.push(`c-${r}-${c}`);
    if (textA[r - 1] === textB[c - 1]) {
      chars.push(textA[r - 1]!);
      r--;
      c--;
    } else if ((dp[r - 1]![c] ?? 0) >= (dp[r]![c - 1] ?? 0)) {
      r--;
    } else {
      c--;
    }
  }
  const lcsStr = chars.reverse().join('');
  const length = dp[n]![m] ?? 0;

  frames.push({
    stepIndex: frames.length,
    lineNumber: 14,
    lineNumbers: { cpp: 10, python: 10, typescript: 14 },
    explanation: `LCS length is ${length} ("${lcsStr || '∅'}").`,
    variables: { length, lcs: lcsStr || '""' },
    visualState: {
      kind: 'grid2d',
      rowHeaders,
      colHeaders,
      rows: snapshotRows(dp),
      resultSummary: `LCS Length = ${length} ("${lcsStr}")`,
    },
    highlights: { done: Array.from(doneIds), solutionPath },
  });

  return {
    algorithmId: 'lcs',
    approachId: 'tabulation-2d',
    frames,
    finalResult: `${length} ("${lcsStr}")`,
  };
}

export const lcsAlgorithm: AlgorithmDefinition<LcsInput> = {
  id: 'lcs',
  slug: 'longest-common-subsequence',
  title: 'Longest Common Subsequence',
  topic: 'dynamic-programming',
  topicLabel: 'Dynamic Programming',
  subtopic: 'String DP',
  difficulty: 'Medium',
  catalogStatus: 'Production ready',
  visualizerKind: 'grid2d',
  legacyPreserved: true,
  prerequisites: ['2D Arrays', 'Recursion'],
  shortDescription:
    'Find the longest subsequence common to two strings while preserving relative character order.',
  problemStatement:
    'Given two strings A and B, return the length of their longest common subsequence (LCS). A subsequence is derived by deleting zero or more characters without changing the order of the remaining characters.',
  inputFormat: 'Two non-empty strings A and B.',
  outputFormat: 'Integer length of the longest common subsequence.',
  visualExplanation:
    'Rows correspond to prefixes of A and columns to prefixes of B. Matching characters step diagonally (+1); mismatches inherit the max of top or left.',
  examples: [
    { input: 'A = "ABCBDAB", B = "BDCAB"', output: '4 ("BCAB")', explanation: 'Characters B, C, A, B appear in order in both strings.' },
    { input: 'A = "ABC", B = "XYZ"', output: '0 ("")', explanation: 'No characters match, so the LCS length is 0.' },
  ],
  constraints: ['1 <= A.length, B.length <= 10 (visualization limit)'],
  intuition: [
    'Compare prefixes A[0..i-1] and B[0..j-1].',
    'If the last characters match, extend the diagonal subproblem dp[i-1][j-1] by 1.',
    'If they differ, take the better of dropping one character from A (top) or from B (left).',
  ],
  keyTakeaways: [
    'Foundation for diff tools, DNA sequence alignment, and Edit Distance.',
    'Backtracking from dp[n][m] reconstructs the actual subsequence.',
  ],
  edgeCases: [
    { label: 'Disjoint strings', input: 'A = "ABC", B = "XYZ"', expected: '0' },
    { label: 'Identical strings', input: 'A = "ALGO", B = "ALGO"', expected: '4' },
  ],
  commonMistakes: [
    'Confusing Longest Common Subsequence with Longest Common Substring (which resets to 0 on mismatch).',
  ],
  interviewFollowUps: [
    'How can you reduce space to O(min(n, m)) if you only need the length?',
    'How do you print all distinct LCS strings?',
  ],
  defaultInput: { textA: 'ABCBDAB', textB: 'BDCAB' },
  rawDefaultInputs: { textA: 'ABCBDAB', textB: 'BDCAB' },
  inputFields: [
    { key: 'textA', label: 'String A', placeholder: 'ABCBDAB', type: 'text' },
    { key: 'textB', label: 'String B', placeholder: 'BDCAB', type: 'text' },
  ],
  inputSchema: lcsSchema,
  parseRawInputs: (raw) => {
    const parsed = lcsSchema.safeParse({ textA: raw.textA ?? '', textB: raw.textB ?? '' });
    if (!parsed.success) {
      return { success: false, error: parsed.error.issues[0]?.message ?? 'Invalid strings.' };
    }
    return { success: true, data: parsed.data };
  },
  approaches: [
    {
      id: 'tabulation-2d',
      name: '2D Tabulation + Reconstruction',
      tier: 'optimal',
      description: 'Computes the prefix DP table and reconstructs a valid LCS string.',
      intuition: 'Match extends diagonal; mismatch takes max(top, left).',
      pseudocode: `for i from 1 to n:\n  for j from 1 to m:\n    if a[i-1] == b[j-1]: dp[i][j] = 1 + dp[i-1][j-1]\n    else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])`,
      timeComplexity: 'O(n · m)',
      spaceComplexity: 'O(n · m)',
      complexityExplanation: 'Each of the n × m table cells is computed in O(1) time.',
      codeLanguage: 'typescript',
      displayCode: LCS_CODE,
      generateTrace: generateLcsTrace,
    },
  ],
  verifiedSolutions: {
    cpp: `int longestCommonSubsequence(const string& a, const string& b) {
    int n = static_cast<int>(a.size()), m = static_cast<int>(b.size());
    vector<vector<int>> dp(n + 1, vector<int>(m + 1, 0));
    for (int i = 1; i <= n; ++i) {
        for (int j = 1; j <= m; ++j) {
            if (a[i - 1] == b[j - 1]) dp[i][j] = 1 + dp[i - 1][j - 1];
            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
    return dp[n][m];
}`,
    python: `def longest_common_subsequence(a: str, b: str) -> int:
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[n][m]`,
  },
  starterCode: {
    cpp: `int longestCommonSubsequence(string a, string b) {\n    // Write your solution here\n    return 0;\n}`,
    python: `def longest_common_subsequence(a: str, b: str) -> int:\n    # Write your solution here\n    return 0`,
    typescript: `function longestCommonSubsequence(a: string, b: string): number {\n  // Write your solution here\n  return 0;\n}`,
  },
  sampleTestCases: [
    { id: 'tc-1', label: 'Classic', inputSummary: 'A="ABCBDAB", B="BDCAB"', expectedOutput: '4' },
    { id: 'tc-2', label: 'No Common', inputSummary: 'A="ABC", B="XYZ"', expectedOutput: '0' },
  ],
};
