import { z } from 'zod';

export type TopicId =
  | 'math-bits'
  | 'arrays'
  | 'sorting'
  | 'binary-search'
  | 'strings'
  | 'linked-lists'
  | 'recursion-backtracking'
  | 'stacks-queues'
  | 'sliding-window'
  | 'heaps'
  | 'trees-bst'
  | 'graphs'
  | 'greedy'
  | 'dynamic-programming'
  | 'advanced-ds';

export type CurriculumTopicId =
  | 'basics-math-hashing'
  | 'sorting'
  | 'arrays'
  | 'binary-search'
  | 'strings'
  | 'linked-lists'
  | 'recursion-backtracking'
  | 'bit-manipulation'
  | 'stacks-queues'
  | 'sliding-window'
  | 'heaps'
  | 'greedy'
  | 'binary-trees'
  | 'bst'
  | 'graphs'
  | 'dynamic-programming'
  | 'tries-advanced-ds';

export type CurriculumLevel = 'beginner' | 'intermediate' | 'advanced';
export type CurriculumPublishStatus = 'published' | 'planned';

export interface CurriculumTopicMeta {
  id: CurriculumTopicId;
  order: number;
  title: string;
  description: string;
  prerequisites: string[];
}

export interface CurriculumProblemSpec {
  id: string;
  title: string;
  topic: CurriculumTopicId;
  subtopic: string;
  level: CurriculumLevel;
  difficulty: Difficulty;
  prerequisites: string[];
  shortDescription: string;
}

export interface CurriculumProblemEntry extends CurriculumProblemSpec {
  status: CurriculumPublishStatus;
  publicationStatus: ProblemPublicationStatus;
  capabilities: ProblemCapabilities;
  hasVisualizer: boolean;
  algorithm?: AlgorithmDefinition<unknown>;
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type VisualizerKind =
  | 'grid1d'
  | 'grid2d'
  | 'array'
  | 'stack-queue'
  | 'graph'
  | 'linked-list'
  | 'tree'
  | 'segment-tree'
  | 'trie';

export type ExecutionEventType =
  | 'init'
  | 'compare'
  | 'swap'
  | 'update'
  | 'pointer-move'
  | 'recurse'
  | 'backtrack'
  | 'memory'
  | 'complete';

export type CatalogStatus =
  | 'Planned'
  | 'Implementation in progress'
  | 'Implemented'
  | 'Tested'
  | 'Production ready';

export type ProblemPublicationStatus =
  | 'Planned'
  | 'Implemented'
  | 'Under review'
  | 'Verified'
  | 'Published';

export interface ProblemCapabilities {
  referenceCode: boolean;
  visualization: boolean;
  educationalContent: boolean;
  executionTested: boolean;
}

export type ApproachTier = 'brute-force' | 'better' | 'optimal';

export interface Grid1DVisualState {
  kind: 'grid1d';
  cells: Array<{ id: string; label: string; value: number | string }>;
  resultSummary?: string;
}

export interface Grid2DVisualState {
  kind: 'grid2d';
  rowHeaders: string[];
  colHeaders: string[];
  rows: Array<Array<{ id: string; value: number | string }>>;
  resultSummary?: string;
}

export interface ArrayPointer {
  name: string;
  index: number;
  color: 'blue' | 'cyan' | 'violet' | 'emerald' | 'amber';
}

export interface ArrayVisualState {
  kind: 'array';
  items: Array<{ id: string; index: number; value: number | string }>;
  pointers: ArrayPointer[];
  range?: { start: number; end: number; label?: string };
  resultSummary?: string;
}

export interface StackQueueVisualState {
  kind: 'stack-queue';
  mode: 'stack' | 'queue';
  inputTokens: Array<{ id: string; label: string; processed: boolean; active: boolean }>;
  structure: Array<{ id: string; label: string }>;
  resultSummary?: string;
}

export interface GraphNodeState {
  id: string;
  label: string;
  x: number;
  y: number;
  distance?: number | string;
}

export interface GraphEdgeState {
  id: string;
  from: string;
  to: string;
  weight?: number;
  directed?: boolean;
}

export interface GraphVisualState {
  kind: 'graph';
  nodes: GraphNodeState[];
  edges: GraphEdgeState[];
  queueOrFrontier: string[];
  resultSummary?: string;
}

export interface LinkedListVisualState {
  kind: 'linked-list';
  nodes: Array<{ id: string; index: number; value: number | string; nextIndex: number | null }>;
  pointers: ArrayPointer[];
  cycleTargetIndex?: number | null;
  resultSummary?: string;
}

export interface TreeNodeState {
  id: string;
  label: string;
  x: number;
  y: number;
  parentId?: string | null;
}

export interface TreeVisualState {
  kind: 'tree';
  nodes: TreeNodeState[];
  traversalOrder?: string[];
  resultSummary?: string;
}

export interface SegmentTreeVisualState {
  kind: 'segment-tree';
  nodes: TreeNodeState[];
  queryRange?: [number, number];
  resultSummary?: string;
}

export interface TrieNodeState {
  id: string;
  char: string;
  isEnd?: boolean;
  x: number;
  y: number;
  parentId?: string | null;
}

export interface TrieVisualState {
  kind: 'trie';
  nodes: TrieNodeState[];
  activeWord?: string;
  resultSummary?: string;
}

export type VisualState =
  | Grid1DVisualState
  | Grid2DVisualState
  | ArrayVisualState
  | StackQueueVisualState
  | GraphVisualState
  | LinkedListVisualState
  | TreeVisualState
  | SegmentTreeVisualState
  | TrieVisualState;

export interface StepHighlights {
  active?: string[];
  comparing?: string[];
  updated?: string[];
  done?: string[];
  solutionPath?: string[];
}

export interface StepCondition {
  expression: string;
  result: boolean;
}

export interface StepLineNumbers {
  cpp?: number;
  python?: number;
  typescript?: number;
}

export interface StepFrame {
  stepIndex: number;
  lineNumber: number;
  operationId?: string;
  lineNumbers?: StepLineNumbers;
  eventType?: ExecutionEventType;
  explanation: string;
  variables: Record<string, string | number | boolean | null>;
  previousVariables?: Record<string, string | number | boolean | null>;
  condition?: StepCondition;
  calculation?: string;
  loopIteration?: number;
  swaps?: Array<[number | string, number | string]>;
  pointerChanges?: Record<string, string | number | null>;
  memoryUpdates?: Array<{ target: string; value: string | number }>;
  intermediateOutput?: string;
  memory?: {
    callStack?: Array<{ fn: string; args: string }>;
    auxiliaryLabel?: string;
    auxiliaryValue?: string;
  };
  visualState: VisualState;
  highlights: StepHighlights;
}

export interface TraceMetrics {
  totalSteps: number;
  comparisons: number;
  operations: number;
  swaps: number;
  auxiliaryStructures: string[];
  truncated?: boolean;
}

export interface VisualizationTrace {
  algorithmId: string;
  approachId: string;
  frames: StepFrame[];
  finalResult: string;
  metrics?: TraceMetrics;
}

export interface VerifiedSolutions {
  cpp?: string;
  python?: string;
  java?: string;
}

export interface ApproachDefinition<TInput = Record<string, unknown>> {
  id: string;
  name: string;
  tier: ApproachTier;
  description: string;
  intuition: string;
  pseudocode: string;
  timeComplexity: string;
  spaceComplexity: string;
  complexityExplanation: string;
  codeLanguage: 'typescript' | 'javascript';
  displayCode: string;
  generateTrace: (input: TInput) => VisualizationTrace;
}

export interface InputFieldMeta {
  key: string;
  label: string;
  placeholder: string;
  helperText?: string;
  type: 'number' | 'text' | 'number-array';
}

export type ParamType =
  | 'int'
  | 'long'
  | 'double'
  | 'bool'
  | 'string'
  | 'int[]'
  | 'long[]'
  | 'double[]'
  | 'string[]'
  | 'int[][]'
  | 'char[][]'
  | 'string[][]'
  | 'ListNode'
  | 'CyclicListNode'
  | 'DListNode'
  | 'RandomNode'
  | 'TreeNode';

export type ReturnType = ParamType | 'void';

export interface SignatureParam {
  name: string;
  type: ParamType;
}

export interface ProblemSignature {
  functionName: string;
  params: SignatureParam[];
  returnType: ReturnType;
  inPlaceParamIndex?: number;
  inputMode?: 'standard' | 'cyclic-list' | 'intersecting-lists' | 'tree-level-order';
  outputComparator?:
    | 'exact'
    | 'unordered-int-array'
    | 'unordered-nested-int-array'
    | 'unordered-string-array'
    | 'float-1e-4';
  contractVersion?: number;
}

export interface TestCaseSpec {
  id: string;
  label: string;
  inputSummary: string;
  expectedOutput: string;
}

export interface AlgorithmDefinition<TInput = Record<string, unknown>> {
  id: string;
  slug: string;
  title: string;
  topic: TopicId;
  topicLabel: string;
  subtopic: string;
  difficulty: Difficulty;
  catalogStatus: CatalogStatus;
  publicationStatus?: ProblemPublicationStatus;
  capabilities?: ProblemCapabilities;
  visualizerKind: VisualizerKind;
  prerequisites: string[];
  shortDescription: string;
  problemStatement: string;
  inputFormat: string;
  outputFormat: string;
  visualExplanation: string;
  examples: Array<{ input: string; output: string; explanation: string }>;
  constraints: string[];
  intuition: string[];
  keyTakeaways: string[];
  edgeCases: Array<{ label: string; input: string; expected: string }>;
  commonMistakes: string[];
  interviewFollowUps: string[];
  defaultInput: TInput;
  rawDefaultInputs: Record<string, string>;
  inputFields: InputFieldMeta[];
  parseRawInputs: (
    raw: Record<string, string>
  ) => { success: true; data: TInput } | { success: false; error: string };
  inputSchema: z.ZodType<TInput>;
  approaches: ApproachDefinition<TInput>[];
  verifiedSolutions: VerifiedSolutions;
  signature?: ProblemSignature;
  starterCode: {
    cpp: string;
    python: string;
    typescript: string;
  };
  sampleTestCases: TestCaseSpec[];
  legacyPreserved?: boolean;
}
