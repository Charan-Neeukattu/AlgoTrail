import { CURRICULUM_SPECS } from '../../curriculum';
import type {
  AlgorithmDefinition,
  CurriculumTopicId,
  StepFrame,
  TopicId,
  VisualizationTrace,
  VisualizerKind,
  VisualState,
} from '../../types';
import { z } from 'zod';
import { parseNumberArray } from '../../utils/parse';
import { VERIFIED_PACK_DETAILS } from './verifiedRegistry';

const specMap = new Map(CURRICULUM_SPECS.map((s) => [s.id, s]));

const TOPIC_MAP: Record<CurriculumTopicId, { topic: TopicId; label: string }> = {
  'basics-math-hashing': { topic: 'math-bits', label: 'Math & Bit Manipulation' },
  sorting: { topic: 'sorting', label: 'Sorting' },
  arrays: { topic: 'arrays', label: 'Arrays' },
  'binary-search': { topic: 'binary-search', label: 'Binary Search' },
  strings: { topic: 'strings', label: 'Strings' },
  'linked-lists': { topic: 'linked-lists', label: 'Linked Lists' },
  'recursion-backtracking': { topic: 'recursion-backtracking', label: 'Recursion & Backtracking' },
  'bit-manipulation': { topic: 'math-bits', label: 'Math & Bit Manipulation' },
  'stacks-queues': { topic: 'stacks-queues', label: 'Stacks & Queues' },
  'sliding-window': { topic: 'sliding-window', label: 'Sliding Window' },
  heaps: { topic: 'heaps', label: 'Heaps & Priority Queues' },
  greedy: { topic: 'greedy', label: 'Greedy Algorithms' },
  'binary-trees': { topic: 'trees-bst', label: 'Binary Trees & BST' },
  bst: { topic: 'trees-bst', label: 'Binary Trees & BST' },
  graphs: { topic: 'graphs', label: 'Graphs' },
  'dynamic-programming': { topic: 'dynamic-programming', label: 'Dynamic Programming' },
  'tries-advanced-ds': { topic: 'advanced-ds', label: 'Advanced Data Structures' },
};

export interface CompactAlgoSpec {
  id: string;
  kind?: VisualizerKind;
  time: string;
  space: string;
  approach: string;
  defaultNums: number[];
  inputLabel?: string;
  exampleIn: string;
  exampleOut: string;
  explanation: string;
  mistake?: string;
  followUp?: string;
  problemStatement?: string;
  inputFormat?: string;
  outputFormat?: string;
  constraints?: string[];
  examples?: Array<{ input: string; output: string; explanation: string }>;
  sampleTestCases?: Array<{ id: string; label: string; inputSummary: string; expectedOutput: string }>;
  cpp?: string;
  python?: string;
  java?: string;
  starterCode?: {
    cpp: string;
    python: string;
    typescript?: string;
  };
  verified?: boolean;
  run: (nums: number[]) => {
    result: string;
    trace: Array<{
      msg: string;
      vars: Record<string, string | number | boolean | undefined>;
      idx?: number;
      arr?: Array<number | string>;
      lineNumber?: number;
      lineNumbers?: { cpp?: number; python?: number; typescript?: number };
      eventType?: StepFrame['eventType'];
      operationId?: string;
      highlights?: StepFrame['highlights'];
      pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>;
      swaps?: Array<[number, number]>;
      range?: { start: number; end: number; label?: string };
      visualState?: VisualState;
    }>;
  };
}

const arrSchema = z.object({
  nums: z.array(z.number().int().min(-100000).max(100000)).min(1).max(16),
});

export function buildCompactAlgo(rawCfg: CompactAlgoSpec): AlgorithmDefinition<{ nums: number[] }> {
  const override = VERIFIED_PACK_DETAILS[rawCfg.id];
  const cfg: CompactAlgoSpec = override ? { ...rawCfg, ...override } : rawCfg;
  const meta = specMap.get(cfg.id);
  if (!meta) {
    throw new Error(`Curriculum spec not found for id: ${cfg.id}`);
  }
  const topicInfo = TOPIC_MAP[meta.topic];
  const kind: VisualizerKind = cfg.kind ?? 'array';

  const makeVisual = (
    arr: Array<number | string>,
    activeIdx?: number,
    summary?: string,
    pointers?: Array<{ name: string; index: number; color?: 'blue' | 'cyan' | 'violet' | 'amber' | 'emerald' }>,
    range?: { start: number; end: number; label?: string },
  ) => {
    if (kind === 'grid1d') {
      return {
        kind: 'grid1d' as const,
        cells: arr.map((value, i) => ({ id: `c-${i}`, label: `dp[${i}]`, value })),
        ...(summary ? { resultSummary: summary } : {}),
      };
    }
    if (kind === 'linked-list') {
      return {
        kind: 'linked-list' as const,
        nodes: arr.map((value, i) => ({ id: `n-${i}`, index: i, value, nextIndex: i + 1 < arr.length ? i + 1 : null })),
        pointers: pointers
          ? pointers.map((p) => ({ name: p.name ?? (p as { label?: string }).label ?? 'curr', index: p.index, color: p.color ?? ('cyan' as const) }))
          : activeIdx !== undefined && activeIdx < arr.length
          ? [{ name: 'curr', index: activeIdx, color: 'cyan' as const }]
          : [],
        ...(summary ? { resultSummary: summary } : {}),
      };
    }
    if (kind === 'stack-queue') {
      return {
        kind: 'stack-queue' as const,
        mode: 'stack' as const,
        inputTokens: arr.map((v, i) => ({ id: `t-${i}`, label: String(v), processed: i <= (activeIdx ?? 0), active: i === activeIdx })),
        structure: arr.slice(0, Math.max(1, (activeIdx ?? 0) + 1)).map((v, i) => ({ id: `s-${i}`, label: String(v) })),
        ...(summary ? { resultSummary: summary } : {}),
      };
    }
    if (kind === 'tree') {
      const nodes = arr.slice(0, 15).map((v, i) => {
        const d = Math.floor(Math.log2(i + 1));
        const pos = i - (2 ** d - 1);
        const span = 340 / (2 ** d);
        return {
          id: `t-${i}`,
          label: String(v),
          x: 30 + pos * span + span / 2,
          y: 35 + d * 60,
          parentId: i === 0 ? null : `t-${Math.floor((i - 1) / 2)}`,
        };
      });
      return { kind: 'tree' as const, nodes, ...(summary ? { resultSummary: summary } : {}) };
    }
    if (kind === 'graph') {
      const nodes = arr.slice(0, 8).map((v, i) => {
        const angle = (2 * Math.PI * i) / Math.max(1, Math.min(arr.length, 8));
        return {
          id: `v-${i}`,
          label: String(v),
          x: Math.round(180 + 110 * Math.cos(angle)),
          y: Math.round(120 + 80 * Math.sin(angle)),
        };
      });
      const edges = nodes.slice(1).map((n, i) => ({ id: `e-${i}`, from: nodes[i]!.id, to: n.id, directed: false }));
      return {
        kind: 'graph' as const,
        nodes,
        edges,
        queueOrFrontier: activeIdx !== undefined && nodes[activeIdx] ? [nodes[activeIdx]!.id] : [],
        ...(summary ? { resultSummary: summary } : {}),
      };
    }
    if (kind === 'trie') {
      const nodes = [
        { id: 'tr-0', char: 'root', x: 180, y: 30, parentId: null },
        ...arr.slice(0, 6).map((v, i) => ({
          id: `tr-${i + 1}`,
          char: String(v),
          isEnd: i === arr.slice(0, 6).length - 1,
          x: 60 + i * 48,
          y: 110,
          parentId: i === 0 ? 'tr-0' : `tr-${i}`,
        })),
      ];
      return { kind: 'trie' as const, nodes, ...(summary ? { resultSummary: summary } : {}) };
    }
    if (kind === 'segment-tree') {
      const nodes = arr.slice(0, 7).map((v, i) => {
        const d = Math.floor(Math.log2(i + 1));
        const pos = i - (2 ** d - 1);
        const span = 340 / (2 ** d);
        return {
          id: `st-${i}`,
          label: String(v),
          x: 30 + pos * span + span / 2,
          y: 35 + d * 60,
          parentId: i === 0 ? null : `st-${Math.floor((i - 1) / 2)}`,
        };
      });
      return { kind: 'segment-tree' as const, nodes, ...(summary ? { resultSummary: summary } : {}) };
    }
    return {
      kind: 'array' as const,
      items: arr.map((value, index) => ({ id: `a-${index}`, index, value })),
      pointers: pointers
        ? pointers.map((p) => ({ name: p.name ?? (p as { label?: string }).label ?? 'i', index: p.index, color: p.color ?? ('cyan' as const) }))
        : activeIdx !== undefined && activeIdx < arr.length
        ? [{ name: 'i', index: activeIdx, color: 'cyan' as const }]
        : [],
      ...(range ? { range } : {}),
      ...(summary ? { resultSummary: summary } : {}),
    };
  };

  const generateTrace = ({ nums }: { nums: number[] }): VisualizationTrace => {
    const { result, trace } = cfg.run(nums);
    const frames: StepFrame[] = trace.map((t, idx) => {
      const cleanVars: Record<string, string | number | boolean> = {};
      for (const [k, v] of Object.entries(t.vars)) {
        if (v !== undefined) cleanVars[k] = v;
      }
      return {
        stepIndex: idx,
        lineNumber: t.lineNumber ?? (idx === 0 ? 1 : Math.min(10, idx + 2)),
        ...(t.lineNumbers ? { lineNumbers: t.lineNumbers } : {}),
        eventType: t.eventType ?? (idx === 0 ? 'init' : idx === trace.length - 1 ? 'complete' : 'update'),
        ...(t.operationId ? { operationId: t.operationId } : {}),
        explanation: t.msg,
        variables: cleanVars,
        ...(t.swaps ? { swaps: t.swaps } : {}),
        visualState:
          t.visualState ??
          makeVisual(
            t.arr ?? nums,
            t.idx,
            idx === trace.length - 1 ? `Result = ${result}` : undefined,
            t.pointers,
            t.range,
          ),
        highlights: t.highlights ?? {},
      };
    });
    return { algorithmId: cfg.id, approachId: 'optimal', frames, finalResult: result };
  };

  const isVerified = Boolean(cfg.verified && cfg.cpp && cfg.python);
  const tsCode = isVerified
    ? `// ${meta.title} (${cfg.approach})\n// Time: ${cfg.time} | Space: ${cfg.space}\n// Refer to the verified C++ / Python implementation for full execution.`
    : `// ${meta.title} (${cfg.approach}) — Planned`;

  return {
    id: cfg.id,
    slug: cfg.id,
    title: meta.title,
    topic: topicInfo.topic,
    topicLabel: topicInfo.label,
    subtopic: meta.subtopic,
    difficulty: meta.difficulty,
    catalogStatus: isVerified ? 'Production ready' : 'Planned',
    publicationStatus: isVerified ? 'Published' : 'Planned',
    capabilities: {
      referenceCode: Boolean(cfg.cpp && cfg.python),
      visualization: Boolean(cfg.run),
      educationalContent: Boolean(cfg.problemStatement && cfg.inputFormat && cfg.outputFormat),
      executionTested: isVerified,
    },
    visualizerKind: kind,
    prerequisites: meta.prerequisites,
    shortDescription: meta.shortDescription,
    problemStatement:
      cfg.problemStatement ??
      `${meta.title}: ${meta.shortDescription}`,
    inputFormat: cfg.inputFormat ?? cfg.inputLabel ?? 'Planned — input specification pending.',
    outputFormat: cfg.outputFormat ?? 'Planned — output specification pending.',
    visualExplanation: cfg.explanation,
    examples:
      cfg.examples ??
      (cfg.sampleTestCases && cfg.sampleTestCases.length >= 2
        ? cfg.sampleTestCases.map((tc) => ({
            input: tc.inputSummary,
            output: tc.expectedOutput,
            explanation: `${tc.label}: ${cfg.explanation}`,
          }))
        : [{ input: cfg.exampleIn, output: cfg.exampleOut, explanation: cfg.explanation }]),
    constraints: cfg.constraints ?? ['1 <= n <= 10^5', `Optimal Complexity: ${cfg.time} time, ${cfg.space} space`],
    intuition: [meta.shortDescription, cfg.explanation],
    keyTakeaways: [`Approach: ${cfg.approach} (${cfg.time} time, ${cfg.space} space).`],
    edgeCases: [{ label: 'Boundary / Small Input', input: cfg.exampleIn, expected: cfg.exampleOut }],
    commonMistakes: [cfg.mistake ?? 'Watch boundary indices, empty/single-element inputs, and integer overflow.'],
    interviewFollowUps: [cfg.followUp ?? `Can you optimize space further while keeping ${cfg.time} time?`],
    defaultInput: { nums: cfg.defaultNums },
    rawDefaultInputs: { nums: cfg.defaultNums.join(', ') },
    inputFields: [{ key: 'nums', label: cfg.inputLabel ?? 'Input Values', placeholder: cfg.defaultNums.join(', '), type: 'number-array' }],
    parseRawInputs: (raw) => {
      const arr = parseNumberArray(raw.nums ?? '', 1, 16);
      if (!arr) return { success: false, error: 'Provide 1–16 integers.' };
      const parsed = arrSchema.safeParse({ nums: arr });
      return parsed.success ? { success: true, data: parsed.data } : { success: false, error: 'Values must be in [-100000, 100000].' };
    },
    inputSchema: arrSchema,
    approaches: [
      {
        id: 'optimal',
        name: cfg.approach,
        tier: 'optimal',
        description: meta.shortDescription,
        intuition: cfg.explanation,
        pseudocode: `${cfg.approach}: ${cfg.time} time, ${cfg.space} space`,
        timeComplexity: cfg.time,
        spaceComplexity: cfg.space,
        complexityExplanation: `${cfg.approach} achieves ${cfg.time} time and ${cfg.space} auxiliary space.`,
        codeLanguage: 'typescript',
        displayCode: tsCode,
        generateTrace,
      },
    ],
    verifiedSolutions: {
      ...(cfg.cpp ? { cpp: cfg.cpp } : {}),
      ...(cfg.python ? { python: cfg.python } : {}),
      ...(cfg.java ? { java: cfg.java } : {}),
    },
    starterCode: cfg.starterCode
      ? {
          cpp: cfg.starterCode.cpp,
          python: cfg.starterCode.python,
          typescript: cfg.starterCode.typescript ?? tsCode,
        }
      : {
          cpp: `#include <bits/stdc++.h>\nusing namespace std;\n// ${meta.title}\nint main() { return 0; }`,
          python: `# ${meta.title}\ndef solve():\n    pass`,
          typescript: tsCode,
        },
    sampleTestCases: cfg.sampleTestCases ?? [
      { id: 'tc-1', label: 'Default Example', inputSummary: cfg.defaultNums.join(' '), expectedOutput: cfg.exampleOut },
    ],
  };
}
