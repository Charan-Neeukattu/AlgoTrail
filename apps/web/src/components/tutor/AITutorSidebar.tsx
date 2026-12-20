import { useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { AlgorithmDefinition, StepFrame, SupportedLanguageId } from '@algovision/engine';
import { ApiRequestError } from '@/services/executeApi';
import {
  streamAiTutor,
  type LearningStage,
  type TutorChatMessage,
  type TutorMode,
  type ValidatedTutorAction,
} from '@/services/aiTutorApi';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { MarkdownMessage } from './MarkdownMessage';

const QUICK_ACTIONS = [
  { label: 'Teach Problem', prompt: 'Teach me this problem step by step from the visual example to optimal complexity.' },
  { label: 'Explain Step', prompt: 'Explain the current execution step, variables, and why this line ran.' },
  { label: 'Explain Code', prompt: 'Explain how the active reference code works line by line.' },
  { label: 'Hint', prompt: 'Give me a conceptual hint without revealing the full solution.' },
  { label: 'Debug Code', prompt: 'Analyze my code and latest execution output for bugs or edge cases.' },
  { label: 'Compare', prompt: 'Compare the brute-force, better, and optimal approaches for this problem.' },
];

export function AITutorSidebar({
  algorithm,
  approachId,
  learningStage,
  problemSceneState,
  parsedInput,
  language = 'cpp',
  referenceCode,
  frame,
  userCode,
  executionResult,
  onExecuteAction,
  onClose,
}: {
  algorithm: AlgorithmDefinition;
  approachId: string;
  learningStage?: LearningStage;
  problemSceneState?: {
    sceneId?: string;
    summary?: string;
    state?: Record<string, unknown>;
  };
  parsedInput: Record<string, unknown>;
  language?: SupportedLanguageId;
  referenceCode?: string;
  frame: StepFrame;
  userCode?: string;
  executionResult?: {
    verdict: string;
    stdout?: string;
    stderr?: string;
    compileOutput?: string;
    runtimeMs?: number | null;
    passedCount?: number;
    totalCount?: number;
  };
  onExecuteAction?: (action: ValidatedTutorAction) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<TutorMode>('beginner');
  const [messages, setMessages] = useState<TutorChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [errorInfo, setErrorInfo] = useState<{
    message: string;
    setupInstructions?: string[];
    lastPrompt?: string;
  } | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || streaming) return;

    setErrorInfo(null);
    const userMsg: TutorChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };
    const assistantId = `a-${Date.now()}`;
    const assistantMsg: TutorChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
    };

    const historySnapshot = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
    setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamAiTutor({
        algorithmId: algorithm.id,
        approachId,
        tutorMode: mode,
        language,
        learningStage,
        problemSceneState,
        referenceCode,
        userCode,
        customInput: parsedInput,
        executionResult,
        stepFrame: {
          stepIndex: frame.stepIndex,
          lineNumber: frame.lineNumber,
          eventType: frame.eventType,
          explanation: frame.explanation,
          variables: frame.variables,
          callStack: frame.memory?.callStack,
        },
        history: historySnapshot,
        userMessage: trimmed,
        signal: controller.signal,
        onDelta: (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + chunk } : m
            )
          );
        },
        onCleanContent: (clean) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: clean } : m))
          );
        },
        onActions: (actions) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, actions } : m))
          );
        },
      });
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content.length > 0));
      if (err instanceof ApiRequestError) {
        setErrorInfo({
          message: err.message,
          setupInstructions: err.setupInstructions,
          lastPrompt: trimmed,
        });
      } else {
        setErrorInfo({
          message: 'Failed to stream AI Tutor response.',
          lastPrompt: trimmed,
        });
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  return (
    <aside
      aria-label="AI Coding Tutor"
      className="flex h-full flex-col bg-bg-secondary"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border-subtle px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-accent-violet" />
          <span className="text-sm font-semibold text-text-primary">AI Tutor</span>
          <Badge variant="violet">Step #{frame.stepIndex + 1}</Badge>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              setMessages([]);
              setErrorInfo(null);
            }}
            aria-label="Clear chat"
            title="Clear chat"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close AI Tutor">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Mode Selector + Quick Actions */}
      <div className="space-y-2 border-b border-border-subtle px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="tutor-mode" className="text-[11px] font-medium text-text-muted">
            Tutor Mode:
          </label>
          <select
            id="tutor-mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as TutorMode)}
            className="h-7 rounded border border-border-strong bg-bg-tertiary px-2 text-xs text-text-primary"
          >
            <option value="beginner">Beginner Explanation</option>
            <option value="detailed">Detailed Explanation</option>
            <option value="interview">Interview Prep</option>
            <option value="hint-only">Hint-Only Mode</option>
            <option value="debugging">Code Debugging</option>
            <option value="quiz">Quiz Mode</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1">
          {QUICK_ACTIONS.map((qa) => (
            <button
              key={qa.label}
              type="button"
              disabled={streaming}
              onClick={() => sendPrompt(qa.prompt)}
              className="rounded-md border border-border-subtle bg-bg-primary/60 px-2 py-1 text-[11px] text-text-secondary transition-colors hover:border-accent-violet/40 hover:text-text-primary disabled:opacity-50"
            >
              {qa.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
        {messages.length === 0 && !errorInfo && (
          <div className="rounded-lg border border-border-subtle bg-bg-primary/50 p-3 text-xs text-text-muted">
            Ask anything about <strong className="text-text-primary">{algorithm.title}</strong>,
            Step #{frame.stepIndex + 1} (Line {frame.lineNumber}), or click a quick action above.
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={
              msg.role === 'user'
                ? 'ml-6 rounded-lg border border-accent-blue/30 bg-accent-blue/10 p-2.5 text-xs text-text-primary'
                : 'mr-2 rounded-lg border border-border-subtle bg-bg-primary/60 p-2.5'
            }
          >
            {msg.role === 'user' ? (
              msg.content
            ) : msg.content ? (
              <div className="space-y-2">
                <MarkdownMessage content={msg.content} />
                {msg.actions && msg.actions.length > 0 && onExecuteAction && (
                  <div className="flex flex-wrap gap-1.5 border-t border-border-subtle pt-2">
                    {msg.actions.map((act, idx) => (
                      <button
                        key={`${msg.id}-act-${idx}`}
                        type="button"
                        onClick={() => onExecuteAction(act)}
                        className="inline-flex items-center gap-1 rounded-md border border-accent-violet/40 bg-accent-violet/10 px-2 py-1 text-[11px] font-medium text-accent-violet transition-colors hover:bg-accent-violet/20"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <span className="animate-pulse font-mono text-xs text-text-muted">Thinking...</span>
            )}
          </div>
        ))}

        {errorInfo && (
          <div
            role="alert"
            className="rounded-lg border border-accent-amber/40 bg-accent-amber/10 p-3 text-xs text-accent-amber"
          >
            <div className="flex items-start gap-2 font-medium">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorInfo.message}</span>
            </div>
            {errorInfo.setupInstructions && (
              <ul className="mt-2 list-disc space-y-0.5 pl-5 text-[11px] text-text-secondary">
                {errorInfo.setupInstructions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            )}
            {errorInfo.lastPrompt && (
              <Button
                size="sm"
                variant="secondary"
                className="mt-2.5"
                onClick={() => sendPrompt(errorInfo.lastPrompt!)}
              >
                <RefreshCw className="h-3 w-3" />
                Retry
              </Button>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="shrink-0 flex items-center gap-2 border-t border-border-subtle bg-bg-secondary p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this step or your code..."
          aria-label="Ask AI Tutor"
          className="h-8 flex-1 rounded-md border border-border-strong bg-bg-primary px-2.5 text-xs text-text-primary placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-violet"
        />
        {streaming ? (
          <Button type="button" size="sm" variant="secondary" onClick={handleStop}>
            <Square className="h-3 w-3" />
            Stop
          </Button>
        ) : (
          <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Send message">
            <Send className="h-3.5 w-3.5" />
          </Button>
        )}
      </form>
    </aside>
  );
}
