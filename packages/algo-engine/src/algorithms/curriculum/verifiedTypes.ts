export interface VerifiedPackDetail {
  verified: true;
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  constraints?: string[];
  cpp: string;
  python: string;
  sampleTestCases: Array<{
    id: string;
    label: string;
    inputSummary: string;
    expectedOutput: string;
  }>;
}
