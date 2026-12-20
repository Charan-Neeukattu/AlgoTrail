import { useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import {
  AlertCircle,
  Bug,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Wand2,
} from 'lucide-react';
import {
  LANGUAGE_LIST,
  LANGUAGE_REGISTRY,
  buildStarterTemplate,
  detectDraftCompatibility,
  type AlgorithmDefinition,
} from '@algovision/engine';
import { useAppStore } from '@/store/useAppStore';
import {
  ApiRequestError,
  runCodeApi,
  submitSolutionApi,
  traceCustomCodeApi,
  type CustomTraceFrame,
  type PlaygroundLang,
  type RunResponse,
  type SubmitResponse,
} from '@/services/executeApi';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatCodeForLanguage, isFormattingSupported } from '@/utils/codeFormatter';

let monacoFormattersRegistered = false;

function getStarterForLang(algorithm: AlgorithmDefinition, lang: PlaygroundLang): string {
  return buildStarterTemplate(algorithm, lang);
}

export interface ExecutionSummary {
  verdict: string;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  runtimeMs?: number | null;
  passedCount?: number;
  totalCount?: number;
}

export function MonacoPlayground({
  algorithm,
  onLanguageChange,
  onExecutionUpdate,
}: {
  algorithm: AlgorithmDefinition;
  onLanguageChange?: (lang: PlaygroundLang) => void;
  onExecutionUpdate?: (result: ExecutionSummary) => void;
}) {
  const { theme, codeDrafts, submissionHistory, saveCodeDraft, clearCodeDraft, addSubmissionRecord } =
    useAppStore();
  const [lang, setLang] = useState<PlaygroundLang>('cpp');
  const [stdin, setStdin] = useState('');
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);
  const [bottomTab, setBottomTab] = useState<'cases' | 'stdin' | 'output' | 'history' | 'trace'>('cases');
  const [fullscreen, setFullscreen] = useState(false);
  const [loading, setLoading] = useState<'run' | 'submit' | 'trace' | null>(null);
  const [formatError, setFormatError] = useState<string | null>(null);
  const [errorInfo, setErrorInfo] = useState<{
    message: string;
    setupInstructions?: string[];
  } | null>(null);
  const [runResult, setRunResult] = useState<RunResponse | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitResponse | null>(null);
  const [customTrace, setCustomTrace] = useState<CustomTraceFrame[] | null>(null);
  const [traceIdx, setTraceIdx] = useState(0);

  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const inFlightRef = useRef(false);

  const draftKey = `${algorithm.id}:${lang}`;
  const rawDraft = codeDrafts[draftKey];
  const hasDraft = rawDraft !== undefined;
  const draftCompat = hasDraft ? detectDraftCompatibility(algorithm, lang, rawDraft) : null;

  useEffect(() => {
    if (hasDraft && draftCompat?.status === 'auto-upgrade') {
      clearCodeDraft(algorithm.id, lang);
    }
  }, [algorithm.id, lang, hasDraft, draftCompat?.status, clearCodeDraft]);

  const currentCode =
    hasDraft && draftCompat?.status !== 'auto-upgrade'
      ? rawDraft
      : getStarterForLang(algorithm, lang);
  const formattingSupported = isFormattingSupported(lang);

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    if (!monacoFormattersRegistered) {
      monacoFormattersRegistered = true;
      const monacoLangs: Array<{ monacoId: string; langId: PlaygroundLang }> = [
        { monacoId: 'cpp', langId: 'cpp' },
        { monacoId: 'c', langId: 'c' },
        { monacoId: 'java', langId: 'java' },
        { monacoId: 'python', langId: 'python' },
        { monacoId: 'javascript', langId: 'javascript' },
        { monacoId: 'typescript', langId: 'typescript' },
      ];
      for (const { monacoId, langId } of monacoLangs) {
        monaco.languages.registerDocumentFormattingEditProvider(monacoId, {
          provideDocumentFormattingEdits(model: { getValue(): string; getFullModelRange(): ReturnType<NonNullable<ReturnType<Parameters<OnMount>[0]['getModel']>>['getFullModelRange']> }) {
            const res = formatCodeForLanguage(langId, model.getValue());
            if (!res.ok || res.formatted === undefined || res.formatted === model.getValue()) {
              return [];
            }
            return [{ range: model.getFullModelRange(), text: res.formatted }];
          },
        });
      }
    }
  };

  const handleFormat = () => {
    setFormatError(null);
    if (!formattingSupported) {
      setFormatError(`Code formatting is not supported for ${lang}.`);
      return;
    }
    const editor = editorRef.current;
    const raw = editor?.getValue() ?? currentCode;
    const res = formatCodeForLanguage(lang, raw);
    if (!res.ok) {
      setFormatError(res.error ?? 'Could not format code.');
      return;
    }
    if (res.formatted !== undefined && res.formatted !== raw) {
      const model = editor?.getModel();
      if (editor && model) {
        editor.pushUndoStop();
        editor.executeEdits('algovision-formatter', [
          { range: model.getFullModelRange(), text: res.formatted },
        ]);
        editor.pushUndoStop();
      } else {
        saveCodeDraft(algorithm.id, lang, res.formatted);
      }
    }
  };

  const handleReset = () => {
    clearCodeDraft(algorithm.id, lang);
    setErrorInfo(null);
    setFormatError(null);
  };

  const handleRun = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading('run');
    setErrorInfo(null);
    setSubmitResult(null);
    setBottomTab('output');
    const selectedCase = algorithm.sampleTestCases[selectedCaseIdx] ?? algorithm.sampleTestCases[0];
    const useCustom = bottomTab === 'stdin' || stdin.trim().length > 0;
    const effectiveStdin = useCustom ? stdin : selectedCase?.inputSummary ?? '';
    const effectiveExpected = useCustom ? undefined : selectedCase?.expectedOutput;
    try {
      const res = await runCodeApi({
        algorithmId: algorithm.id,
        language: lang,
        sourceCode: currentCode,
        stdin: effectiveStdin,
        expectedOutput: effectiveExpected,
      });
      setRunResult(res);
      onExecutionUpdate?.({
        verdict: res.verdict,
        stdout: res.stdout,
        stderr: res.stderr,
        compileOutput: res.compileOutput,
        runtimeMs: res.runtimeMs,
      });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrorInfo({ message: err.message, setupInstructions: err.setupInstructions });
      } else {
        setErrorInfo({ message: 'Unexpected execution error.' });
      }
    } finally {
      inFlightRef.current = false;
      setLoading(null);
    }
  };

  const handleSubmit = async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading('submit');
    setErrorInfo(null);
    setRunResult(null);
    setBottomTab('output');
    try {
      const res = await submitSolutionApi({
        algorithmId: algorithm.id,
        language: lang,
        sourceCode: currentCode,
      });
      setSubmitResult(res);
      addSubmissionRecord({
        algoId: algorithm.id,
        language: lang,
        verdict: res.overallVerdict,
        passedCount: res.passedCount,
        totalCount: res.totalCount,
      });
      const firstFail = res.results.find((r) => r.verdict !== 'Accepted');
      onExecutionUpdate?.({
        verdict: res.overallVerdict,
        passedCount: res.passedCount,
        totalCount: res.totalCount,
        compileOutput: firstFail?.compileOutput,
        stderr: firstFail?.stderr,
        stdout: firstFail?.actualOutput,
      });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setErrorInfo({ message: err.message, setupInstructions: err.setupInstructions });
      } else {
        setErrorInfo({ message: 'Unexpected submission error.' });
      }
    } finally {
      inFlightRef.current = false;
      setLoading(null);
    }
  };

  const handleCustomTrace = async () => {
    setLoading('trace');
    setErrorInfo(null);
    setBottomTab('trace');
    try {
      const res = await traceCustomCodeApi({
        language: lang,
        sourceCode: currentCode,
        stdin,
      });
      setRunResult(res.execution);
      setCustomTrace(res.trace.frames);
      setTraceIdx(0);
    } catch (err) {
      setCustomTrace(null);
      if (err instanceof ApiRequestError) {
        setErrorInfo({ message: err.message, setupInstructions: err.setupInstructions });
      } else {
        setErrorInfo({ message: 'Unexpected trace error.' });
      }
    } finally {
      setLoading(null);
    }
  };

  const activeTraceFrame = customTrace?.[traceIdx];

  const content = (
    <div className="flex h-full flex-col gap-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="monaco-lang" className="sr-only">
            Programming Language
          </label>
          <select
            id="monaco-lang"
            value={lang}
            onChange={(e) => {
              const nextLang = e.target.value as PlaygroundLang;
              setLang(nextLang);
              onLanguageChange?.(nextLang);
              setErrorInfo(null);
              if (nextLang !== 'python' && bottomTab === 'trace') {
                setBottomTab('cases');
              }
            }}
            className="h-8 rounded-md border border-border-strong bg-bg-tertiary px-2.5 font-mono text-xs text-text-primary"
          >
            {LANGUAGE_LIST.filter((item) => item.executionAvailable).map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.runtimeVersion})
              </option>
            ))}
          </select>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleFormat}
            disabled={!formattingSupported || loading !== null}
            title={formattingSupported ? `Format ${lang} code` : `Formatting is not supported for ${lang}`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Format</span>
          </Button>

          <Button variant="ghost" size="sm" onClick={handleReset} title="Reset to starter code">
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </Button>

          {hasDraft && <Badge variant="cyan">Draft Saved</Badge>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {lang === 'python' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleCustomTrace}
              disabled={loading !== null}
              title="Trace Python custom code line-by-line"
            >
              <Bug className="h-3.5 w-3.5" />
              <span>{loading === 'trace' ? 'Tracing...' : 'Trace Python'}</span>
            </Button>
          ) : (
            <span
              className="hidden rounded-md border border-border-subtle bg-bg-secondary px-2 py-1 text-[11px] text-text-muted md:inline-flex"
              title="Arbitrary custom-code line tracing is currently supported for Python 3 only; execution is supported for C++, Python, Java, C, and JavaScript."
            >
              Execution: Supported · Tracing: Python only
            </span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={handleRun}
            disabled={loading !== null}
          >
            <Play className="h-3.5 w-3.5" />
            <span>{loading === 'run' ? 'Running...' : 'Run Code'}</span>
          </Button>
          <Button size="sm" onClick={handleSubmit} disabled={loading !== null}>
            <Send className="h-3.5 w-3.5" />
            <span>{loading === 'submit' ? 'Evaluating...' : 'Submit'}</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? 'Exit fullscreen editor' : 'Fullscreen editor'}
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {draftCompat?.status === 'incompatible-user-code' && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-accent-amber/40 bg-accent-amber/10 px-3 py-2 text-xs text-accent-amber"
        >
          <span>
            This problem&apos;s function contract was updated to{' '}
            <code className="font-mono font-semibold">{draftCompat.expectedSignatureLabel}</code>.
            Your saved draft is preserved below.
          </span>
          <Button variant="outline" size="sm" onClick={handleReset}>
            Update to New Template
          </Button>
        </div>
      )}

      {formatError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 rounded-md border border-accent-amber/40 bg-accent-amber/10 px-3 py-1.5 text-xs text-accent-amber"
        >
          <span>Format error: {formatError}</span>
          <button
            type="button"
            onClick={() => setFormatError(null)}
            className="text-[11px] underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Monaco Editor */}
      <div className="min-h-[280px] flex-1 overflow-hidden rounded-lg border border-border-subtle">
        <Editor
          height="100%"
          language={(LANGUAGE_REGISTRY[lang] ?? LANGUAGE_REGISTRY.cpp).monacoLanguage}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          value={currentCode}
          onMount={handleMount}
          onChange={(val) => saveCodeDraft(algorithm.id, lang, val ?? '')}
          loading={<Skeleton className="h-full w-full" />}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', monospace",
            lineNumbers: 'on',
            matchBrackets: 'always',
            bracketPairColorization: { enabled: true },
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 10 },
          }}
        />
      </div>

      {/* Console / Test Cases / Custom Input / Python Trace */}
      <div className="rounded-lg border border-border-subtle bg-bg-primary/60 p-3">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-2">
          <div className="flex gap-1">
            {(['cases', 'stdin', 'output', 'history', ...(lang === 'python' ? (['trace'] as const) : [])] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setBottomTab(t)}
                className={`rounded px-2.5 py-1 text-xs font-medium ${
                  bottomTab === t
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {t === 'cases'
                  ? 'Test Cases'
                  : t === 'stdin'
                  ? 'Custom Stdin'
                  : t === 'output'
                  ? 'Output & Verdict'
                  : t === 'history'
                  ? 'Submissions'
                  : 'Custom Code Trace'}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-text-muted">
            Isolated execution sandbox
          </span>
        </div>

        {bottomTab === 'cases' && (
          <div className="grid gap-2 sm:grid-cols-2">
            {algorithm.sampleTestCases.map((tc, idx) => (
              <button
                key={tc.id}
                type="button"
                onClick={() => setSelectedCaseIdx(idx)}
                className={`rounded-md border px-2.5 py-2 text-left font-mono text-xs transition-colors ${
                  selectedCaseIdx === idx
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-border-subtle bg-bg-secondary hover:border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between text-text-muted">
                  <span>{tc.label}</span>
                  {selectedCaseIdx === idx && (
                    <span className="text-[10px] font-semibold text-[var(--accent-primary)]">
                      Selected
                    </span>
                  )}
                </div>
                <div className="mt-0.5 truncate text-text-primary">{tc.inputSummary}</div>
                <div className="mt-0.5 text-accent-emerald">Expected: {tc.expectedOutput}</div>
              </button>
            ))}
          </div>
        )}

        {bottomTab === 'stdin' && (
          <textarea
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={3}
            placeholder="Enter custom standard input (stdin)..."
            className="w-full rounded-md border border-border-strong bg-bg-secondary p-2 font-mono text-xs text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
          />
        )}

        {bottomTab === 'output' && (
          <div className="space-y-2 text-xs">
            {errorInfo && (
              <div
                role="alert"
                className="rounded-lg border border-accent-amber/40 bg-accent-amber/10 p-3 text-accent-amber"
              >
                <div className="flex items-start gap-2 font-medium">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorInfo.message}</span>
                </div>
                {errorInfo.setupInstructions && (
                  <ul className="mt-2 list-disc space-y-0.5 pl-6 text-[11px] text-text-secondary">
                    {errorInfo.setupInstructions.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {runResult && (
              <div className="space-y-2 font-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={runResult.verdict === 'Accepted' ? 'emerald' : 'rose'}>
                    {runResult.verdict}
                  </Badge>
                  {runResult.runtimeMs !== null && (
                    <span className="text-text-muted">{runResult.runtimeMs} ms</span>
                  )}
                  {runResult.memoryKb !== null && (
                    <span className="text-text-muted">{runResult.memoryKb} KB</span>
                  )}
                </div>
                {runResult.compileOutput && (
                  <pre className="overflow-x-auto rounded bg-accent-rose/10 p-2 text-accent-rose">
                    {runResult.compileOutput}
                  </pre>
                )}
                {runResult.stderr && (
                  <pre className="overflow-x-auto rounded bg-accent-rose/10 p-2 text-accent-rose">
                    {runResult.stderr}
                  </pre>
                )}
                <pre className="overflow-x-auto rounded bg-bg-secondary p-2 text-text-primary">
                  {runResult.stdout || '(empty stdout)'}
                </pre>
              </div>
            )}

            {submitResult && (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-accent-cyan" />
                    <Badge variant={submitResult.overallVerdict === 'Accepted' ? 'emerald' : 'rose'}>
                      {submitResult.overallVerdict} ({submitResult.passedCount}/{submitResult.totalCount})
                    </Badge>
                  </div>
                  <span className="text-[11px] text-text-muted">{submitResult.persistenceNote}</span>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {submitResult.results.map((r) => (
                    <div
                      key={r.testCaseId}
                      className="rounded border border-border-subtle bg-bg-secondary p-2 font-mono text-[11px]"
                    >
                      <div className="flex justify-between">
                        <span>{r.label}</span>
                        <span className={r.verdict === 'Accepted' ? 'text-accent-emerald' : 'text-accent-rose'}>
                          {r.verdict}
                        </span>
                      </div>
                      <div className="mt-1 text-text-muted">Expected: {r.expectedOutput}</div>
                      <div className="text-text-primary">Actual: {r.actualOutput || '(empty)'}</div>
                      {(r.compileOutput || r.stderr) && (
                        <pre className="mt-1 overflow-x-auto rounded bg-accent-rose/10 p-1.5 text-[10px] text-accent-rose">
                          {r.compileOutput || r.stderr}
                        </pre>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!errorInfo && !runResult && !submitResult && (
              <p className="text-text-muted">Run your code or submit against test cases to see real output.</p>
            )}
          </div>
        )}

        {bottomTab === 'history' && (
          <div className="space-y-1.5 text-xs">
            {submissionHistory.filter((s) => s.algoId === algorithm.id).length === 0 ? (
              <p className="text-text-muted">No submissions recorded yet for this problem.</p>
            ) : (
              submissionHistory
                .filter((s) => s.algoId === algorithm.id)
                .map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-md border border-border-subtle bg-bg-secondary px-3 py-2 font-mono text-[11px]"
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={sub.verdict === 'Accepted' ? 'emerald' : 'rose'}>
                        {sub.verdict}
                      </Badge>
                      <span className="text-text-secondary uppercase">{sub.language}</span>
                    </div>
                    <div className="flex items-center gap-3 text-text-muted">
                      <span>
                        {sub.passedCount}/{sub.totalCount} passed
                      </span>
                      <span>{new Date(sub.timestamp).toLocaleTimeString()}</span>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}

        {bottomTab === 'trace' && (
          <div className="space-y-2 text-xs">
            {errorInfo && (
              <div role="alert" className="rounded border border-accent-amber/40 bg-accent-amber/10 p-2.5 text-accent-amber">
                {errorInfo.message}
              </div>
            )}
            {activeTraceFrame ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="violet">
                    <Sparkles className="h-3 w-3" />
                    Line {activeTraceFrame.lineNumber} · {activeTraceFrame.event} ({activeTraceFrame.functionName})
                  </Badge>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={traceIdx <= 0}
                      onClick={() => setTraceIdx((i) => Math.max(0, i - 1))}
                    >
                      Prev
                    </Button>
                    <span className="font-mono text-text-muted">
                      {traceIdx + 1}/{customTrace!.length}
                    </span>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={traceIdx >= customTrace!.length - 1}
                      onClick={() => setTraceIdx((i) => Math.min(customTrace!.length - 1, i + 1))}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                <pre className="overflow-x-auto rounded bg-bg-secondary p-2 font-mono text-[11px] text-text-primary">
                  Variables: {JSON.stringify(activeTraceFrame.variables, null, 2)}
                </pre>
              </div>
            ) : (
              !errorInfo && (
                <p className="text-text-muted">
                  Click <strong>Trace Python</strong> to capture line-by-line variables and call frames
                  for Python 3 code (C++ and Java custom tracing are not yet supported).
                </p>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (fullscreen) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Fullscreen Coding Playground"
        className="fixed inset-0 z-50 flex flex-col bg-bg-primary p-4 sm:p-6"
      >
        {content}
      </div>
    );
  }

  return content;
}
