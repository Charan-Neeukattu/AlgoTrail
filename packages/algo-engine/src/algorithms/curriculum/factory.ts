import { z } from 'zod';
import type {
  AlgorithmDefinition,
  Difficulty,
  StepFrame,
  TopicId,
  VisualizationTrace,
  VisualizerKind,
} from '../../types';
import { parseNumberArray } from '../../utils/parse';

export interface SimpleArraySpec {
  id: string;
  title: string;
  topic: TopicId;
  topicLabel: string;
  subtopic: string;
  difficulty: Difficulty;
  visualizerKind?: VisualizerKind;
  prerequisites?: string[];
  shortDescription: string;
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  visualExplanation: string;
  exampleIn: string;
  exampleOut: string;
  exampleWhy: string;
  constraints: string[];
  intuition: string[];
  takeaway: string;
  mistake: string;
  followUp: string;
  timeComplexity: string;
  spaceComplexity: string;
  approachName: string;
  pseudocode: string;
  displayCode: string;
  cpp: string;
  python: string;
  defaultNums: number[];
  rawLabel?: string;
  solve: (nums: number[]) => { result: string; steps: Array<{ msg: string; vars: Record<string, string | number | boolean>; activeIdx?: number; itemsOverride?: Array<number | string> }> };
  testCases: Array<{ label: string; inputSummary: string; expectedOutput: string }>;
}

const numArrSchema = z.object({
  nums: z.array(z.number().int().min(-10000).max(10000)).min(1).max(14),
});

export function makeArrayAlgo(spec: SimpleArraySpec): AlgorithmDefinition<{ nums: number[] }> {
  const kind = spec.visualizerKind ?? 'array';

  const generateTrace = ({ nums }: { nums: number[] }): VisualizationTrace => {
    const { result, steps } = spec.solve(nums);
    const makeVisual = (arr: Array<number | string>, activeIdx?: number, summary?: string) => {
      if (kind === 'grid1d') {
        return {
          kind: 'grid1d' as const,
          cells: arr.map((value, idx) => ({ id: `c-${idx}`, label: `i=${idx}`, value })),
          ...(summary ? { resultSummary: summary } : {}),
        };
      }
      if (kind === 'linked-list') {
        return {
          kind: 'linked-list' as const,
          nodes: arr.map((value, index) => ({
            id: `n-${index}`,
            index,
            value,
            nextIndex: index + 1 < arr.length ? index + 1 : null,
          })),
          pointers: activeIdx !== undefined && activeIdx < arr.length ? [{ name: 'curr', index: activeIdx, color: 'cyan' as const }] : [],
          ...(summary ? { resultSummary: summary } : {}),
        };
      }
      return {
        kind: 'array' as const,
        items: arr.map((value, index) => ({ id: `a-${index}`, index, value })),
        pointers: activeIdx !== undefined && activeIdx < arr.length ? [{ name: 'i', index: activeIdx, color: 'cyan' as const }] : [],
        ...(summary ? { resultSummary: summary } : {}),
      };
    };

    const frames: StepFrame[] = steps.map((st, idx) => ({
      stepIndex: idx,
      lineNumber: idx === 0 ? 1 : Math.min(12, idx + 2),
      eventType: idx === 0 ? 'init' : idx === steps.length - 1 ? 'complete' : 'update',
      explanation: st.msg,
      variables: st.vars,
      visualState: makeVisual(st.itemsOverride ?? nums, st.activeIdx, idx === steps.length - 1 ? `Result = ${result}` : undefined),
      highlights:
        st.activeIdx !== undefined
          ? { [kind === 'grid1d' ? 'updated' : 'active']: [`${kind === 'grid1d' ? 'c' : kind === 'linked-list' ? 'n' : 'a'}-${st.activeIdx}`] }
          : {},
    }));

    if (frames.length === 0) {
      frames.push({
        stepIndex: 0,
        lineNumber: 1,
        eventType: 'complete',
        explanation: `Computed result = ${result}.`,
        variables: { result },
        visualState: makeVisual(nums, undefined, `Result = ${result}`),
        highlights: {},
      });
    }

    return { algorithmId: spec.id, approachId: 'optimal', frames, finalResult: result };
  };

  return {
    id: spec.id,
    slug: spec.id,
    title: spec.title,
    topic: spec.topic,
    topicLabel: spec.topicLabel,
    subtopic: spec.subtopic,
    difficulty: spec.difficulty,
    catalogStatus: 'Production ready',
    visualizerKind: kind,
    prerequisites: spec.prerequisites ?? [],
    shortDescription: spec.shortDescription,
    problemStatement: spec.problemStatement,
    inputFormat: spec.inputFormat,
    outputFormat: spec.outputFormat,
    visualExplanation: spec.visualExplanation,
    examples: [{ input: spec.exampleIn, output: spec.exampleOut, explanation: spec.exampleWhy }],
    constraints: spec.constraints,
    intuition: spec.intuition,
    keyTakeaways: [spec.takeaway],
    edgeCases: [{ label: spec.testCases[0]?.label ?? 'Edge Case', input: spec.testCases[0]?.inputSummary ?? '', expected: spec.testCases[0]?.expectedOutput ?? '' }],
    commonMistakes: [spec.mistake],
    interviewFollowUps: [spec.followUp],
    defaultInput: { nums: spec.defaultNums },
    rawDefaultInputs: { nums: spec.defaultNums.join(', ') },
    inputFields: [{ key: 'nums', label: spec.rawLabel ?? 'Input Values', placeholder: spec.defaultNums.join(', '), type: 'number-array' }],
    parseRawInputs: (raw) => {
      const arr = parseNumberArray(raw.nums ?? '', 1, 14);
      if (!arr) return { success: false, error: 'Provide 1–14 integers.' };
      const parsed = numArrSchema.safeParse({ nums: arr });
      return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be in [-10000, 10000].' };
    },
    inputSchema: numArrSchema,
    approaches: [
      {
        id: 'optimal',
        name: spec.approachName,
        tier: 'optimal',
        description: spec.shortDescription,
        intuition: spec.intuition[0] ?? spec.shortDescription,
        pseudocode: spec.pseudocode,
        timeComplexity: spec.timeComplexity,
        spaceComplexity: spec.spaceComplexity,
        complexityExplanation: `Time: ${spec.timeComplexity}, Space: ${spec.spaceComplexity}.`,
        codeLanguage: 'typescript',
        displayCode: spec.displayCode,
        generateTrace,
      },
    ],
    verifiedSolutions: { cpp: spec.cpp, python: spec.python },
    starterCode: {
      cpp: `// ${spec.title}\n#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n  // TODO\n  return 0;\n}`,
      python: `# ${spec.title}\ndef solve():\n    pass`,
      typescript: spec.displayCode,
    },
    sampleTestCases: spec.testCases.map((tc, i) => ({ id: `tc-${i + 1}`, ...tc })),
  };
}

export interface SimpleTextSpec {
  id: string;
  title: string;
  topic: TopicId;
  topicLabel: string;
  subtopic: string;
  difficulty: Difficulty;
  visualizerKind?: VisualizerKind;
  prerequisites?: string[];
  shortDescription: string;
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  visualExplanation: string;
  exampleIn: string;
  exampleOut: string;
  exampleWhy: string;
  constraints: string[];
  intuition: string[];
  takeaway: string;
  mistake: string;
  followUp: string;
  timeComplexity: string;
  spaceComplexity: string;
  approachName: string;
  pseudocode: string;
  displayCode: string;
  cpp: string;
  python: string;
  defaultText: string;
  rawLabel?: string;
  solve: (text: string) => { result: string; steps: Array<{ msg: string; vars: Record<string, string | number | boolean>; activeIdx?: number; tokensOverride?: string[] }> };
  testCases: Array<{ label: string; inputSummary: string; expectedOutput: string }>;
}

const textSchema = z.object({ text: z.string().trim().min(1).max(48) });

export function makeTextAlgo(spec: SimpleTextSpec): AlgorithmDefinition<{ text: string }> {
  const kind = spec.visualizerKind ?? 'array';

  const generateTrace = ({ text }: { text: string }): VisualizationTrace => {
    const { result, steps } = spec.solve(text);
    const baseTokens = text.split('');
    const frames: StepFrame[] = steps.map((st, idx) => {
      const toks = st.tokensOverride ?? baseTokens;
      return {
        stepIndex: idx,
        lineNumber: idx === 0 ? 1 : Math.min(12, idx + 2),
        eventType: idx === 0 ? 'init' : idx === steps.length - 1 ? 'complete' : 'update',
        explanation: st.msg,
        variables: st.vars,
        visualState:
          kind === 'stack-queue'
            ? {
                kind: 'stack-queue',
                mode: 'stack',
                inputTokens: baseTokens.map((t, i) => ({ id: `t-${i}`, label: t, processed: i <= (st.activeIdx ?? 0), active: i === st.activeIdx })),
                structure: toks.map((t, i) => ({ id: `s-${i}`, label: t })),
                ...(idx === steps.length - 1 ? { resultSummary: result } : {}),
              }
            : {
                kind: 'array',
                items: toks.map((value, index) => ({ id: `a-${index}`, index, value })),
                pointers: st.activeIdx !== undefined && st.activeIdx < toks.length ? [{ name: 'i', index: st.activeIdx, color: 'cyan' }] : [],
                ...(idx === steps.length - 1 ? { resultSummary: result } : {}),
              },
        highlights:
          st.activeIdx !== undefined ? { active: [`${kind === 'stack-queue' ? 's' : 'a'}-${st.activeIdx}`] } : {},
      };
    });

    return { algorithmId: spec.id, approachId: 'optimal', frames, finalResult: result };
  };

  return {
    id: spec.id,
    slug: spec.id,
    title: spec.title,
    topic: spec.topic,
    topicLabel: spec.topicLabel,
    subtopic: spec.subtopic,
    difficulty: spec.difficulty,
    catalogStatus: 'Production ready',
    visualizerKind: kind,
    prerequisites: spec.prerequisites ?? [],
    shortDescription: spec.shortDescription,
    problemStatement: spec.problemStatement,
    inputFormat: spec.inputFormat,
    outputFormat: spec.outputFormat,
    visualExplanation: spec.visualExplanation,
    examples: [{ input: spec.exampleIn, output: spec.exampleOut, explanation: spec.exampleWhy }],
    constraints: spec.constraints,
    intuition: spec.intuition,
    keyTakeaways: [spec.takeaway],
    edgeCases: [{ label: spec.testCases[0]?.label ?? 'Edge Case', input: spec.testCases[0]?.inputSummary ?? '', expected: spec.testCases[0]?.expectedOutput ?? '' }],
    commonMistakes: [spec.mistake],
    interviewFollowUps: [spec.followUp],
    defaultInput: { text: spec.defaultText },
    rawDefaultInputs: { text: spec.defaultText },
    inputFields: [{ key: 'text', label: spec.rawLabel ?? 'Input String', placeholder: spec.defaultText, type: 'text' }],
    parseRawInputs: (raw) => {
      const parsed = textSchema.safeParse({ text: raw.text ?? '' });
      return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Provide 1–48 characters.' };
    },
    inputSchema: textSchema,
    approaches: [
      {
        id: 'optimal',
        name: spec.approachName,
        tier: 'optimal',
        description: spec.shortDescription,
        intuition: spec.intuition[0] ?? spec.shortDescription,
        pseudocode: spec.pseudocode,
        timeComplexity: spec.timeComplexity,
        spaceComplexity: spec.spaceComplexity,
        complexityExplanation: `Time: ${spec.timeComplexity}, Space: ${spec.spaceComplexity}.`,
        codeLanguage: 'typescript',
        displayCode: spec.displayCode,
        generateTrace,
      },
    ],
    verifiedSolutions: { cpp: spec.cpp, python: spec.python },
    starterCode: {
      cpp: `// ${spec.title}\n#include <bits/stdc++.h>\nusing namespace std;\nint main() { return 0; }`,
      python: `# ${spec.title}\ndef solve(s: str):\n    pass`,
      typescript: spec.displayCode,
    },
    sampleTestCases: spec.testCases.map((tc, i) => ({ id: `tc-${i + 1}`, ...tc })),
  };
}
