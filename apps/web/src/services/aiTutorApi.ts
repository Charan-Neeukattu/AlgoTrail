import type { SupportedLanguageId } from '@algovision/engine';
import { API_BASE } from '@/config/api';
import { useAppStore } from '@/store/useAppStore';
import { ApiRequestError } from './executeApi';

export type TutorMode =
  | 'beginner'
  | 'detailed'
  | 'interview'
  | 'hint-only'
  | 'debugging'
  | 'quiz';

export type LearningStage =
  | 'understand'
  | 'intuition'
  | 'approaches'
  | 'dry-run'
  | 'practice'
  | 'revision';

export type ValidatedTutorAction =
  | { type: 'open_visual_scene'; label: string }
  | { type: 'load_example'; label: string; input: Record<string, unknown> }
  | { type: 'goto_step'; label: string; stepIndex: number }
  | { type: 'highlight_line'; label: string; lineNumber: number }
  | { type: 'open_approach'; label: string; approachId: string }
  | { type: 'compare_approaches'; label: string; approachIds: [string, string] };

export interface TutorChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: ValidatedTutorAction[];
}

export interface StreamTutorParams {
  algorithmId: string;
  approachId: string;
  tutorMode: TutorMode;
  language: SupportedLanguageId;
  learningStage?: LearningStage;
  problemSceneState?: {
    sceneId?: string;
    summary?: string;
    state?: Record<string, unknown>;
  };
  referenceCode?: string;
  userCode?: string;
  customInput?: Record<string, unknown>;
  executionResult?: {
    verdict: string;
    stdout?: string;
    stderr?: string;
    compileOutput?: string;
    runtimeMs?: number | null;
    passedCount?: number;
    totalCount?: number;
  };
  stepFrame?: {
    stepIndex: number;
    lineNumber: number;
    eventType?: string;
    explanation: string;
    variables: Record<string, string | number | boolean | null>;
    callStack?: Array<{ fn: string; args: string }>;
  };
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  userMessage: string;
  signal?: AbortSignal;
  onDelta: (chunk: string) => void;
  onCleanContent?: (clean: string) => void;
  onActions?: (actions: ValidatedTutorAction[]) => void;
}

export async function streamAiTutor(params: StreamTutorParams): Promise<void> {
  const token = useAppStore.getState().accessToken;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/ai/tutor`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: params.signal,
      body: JSON.stringify({
        algorithmId: params.algorithmId,
        approachId: params.approachId,
        tutorMode: params.tutorMode,
        language: params.language,
        learningStage: params.learningStage,
        problemSceneState: params.problemSceneState,
        referenceCode: params.referenceCode,
        userCode: params.userCode,
        customInput: params.customInput,
        executionResult: params.executionResult,
        stepFrame: params.stepFrame,
        history: params.history,
        userMessage: params.userMessage,
      }),
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    throw new ApiRequestError(
      `Cannot reach AI Tutor backend at ${API_BASE}. Start apps/api (npm --workspace=apps/api run dev).`,
      0,
      'API_UNREACHABLE'
    );
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as {
      message?: string;
      code?: string;
      setupInstructions?: string[];
    };
    throw new ApiRequestError(
      data.message ?? `AI Tutor request failed (${res.status})`,
      res.status,
      data.code,
      data.setupInstructions
    );
  }

  if (!res.body) {
    throw new ApiRequestError('Empty response stream from AI Tutor.', 500);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payloadStr = trimmed.slice(5).trim();
      try {
        const parsed = JSON.parse(payloadStr) as {
          delta?: string;
          cleanContent?: string;
          actions?: ValidatedTutorAction[];
          done?: boolean;
          error?: string;
        };
        if (parsed.error) {
          throw new ApiRequestError(parsed.error, 502);
        }
        if (parsed.delta) {
          params.onDelta(parsed.delta);
        }
        if (typeof parsed.cleanContent === 'string') {
          params.onCleanContent?.(parsed.cleanContent);
        }
        if (Array.isArray(parsed.actions)) {
          params.onActions?.(parsed.actions);
        }
      } catch (e) {
        if (e instanceof ApiRequestError) throw e;
      }
    }
  }
}
