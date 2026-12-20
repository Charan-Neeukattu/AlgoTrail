import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import {
  AlertCircle,
  Bookmark,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Eye,
  ListPlus,
  Maximize2,
  Minimize2,
  Share2,
  X,
} from 'lucide-react';
import {
  ALGORITHM_CATALOG,
  getAlgorithmById,
  type SupportedLanguageId,
} from '@algovision/engine';
import { useAppStore, type RevisionConfidence } from '@/store/useAppStore';
import {
  addBookmarkApi,
  removeBookmarkApi,
  removeRevisionApi,
  syncActivityApi,
  syncProgressApi,
  upsertRevisionApi,
} from '@/services/learningApi';
import { usePlayback } from '@/hooks/usePlayback';
import { useTraceRunner } from '@/hooks/useTraceRunner';
import { Badge, difficultyVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { VisualizerCanvas } from '@/components/visualizer/VisualizerCanvas';
import {
  DryRunProblemScene,
  hasTraceDrivenScene,
} from '@/components/visualizer/DryRunProblemScene';
import { VisualProblemUnderstanding } from '@/components/visualizer/VisualProblemUnderstanding';
import { ApproachComparisonPanel } from '@/components/visualizer/ApproachComparisonPanel';
import { PredictStepPanel } from '@/components/visualizer/PredictStepPanel';
import {
  decodeShareSession,
  describeVisualState,
  encodeShareSession,
  mapFrameToReferenceLine,
} from '@/lib/educationalUtils';
import { PlayerControls } from '@/components/visualizer/PlayerControls';
import { CodeSyncPanel } from '@/components/visualizer/CodeSyncPanel';
import { VariableWatchPanel } from '@/components/visualizer/VariableWatchPanel';
import {
  MonacoPlayground,
  type ExecutionSummary,
} from '@/components/playground/MonacoPlayground';
import { ProblemSceneHost } from '@/components/problem-scenes/ProblemSceneRegistry';
import { AITutorSidebar } from '@/components/tutor/AITutorSidebar';
import type { ValidatedTutorAction } from '@/services/aiTutorApi';
import { cn } from '@/lib/cn';

export type WorkspaceStage =
  | 'understand'
  | 'intuition'
  | 'approaches'
  | 'dry-run'
  | 'practice'
  | 'revision';

const STAGES: Array<{ id: WorkspaceStage; step: number; label: string }> = [
  { id: 'understand', step: 1, label: 'Problem' },
  { id: 'intuition', step: 2, label: 'Visual Explanation' },
  { id: 'approaches', step: 3, label: 'Solutions' },
  { id: 'dry-run', step: 4, label: 'Dry Run' },
  { id: 'practice', step: 5, label: 'Practice' },
  { id: 'revision', step: 6, label: 'Revision' },
];

type RefLang = 'cpp' | 'python' | 'typescript';

function buildLineByLineNotes(code: string): Array<{ line: number; code: string; note: string }> {
  return code
    .split(/\r?\n/)
    .map((raw, idx) => ({ line: idx + 1, raw, trimmed: raw.trim() }))
    .filter((l) => l.trimmed.length > 0 && !l.trimmed.startsWith('//') && !l.trimmed.startsWith('#') && l.trimmed !== '{' && l.trimmed !== '}')
    .slice(0, 14)
    .map(({ line, trimmed }) => {
      let note = 'Execute step in the algorithm state.';
      if (trimmed.startsWith('#include') || trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
        note = 'Import required standard library headers or modules.';
      } else if (trimmed.startsWith('using namespace')) {
        note = 'Bring standard library symbols into scope.';
      } else if (/^(int|long|bool|void|vector|def|function|const|let)\b/.test(trimmed) && trimmed.includes('(')) {
        note = 'Define the core solver or helper function signature.';
      } else if (trimmed.startsWith('if ') || trimmed.startsWith('if(') || trimmed.startsWith('elif ')) {
        note = 'Check boundary or branching condition.';
      } else if (trimmed.startsWith('while') || trimmed.startsWith('for')) {
        note = 'Iterate across the search space, elements, or DP states.';
      } else if (trimmed.includes('cin >>') || trimmed.includes('sys.stdin')) {
        note = 'Read problem input values from standard input.';
      } else if (trimmed.startsWith('return ')) {
        note = 'Return the computed result for this subproblem or function.';
      } else if (trimmed.includes('cout') || trimmed.startsWith('print(')) {
        note = 'Output the final answer in the required format.';
      } else if (trimmed.includes('=')) {
        note = 'Update state variable or data structure entry.';
      }
      return { line, code: trimmed, note };
    });
}

export function WorkspacePage() {
  const { algoId } = useParams();
  const location = useLocation();
  const algorithm = getAlgorithmById(algoId ?? '') ?? ALGORITHM_CATALOG[0]!;

  const {
    completedIds,
    bookmarkedIds,
    revisionList,
    personalNotes,
    codeDrafts,
    accessToken,
    recordVisit,
    markVisualized,
    toggleCompleted,
    toggleBookmark,
    addToRevision,
    removeFromRevision,
    updateRevisionConfidence,
    setPersonalNote,
  } = useAppStore();

  const [stage, setStage] = useState<WorkspaceStage>('understand');
  const [approachIdx, setApproachIdx] = useState(0);
  const [refLang, setRefLang] = useState<RefLang>('cpp');
  const [rawInputs, setRawInputs] = useState<Record<string, string>>(algorithm.rawDefaultInputs);
  const [parsedInput, setParsedInput] = useState<Record<string, unknown>>(
    algorithm.defaultInput as Record<string, unknown>
  );
  const [inputError, setInputError] = useState<string | null>(null);

  const [varsOpen, setVarsOpen] = useState(true);
  const [predictMode, setPredictMode] = useState(false);
  const [practicePreviewViz, setPracticePreviewViz] = useState(false);
  const [fullscreenViz, setFullscreenViz] = useState(false);
  const [solutionRevealed, setSolutionRevealed] = useState(false);

  const [tutorOpen, setTutorOpen] = useState(false);
  const [tutorWide, setTutorWide] = useState(false);
  const [playgroundLang, setPlaygroundLang] = useState<SupportedLanguageId>('cpp');
  const [latestExecutionResult, setLatestExecutionResult] = useState<ExecutionSummary | undefined>(undefined);
  const [highlightedLineOverride, setHighlightedLineOverride] = useState<number | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setApproachIdx(0);
    setSolutionRevealed(false);
    setRawInputs(algorithm.rawDefaultInputs);
    setParsedInput(algorithm.defaultInput as Record<string, unknown>);
    setInputError(null);
    setPredictMode(false);
    setNoteDraft(personalNotes?.[algorithm.id] ?? '');
    setNoteSaved(false);
    recordVisit(algorithm.id);
    if (accessToken) {
      void syncProgressApi(accessToken, {
        algorithmId: algorithm.id,
        status: 'viewed',
      }).catch(() => {});
    }

    const decoded = decodeShareSession(location.search);
    if (decoded.approachId) {
      const idx = algorithm.approaches.findIndex((a) => a.id === decoded.approachId);
      if (idx >= 0) setApproachIdx(idx);
    }
    if (decoded.rawInputs) {
      const res = algorithm.parseRawInputs(decoded.rawInputs);
      if (res.success) {
        setRawInputs(decoded.rawInputs);
        setParsedInput(res.data as Record<string, unknown>);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [algorithm.id]);

  const approach = algorithm.approaches[approachIdx] ?? algorithm.approaches[0]!;
  const { trace, isComputing } = useTraceRunner(algorithm.id, approach.id, parsedInput);
  const playback = usePlayback(trace);

  useEffect(() => {
    if (stage === 'dry-run' && playback.stepIndex > 0) {
      markVisualized(algorithm.id);
      if (accessToken) {
        void syncProgressApi(accessToken, {
          algorithmId: algorithm.id,
          status: 'visualized',
          lastApproach: approach.id,
        }).catch(() => {});
      }
    }
  }, [stage, playback.stepIndex, algorithm.id, approach.id, accessToken, markVisualized]);

  useEffect(() => {
    if (accessToken && stage !== 'understand') {
      void syncActivityApi(accessToken, {
        algorithmId: algorithm.id,
        eventType: 'stage_completed',
        stage,
      }).catch(() => {});
    }
  }, [stage, algorithm.id, accessToken]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (stage !== 'dry-run') return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.target as HTMLElement | null)?.closest('.monaco-editor')) return;

      if (e.code === 'Space') {
        e.preventDefault();
        playback.togglePlay();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        playback.next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        playback.prev();
      } else if (e.key.toLowerCase() === 'r') {
        playback.reset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, playback]);

  const handleApplyInputs = (e: React.FormEvent) => {
    e.preventDefault();
    const res = algorithm.parseRawInputs(rawInputs);
    if (!res.success) {
      setInputError(res.error);
      return;
    }
    setInputError(null);
    setParsedInput(res.data as Record<string, unknown>);
    playback.reset();
  };

  const handleShareSession = async () => {
    const query = encodeShareSession({
      approachId: approach.id,
      stepIndex: playback.stepIndex,
      rawInputs,
    });
    const url = `${window.location.origin}/workspace/${algorithm.id}?${query}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      window.history.replaceState(null, '', `?${query}`);
    }
  };

  const isCompleted = completedIds.includes(algorithm.id);
  const isBookmarked = bookmarkedIds.includes(algorithm.id);
  const revisionEntry = revisionList.find((r) => r.algoId === algorithm.id);
  const preferBars = algorithm.topic === 'sorting';

  const displayedRefCode =
    refLang === 'cpp' && algorithm.verifiedSolutions.cpp
      ? algorithm.verifiedSolutions.cpp
      : refLang === 'python' && algorithm.verifiedSolutions.python
        ? algorithm.verifiedSolutions.python
        : approach.displayCode;
  const hasExplicitLineMap = Boolean(playback.currentFrame.lineNumbers?.[refLang]);
  const isTsFallback = refLang === 'typescript' || !algorithm.verifiedSolutions[refLang];
  const syncUnavailable = !isTsFallback && !hasExplicitLineMap;
  const syncedActiveLine =
    highlightedLineOverride ??
    (hasExplicitLineMap
      ? playback.currentFrame.lineNumbers![refLang]!
      : isTsFallback
        ? playback.currentFrame.lineNumber
        : null);

  useEffect(() => {
    setHighlightedLineOverride(null);
  }, [playback.stepIndex, approachIdx, refLang]);

  const handleTutorAction = (action: ValidatedTutorAction) => {
    switch (action.type) {
      case 'open_visual_scene':
        setStage('understand');
        break;
      case 'load_example': {
        const nextRaw: Record<string, string> = { ...rawInputs };
        for (const [k, v] of Object.entries(action.input)) {
          nextRaw[k] = typeof v === 'string' ? v : JSON.stringify(v);
        }
        setRawInputs(nextRaw);
        const validation = algorithm.inputSchema.safeParse(nextRaw);
        if (validation.success) {
          setParsedInput(validation.data as Record<string, unknown>);
          setInputError(null);
          playback.reset();
        }
        setStage('understand');
        break;
      }
      case 'goto_step':
        setStage('dry-run');
        playback.scrub(Math.min(Math.max(0, action.stepIndex), Math.max(0, playback.totalSteps - 1)));
        break;
      case 'highlight_line':
        setStage('dry-run');
        setHighlightedLineOverride(action.lineNumber);
        break;
      case 'open_approach': {
        const idx = algorithm.approaches.findIndex((a) => a.id === action.approachId);
        if (idx >= 0) {
          setApproachIdx(idx);
          setStage('approaches');
        }
        break;
      }
      case 'compare_approaches':
        setStage('approaches');
        break;
    }
  };

  if (!algorithm) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={AlertCircle}
          title="Algorithm not found"
          description="Return to the DSA Sheet to choose a published problem."
          action={
            <Link to="/library">
              <Button>Back to DSA Sheet</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col bg-bg-primary">
      {/* Compact Top Workspace Header */}
      <div className="border-b border-border-subtle bg-bg-secondary/70 px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/library"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-text-secondary hover:bg-bg-tertiary hover:text-text-primary"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              DSA Sheet
            </Link>
            <div className="h-4 w-px bg-border-subtle" />
            <h1 className="text-sm font-bold text-text-primary sm:text-base">{algorithm.title}</h1>
            <Badge variant={difficultyVariant(algorithm.difficulty)}>{algorithm.difficulty}</Badge>
            <span className="hidden text-xs text-text-muted sm:inline">{algorithm.topicLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant={isCompleted ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => {
                toggleCompleted(algorithm.id);
                if (accessToken) {
                  void syncProgressApi(accessToken, {
                    algorithmId: algorithm.id,
                    status: 'manually_completed',
                    unmarkComplete: isCompleted,
                  }).catch(() => {});
                }
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isCompleted ? 'Solved' : 'Mark Solved'}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                toggleBookmark(algorithm.id);
                if (accessToken) {
                  void (isBookmarked
                    ? removeBookmarkApi(accessToken, algorithm.id)
                    : addBookmarkApi(accessToken, algorithm.id, noteDraft)
                  ).catch(() => {});
                }
              }}
              aria-pressed={isBookmarked}
              aria-label="Bookmark problem"
              title="Bookmark problem"
            >
              <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
            </Button>

            <Button
              variant={revisionEntry ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => {
                if (revisionEntry) {
                  removeFromRevision(algorithm.id);
                  if (accessToken) void removeRevisionApi(accessToken, algorithm.id).catch(() => {});
                } else {
                  addToRevision(algorithm.id);
                  if (accessToken) {
                    void upsertRevisionApi(accessToken, {
                      algorithmId: algorithm.id,
                      confidence: 'low',
                      notes: noteDraft,
                    }).catch(() => {});
                  }
                }
              }}
              aria-label={revisionEntry ? 'Remove from revision' : 'Add to revision'}
              title={revisionEntry ? 'In revision queue' : 'Add to revision queue'}
            >
              <ListPlus className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleShareSession}
              aria-label="Share session link"
              title="Copy shareable link"
            >
              {copiedShare ? <Check className="h-4 w-4 text-accent-emerald" /> : <Share2 className="h-4 w-4" />}
            </Button>

            <Button
              variant={tutorOpen ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTutorOpen((o) => !o)}
            >
              <Bot className="h-3.5 w-3.5" />
              <span>AI Tutor</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 6 Progressive Learning Stages */}
      <div className="border-b border-border-subtle bg-bg-secondary/40 px-4 sm:px-6">
        <div
          role="tablist"
          aria-label="Learning stages"
          className="mx-auto flex max-w-[1600px] gap-1 overflow-x-auto py-1.5"
        >
          {STAGES.map((s) => (
            <button
              key={s.id}
              role="tab"
              aria-selected={stage === s.id}
              type="button"
              onClick={() => setStage(s.id)}
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                stage === s.id
                  ? 'bg-accent-blue text-white'
                  : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
              )}
            >
              <span className="font-mono text-[10px] opacity-75">{s.step}.</span>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage Content */}
      <div className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6">
        {/* STAGE 1: PROBLEM */}
        {stage === 'understand' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="space-y-5 p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={difficultyVariant(algorithm.difficulty)}>{algorithm.difficulty}</Badge>
                  <Badge variant="cyan">{algorithm.subtopic}</Badge>
                </div>
                <h2 className="mt-2 text-xl font-bold text-text-primary">{algorithm.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {algorithm.problemStatement}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    Input Format
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">{algorithm.inputFormat}</p>
                </div>
                <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    Output Format
                  </p>
                  <p className="mt-1 text-xs text-text-secondary">{algorithm.outputFormat}</p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Examples
                </h3>
                <div className="mt-2 space-y-2.5">
                  {algorithm.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3 font-mono text-xs"
                    >
                      <div className="mb-1 font-sans text-[11px] font-semibold text-text-muted">
                        Example {i + 1}
                      </div>
                      <div>
                        <span className="text-text-muted">Input: </span>
                        <span className="text-text-primary">{ex.input}</span>
                      </div>
                      <div className="mt-1">
                        <span className="text-text-muted">Output: </span>
                        <span className="font-semibold text-[var(--accent-primary)]">{ex.output}</span>
                      </div>
                      <p className="mt-1.5 font-sans text-text-secondary">{ex.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Constraints
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                  {algorithm.constraints.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </Card>

            <div className="space-y-4 lg:col-span-5">
              <Card className="space-y-4 p-5">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                    Interactive Example Setup
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-text-primary">
                    Test Custom Problem Inputs
                  </h3>
                  <p className="mt-1 text-xs text-text-secondary">
                    Adjust the inputs below to explore how the problem behaves before seeing any
                    algorithm or code.
                  </p>
                </div>

                <form onSubmit={handleApplyInputs} className="space-y-3">
                  {algorithm.inputFields.map((field) => (
                    <div key={field.key}>
                      <label
                        htmlFor={`prob-input-${field.key}`}
                        className="mb-1 block text-xs font-medium text-text-secondary"
                      >
                        {field.label}
                      </label>
                      <input
                        id={`prob-input-${field.key}`}
                        type="text"
                        value={rawInputs[field.key] ?? ''}
                        onChange={(e) =>
                          setRawInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                        }
                        placeholder={field.placeholder}
                        className="h-9 w-full rounded-md border border-border-strong bg-bg-secondary px-3 font-mono text-xs text-text-primary"
                      />
                    </div>
                  ))}
                  {inputError && (
                    <p role="alert" className="text-xs text-accent-rose">
                      {inputError}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button type="submit" size="sm" variant="outline">
                      Apply Input
                    </Button>
                    <Button type="button" size="sm" onClick={() => setStage('intuition')}>
                      Next: Visual Explanation →
                    </Button>
                  </div>
                </form>

                <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3 text-xs">
                  <div className="font-medium text-text-primary">Active Input Summary</div>
                  <pre className="mt-1 overflow-x-auto font-mono text-[11px] text-text-secondary">
                    {JSON.stringify(parsedInput)}
                  </pre>
                  <p className="mt-2 text-[11px] text-text-muted">
                    Expected output for active input:{' '}
                    <strong className="font-mono text-[var(--accent-primary)]">
                      {trace.finalResult}
                    </strong>
                  </p>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* STAGE 2: VISUAL EXPLANATION */}
        {stage === 'intuition' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ProblemSceneHost
                algorithm={algorithm}
                parsedInput={parsedInput}
                onGoToLayer={(layer) => setStage(layer)}
              />
            </div>

            <Card className="space-y-4 p-5 lg:col-span-5">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                  Visual Reasoning
                </span>
                <h2 className="mt-1 text-base font-semibold text-text-primary">
                  Why the Solution Strategy Works
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                  {algorithm.visualExplanation}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Core Insights
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-text-secondary">
                  {algorithm.intuition.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              {algorithm.keyTakeaways.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                    Key Takeaways
                  </h3>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                    {algorithm.keyTakeaways.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t border-border-subtle pt-3">
                <Button size="sm" onClick={() => setStage('approaches')}>
                  Next: Solutions →
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setStage('dry-run')}>
                  Open Dry Run
                </Button>
              </div>
            </Card>
          </div>
        )}

        {/* STAGE 3: SOLUTIONS */}
        {stage === 'approaches' && (
          <div className="space-y-6">
            <Card className="p-5">
              <ApproachComparisonPanel
                algorithm={algorithm}
                parsedInput={parsedInput}
                activeApproachIdx={approachIdx}
                onSelectApproach={setApproachIdx}
              />
            </Card>

            <div className="grid gap-4 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                {algorithm.approaches.map((app, idx) => (
                  <div
                    key={app.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setApproachIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setApproachIdx(idx);
                      }
                    }}
                    className="cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  >
                    <Card
                      className={cn(
                        'p-4 transition-colors',
                        idx === approachIdx
                          ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                          : 'hover:border-border-strong'
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-text-primary">{app.name}</h3>
                        <Badge variant="cyan">{app.tier}</Badge>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">
                        {app.intuition}
                      </p>
                      <p className="mt-1 text-xs text-text-muted">{app.complexityExplanation}</p>
                      <div className="mt-2.5 flex flex-wrap gap-2 font-mono text-[11px] text-text-muted">
                        <span>Time: {app.timeComplexity}</span>
                        <span>·</span>
                        <span>Space: {app.spaceComplexity}</span>
                      </div>
                      {idx === approachIdx && (
                        <div className="mt-3 space-y-2 border-t border-border-subtle pt-2.5 text-xs">
                          <div>
                            <p className="mb-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">
                              Step-by-Step Reasoning
                            </p>
                            <pre className="overflow-x-auto rounded bg-bg-tertiary/70 p-2 font-mono text-[11px] text-text-primary">
                              {app.pseudocode}
                            </pre>
                          </div>
                          <div className="text-[11px] text-text-secondary">
                            <strong>Advantages & Trade-offs:</strong>{' '}
                            {app.tier === 'brute-force'
                              ? 'Easy to verify correctness on small inputs, but may exceed time limits as n grows.'
                              : 'Optimal asymptotic scaling for production constraints while keeping state transitions clean.'}
                          </div>
                        </div>
                      )}
                    </Card>
                  </div>
                ))}
              </div>

              <Card className="space-y-4 p-5 lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-text-primary">
                      Reference Implementation
                    </h3>
                    <p className="text-xs text-text-muted">
                      Reveal the code when you are ready to compare your reasoning.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {solutionRevealed && (
                      <div className="flex items-center gap-1 rounded-md border border-border-subtle bg-bg-primary p-0.5 text-xs">
                        {(['cpp', 'python', 'typescript'] as const).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setRefLang(l)}
                            className={cn(
                              'rounded px-2.5 py-1 font-medium transition-colors',
                              refLang === l
                                ? 'bg-[var(--accent-primary)] text-white'
                                : 'text-text-secondary hover:text-text-primary'
                            )}
                          >
                            {l === 'cpp' ? 'C++17' : l === 'python' ? 'Python 3' : 'Trace TS'}
                          </button>
                        ))}
                      </div>
                    )}
                    <Button
                      size="sm"
                      variant={solutionRevealed ? 'outline' : 'primary'}
                      onClick={() => setSolutionRevealed((r) => !r)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {solutionRevealed ? 'Hide Code' : 'Reveal Solution Code'}
                    </Button>
                  </div>
                </div>

                {!solutionRevealed ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-bg-primary/50 px-6 py-12 text-center">
                    <p className="text-sm font-medium text-text-primary">
                      Solution code is hidden by default
                    </p>
                    <p className="mt-1 max-w-md text-xs text-text-muted">
                      Review the intuition and step-by-step reasoning on the left first, then click
                      “Reveal Solution Code” to inspect the C++17 / Python 3 implementation and
                      line-by-line notes.
                    </p>
                    <Button size="sm" className="mt-4" onClick={() => setSolutionRevealed(true)}>
                      Reveal Solution Code
                    </Button>
                  </div>
                ) : (
                  <>
                    <CodeSyncPanel
                      code={displayedRefCode}
                      activeLine={syncedActiveLine}
                      languageLabel={
                        refLang === 'cpp'
                          ? 'C++17 (Default Reference)'
                          : refLang === 'python'
                            ? 'Python 3'
                            : 'TypeScript Trace'
                      }
                    />
                    <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
                        Line-by-Line Code Explanation
                      </h4>
                      <div className="space-y-1.5 text-xs">
                        {buildLineByLineNotes(displayedRefCode).map((item) => (
                          <div key={item.line} className="flex gap-2">
                            <span className="w-8 shrink-0 font-mono text-[11px] text-[var(--accent-primary)]">
                              L{item.line}
                            </span>
                            <span className="text-text-secondary">{item.note}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                <div className="flex justify-end gap-2">
                  <Button size="sm" onClick={() => setStage('dry-run')}>
                    Step Through Dry Run →
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* STAGE 4: VISUAL DRY RUN */}
        {stage === 'dry-run' && (
          <div className="space-y-3">
            {/* Compact Custom Input & Approach Toolbar */}
            <Card className="flex flex-wrap items-end justify-between gap-3 p-3">
              <form onSubmit={handleApplyInputs} className="flex flex-wrap items-end gap-2">
                {algorithm.inputFields.map((field) => (
                  <div key={field.key} className="min-w-[130px]">
                    <label
                      htmlFor={`dry-input-${field.key}`}
                      className="mb-1 block text-[11px] font-medium text-text-muted"
                    >
                      {field.label}
                    </label>
                    <input
                      id={`dry-input-${field.key}`}
                      type="text"
                      value={rawInputs[field.key] ?? ''}
                      onChange={(e) =>
                        setRawInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder}
                      className="h-8 w-full rounded-md border border-border-strong bg-bg-secondary px-2.5 font-mono text-xs text-text-primary"
                    />
                  </div>
                ))}
                <Button type="submit" size="sm">
                  Apply
                </Button>
              </form>

              <div className="flex flex-wrap items-center gap-2">
                {algorithm.approaches.length > 1 && (
                  <select
                    aria-label="Select approach"
                    value={approachIdx}
                    onChange={(e) => setApproachIdx(Number(e.target.value))}
                    className="h-8 rounded-md border border-border-strong bg-bg-secondary px-2 text-xs text-text-primary"
                  >
                    {algorithm.approaches.map((a, idx) => (
                      <option key={a.id} value={idx}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant={predictMode ? 'primary' : 'secondary'}
                  onClick={() => setPredictMode((p) => !p)}
                >
                  {predictMode ? 'Hide Predict' : 'Predict Step'}
                </Button>
              </div>
            </Card>

            {inputError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-accent-rose/35 bg-accent-rose/10 px-3 py-2 text-xs text-accent-rose"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{inputError}</span>
              </div>
            )}

            <div className="hidden lg:block lg:h-[580px]">
              <PanelGroup direction="horizontal" className="gap-2">
                {/* Left: Reference Code + Collapsible Variable Inspector */}
                <Panel defaultSize={42} minSize={30}>
                  <Card className="flex h-full flex-col gap-3 overflow-y-auto p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-text-primary">
                        {approach.name}
                      </span>
                      <div className="flex items-center gap-1 rounded border border-border-subtle bg-bg-primary p-0.5 text-[11px]">
                        {(['cpp', 'python', 'typescript'] as const).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => setRefLang(l)}
                            className={cn(
                              'rounded px-2 py-0.5 font-medium',
                              refLang === l ? 'bg-accent-blue text-white' : 'text-text-muted hover:text-text-primary'
                            )}
                          >
                            {l === 'cpp' ? 'C++' : l === 'python' ? 'Py' : 'Trace'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <CodeSyncPanel
                      code={displayedRefCode}
                      activeLine={syncedActiveLine}
                      syncUnavailable={syncUnavailable}
                      languageLabel={
                        refLang === 'cpp'
                          ? 'C++17 Reference'
                          : refLang === 'python'
                            ? 'Python 3 Reference'
                            : 'Synchronized Trace Code'
                      }
                    />

                    <div className="mt-auto rounded-lg border border-border-subtle bg-bg-primary/50">
                      <button
                        type="button"
                        onClick={() => setVarsOpen((v) => !v)}
                        className="flex w-full items-center justify-between px-3 py-2 text-xs font-semibold text-text-primary"
                      >
                        <span>Variable & Memory Inspector</span>
                        {varsOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      </button>
                      {varsOpen && (
                        <div className="border-t border-border-subtle p-2">
                          <VariableWatchPanel frame={playback.currentFrame} />
                        </div>
                      )}
                    </div>
                  </Card>
                </Panel>

                <PanelResizeHandle className="w-1.5 rounded-full bg-border-subtle transition-colors hover:bg-accent-blue/60" />

                {/* Right: Visualization Canvas + Step Explanation + Sticky Playback */}
                <Panel defaultSize={58} minSize={35}>
                  <Card className="flex h-full flex-col gap-3 overflow-y-auto p-4">
                    {predictMode && (
                      <PredictStepPanel
                        currentFrame={playback.currentFrame}
                        nextFrame={trace.frames[playback.stepIndex + 1]}
                        onAdvance={playback.next}
                      />
                    )}

                    <div className="sr-only" aria-live="polite">
                      {describeVisualState(playback.currentFrame)}
                    </div>

                    <div className="flex-1 space-y-4 rounded-xl border border-border-subtle bg-bg-primary/40 p-4">
                      {isComputing ? (
                        <div className="flex h-full items-center justify-center text-xs text-text-muted">
                          Computing execution trace...
                        </div>
                      ) : (
                        <>
                          {hasTraceDrivenScene(algorithm.id) && (
                            <DryRunProblemScene
                              algorithm={algorithm}
                              parsedInput={parsedInput}
                              frame={playback.currentFrame}
                            />
                          )}
                          {(algorithm.id === 'knapsack-01' ||
                            algorithm.id === 'two-sum' ||
                            algorithm.id === 'gas-station-circuit' ||
                            !hasTraceDrivenScene(algorithm.id)) && (
                            <VisualizerCanvas frame={playback.currentFrame} preferBars={preferBars} />
                          )}
                        </>
                      )}
                    </div>

                    <div className="rounded-lg border border-accent-blue/25 bg-accent-blue/5 px-3 py-2 text-xs text-text-primary">
                      <strong className="font-mono text-accent-blue">
                        Step {playback.stepIndex + 1}/{playback.totalSteps}:{' '}
                      </strong>
                      {playback.currentFrame.explanation}
                    </div>

                    <div className="sticky bottom-0 bg-bg-secondary pt-1">
                      <PlayerControls
                        isPlaying={playback.isPlaying}
                        stepIndex={playback.stepIndex}
                        totalSteps={playback.totalSteps}
                        speed={playback.speed}
                        isFullscreen={fullscreenViz}
                        onTogglePlay={playback.togglePlay}
                        onPrev={playback.prev}
                        onNext={playback.next}
                        onReset={playback.reset}
                        onJumpEnd={() => playback.scrub(playback.totalSteps - 1)}
                        onScrub={playback.scrub}
                        onSpeedChange={playback.setSpeed}
                        onToggleFullscreen={() => setFullscreenViz(true)}
                      />
                    </div>
                  </Card>
                </Panel>
              </PanelGroup>
            </div>

            {/* Mobile/Tablet Stacked Dry Run */}
            <div className="space-y-4 lg:hidden">
              <Card className="space-y-3 p-4">
                <div className="space-y-3 rounded-lg border border-border-subtle bg-bg-primary/40 p-3">
                  {hasTraceDrivenScene(algorithm.id) && (
                    <DryRunProblemScene
                      algorithm={algorithm}
                      parsedInput={parsedInput}
                      frame={playback.currentFrame}
                    />
                  )}
                  {(algorithm.id === 'knapsack-01' ||
                    algorithm.id === 'two-sum' ||
                    algorithm.id === 'gas-station-circuit' ||
                    !hasTraceDrivenScene(algorithm.id)) && (
                    <VisualizerCanvas frame={playback.currentFrame} preferBars={preferBars} />
                  )}
                </div>
                <div className="rounded-lg border border-accent-blue/25 bg-accent-blue/5 px-3 py-2 text-xs text-text-primary">
                  {playback.currentFrame.explanation}
                </div>
                <PlayerControls
                  compact
                  isPlaying={playback.isPlaying}
                  stepIndex={playback.stepIndex}
                  totalSteps={playback.totalSteps}
                  speed={playback.speed}
                  onTogglePlay={playback.togglePlay}
                  onPrev={playback.prev}
                  onNext={playback.next}
                  onReset={playback.reset}
                  onJumpEnd={() => playback.scrub(playback.totalSteps - 1)}
                  onScrub={playback.scrub}
                  onSpeedChange={playback.setSpeed}
                  onToggleFullscreen={() => setFullscreenViz(true)}
                />
              </Card>
              <Card className="space-y-3 p-4">
                <VariableWatchPanel frame={playback.currentFrame} />
                <CodeSyncPanel
                  code={displayedRefCode}
                  activeLine={syncedActiveLine}
                  languageLabel={refLang === 'cpp' ? 'C++17' : refLang === 'python' ? 'Python 3' : 'Trace TS'}
                />
              </Card>
            </div>
          </div>
        )}

        {/* STAGE 5: PRACTICE CODING */}
        {stage === 'practice' && (
          <>
            <div className="hidden lg:block lg:h-[640px]">
              <PanelGroup direction="horizontal" className="gap-2">
                <Panel defaultSize={42} minSize={28}>
                  <Card className="flex h-full flex-col gap-4 overflow-y-auto p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-text-primary">{algorithm.title}</h2>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setPracticePreviewViz((v) => !v)}
                        className="text-xs"
                      >
                        <Eye className="mr-1 h-3.5 w-3.5" />
                        {practicePreviewViz ? 'Hide Visual' : 'Visual Setup'}
                      </Button>
                    </div>
                    <p className="text-sm leading-relaxed text-text-secondary">
                      {algorithm.problemStatement}
                    </p>

                    {practicePreviewViz && (
                      <div className="space-y-3 rounded-lg border border-border-subtle bg-bg-primary/50 p-3">
                        <VisualProblemUnderstanding algorithm={algorithm} parsedInput={parsedInput} />
                        <VisualizerCanvas frame={playback.currentFrame} preferBars={preferBars} />
                      </div>
                    )}

                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                        Examples
                      </h3>
                      {algorithm.examples.map((ex, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3 font-mono text-xs"
                        >
                          <div>Input: {ex.input}</div>
                          <div className="mt-1 text-accent-emerald">Output: {ex.output}</div>
                          {ex.explanation && (
                            <div className="mt-1 font-sans text-[11px] text-text-muted">{ex.explanation}</div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="grid gap-2 text-xs sm:grid-cols-2">
                      <div className="rounded-lg border border-border-subtle bg-bg-primary/50 p-2.5">
                        <div className="text-[10px] font-semibold uppercase text-text-muted">Input</div>
                        <div className="mt-0.5 text-text-secondary">{algorithm.inputFormat}</div>
                      </div>
                      <div className="rounded-lg border border-border-subtle bg-bg-primary/50 p-2.5">
                        <div className="text-[10px] font-semibold uppercase text-text-muted">Output</div>
                        <div className="mt-0.5 text-text-secondary">{algorithm.outputFormat}</div>
                      </div>
                    </div>

                    {algorithm.constraints.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                          Constraints
                        </h3>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 font-mono text-xs text-text-secondary">
                          {algorithm.constraints.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {algorithm.intuition.length > 0 && (
                      <details className="rounded-lg border border-border-subtle bg-bg-primary/40 p-3 text-xs">
                        <summary className="cursor-pointer font-semibold text-text-primary">
                          Hint (Click to reveal)
                        </summary>
                        <p className="mt-1.5 text-text-secondary">{algorithm.intuition[0]}</p>
                      </details>
                    )}
                  </Card>
                </Panel>

                <PanelResizeHandle className="w-1.5 rounded-full bg-border-subtle transition-colors hover:bg-accent-blue/60" />

                <Panel defaultSize={58} minSize={35}>
                  <Card className="h-full overflow-hidden p-4">
                    <MonacoPlayground
                      algorithm={algorithm}
                      onLanguageChange={setPlaygroundLang}
                      onExecutionUpdate={setLatestExecutionResult}
                    />
                  </Card>
                </Panel>
              </PanelGroup>
            </div>

            <div className="grid gap-4 lg:hidden">
              <Card className="space-y-4 p-5">
                <h2 className="text-base font-semibold text-text-primary">{algorithm.title}</h2>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {algorithm.problemStatement}
                </p>
                <div className="space-y-2">
                  {algorithm.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3 font-mono text-xs"
                    >
                      <div>Input: {ex.input}</div>
                      <div className="mt-1 text-accent-emerald">Output: {ex.output}</div>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className="min-h-[560px] overflow-hidden p-4">
                <MonacoPlayground
                  algorithm={algorithm}
                  onLanguageChange={setPlaygroundLang}
                  onExecutionUpdate={setLatestExecutionResult}
                />
              </Card>
            </div>
          </>
        )}

        {/* STAGE 6: REVISION */}
        {stage === 'revision' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="space-y-4 p-5 lg:col-span-6">
              <h2 className="text-base font-semibold text-text-primary">
                Revision Summary & Key Observations
              </h2>
              <div className="flex flex-wrap gap-2">
                <Badge variant="cyan">Time: {approach.timeComplexity}</Badge>
                <Badge variant="violet">Space: {approach.spaceComplexity}</Badge>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                  Key Takeaways
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                  {algorithm.keyTakeaways.map((k, i) => (
                    <li key={i}>{k}</li>
                  ))}
                </ul>
              </div>

              {algorithm.commonMistakes.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-amber">
                    Common Mistakes
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                    {algorithm.commonMistakes.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              {algorithm.interviewFollowUps.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-violet">
                    Interview Follow-Up Questions
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-text-secondary">
                    {algorithm.interviewFollowUps.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>

            <Card className="space-y-4 p-5 lg:col-span-6">
              <h2 className="text-base font-semibold text-text-primary">
                Personal Notes & Confidence
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-text-muted">Confidence Level:</span>
                {(['low', 'medium', 'high'] as RevisionConfidence[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      if (!revisionEntry) addToRevision(algorithm.id);
                      updateRevisionConfidence(algorithm.id, lvl);
                      if (accessToken) {
                        void upsertRevisionApi(accessToken, {
                          algorithmId: algorithm.id,
                          confidence: lvl,
                          notes: noteDraft,
                          markReviewed: true,
                        }).catch(() => {});
                      }
                    }}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors',
                      revisionEntry?.confidence === lvl
                        ? 'border-accent-blue bg-accent-blue/15 text-accent-blue'
                        : 'border-border-subtle text-text-secondary hover:text-text-primary'
                    )}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="revision-note-box" className="mb-1.5 block text-xs font-medium text-text-secondary">
                  Personal Notes
                </label>
                <textarea
                  id="revision-note-box"
                  rows={6}
                  value={noteDraft}
                  onChange={(e) => {
                    setNoteDraft(e.target.value);
                    setNoteSaved(false);
                  }}
                  placeholder="Write invariants, edge cases, or mistakes to remember for interviews..."
                  className="w-full rounded-lg border border-border-subtle bg-bg-primary p-3 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
                />
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-accent-emerald">
                    {noteSaved ? (accessToken ? 'Saved to account!' : 'Saved locally!') : ''}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => {
                      setPersonalNote(algorithm.id, noteDraft);
                      setNoteSaved(true);
                      if (accessToken) {
                        void upsertRevisionApi(accessToken, {
                          algorithmId: algorithm.id,
                          confidence: revisionEntry?.confidence ?? 'medium',
                          notes: noteDraft,
                        }).catch(() => {});
                      }
                    }}
                  >
                    Save Notes
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Persistent Overlay / Drawer AI Tutor (Never squeezes editor or visualization; preserves conversation on minimize) */}
      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex flex-col border-l border-border-subtle bg-bg-secondary shadow-2xl transition-transform duration-200',
          tutorWide ? 'w-full sm:w-[540px]' : 'w-full sm:w-[400px]',
          tutorOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'
        )}
        aria-hidden={!tutorOpen}
      >
        <div className="flex items-center justify-between border-b border-border-subtle px-3 py-1.5 text-[11px] text-text-muted">
          <span>AI Tutor Drawer</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setTutorWide((w) => !w)}
              className="hidden rounded px-1.5 py-0.5 hover:bg-bg-tertiary hover:text-text-primary sm:inline-flex"
              title="Toggle drawer width"
            >
              {tutorWide ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setTutorOpen(false)}
              className="rounded px-1.5 py-0.5 hover:bg-bg-tertiary hover:text-text-primary"
              title="Minimize AI Tutor (keeps conversation)"
            >
              Minimize
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">
          <AITutorSidebar
            algorithm={algorithm}
            approachId={approach.id}
            learningStage={stage}
            problemSceneState={{
              sceneId: algorithm.id,
              summary: `${algorithm.title} (${stage} stage)`,
              state: parsedInput,
            }}
            parsedInput={parsedInput}
            language={playgroundLang}
            referenceCode={displayedRefCode}
            frame={playback.currentFrame}
            userCode={codeDrafts[`${algorithm.id}:${playgroundLang}`]}
            executionResult={latestExecutionResult}
            onExecuteAction={handleTutorAction}
            onClose={() => setTutorOpen(false)}
          />
        </div>
      </div>

      {/* Fullscreen Visualization Modal */}
      {fullscreenViz && (
        <div className="fixed inset-0 z-50 flex flex-col bg-bg-primary p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-text-primary">
              {algorithm.title} — {approach.name}
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setFullscreenViz(false)}>
              <X className="h-4 w-4" />
              Close Fullscreen
            </Button>
          </div>
          <div className="flex-1 overflow-auto rounded-xl border border-border-subtle bg-bg-secondary p-6">
            <VisualizerCanvas frame={playback.currentFrame} preferBars={preferBars} />
          </div>
          <div className="mt-3">
            <PlayerControls
              isPlaying={playback.isPlaying}
              stepIndex={playback.stepIndex}
              totalSteps={playback.totalSteps}
              speed={playback.speed}
              isFullscreen
              onTogglePlay={playback.togglePlay}
              onPrev={playback.prev}
              onNext={playback.next}
              onReset={playback.reset}
              onJumpEnd={() => playback.scrub(playback.totalSteps - 1)}
              onScrub={playback.scrub}
              onSpeedChange={playback.setSpeed}
              onToggleFullscreen={() => setFullscreenViz(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
