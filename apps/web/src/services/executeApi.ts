import type { SupportedLanguageId } from '@algovision/engine';
import { API_BASE } from '@/config/api';
import { useAppStore } from '@/store/useAppStore';

export type PlaygroundLang = SupportedLanguageId;

export interface RunResponse {
  verdict: string;
  stdout: string;
  stderr: string;
  compileOutput: string;
  runtimeMs: number | null;
  memoryKb: number | null;
  truncatedOutput?: boolean;
}

export interface SubmitResponse {
  algorithmId: string;
  language: PlaygroundLang;
  overallVerdict: string;
  passedCount: number;
  totalCount: number;
  persistenceNote: string;
  results: Array<
    RunResponse & {
      testCaseId: string;
      label: string;
      expectedOutput: string;
      actualOutput: string;
    }
  >;
}

export interface CustomTraceFrame {
  stepIndex: number;
  lineNumber: number;
  event: 'call' | 'line' | 'return' | 'exception';
  functionName: string;
  variables: Record<string, string>;
  callStack: string[];
}

export interface TraceResponse {
  execution: RunResponse;
  trace: {
    supported: boolean;
    language: PlaygroundLang;
    frames: CustomTraceFrame[];
    truncated: boolean;
    limitations: string[];
  };
}

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly setupInstructions?: string[]
  ) {
    super(message);
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const token = useAppStore.getState().accessToken;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiRequestError(
      `Cannot reach execution backend at ${API_BASE}. Start apps/api (npm --workspace=apps/api run dev) to execute code.`,
      0,
      'API_UNREACHABLE'
    );
  }

  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    code?: string;
    setupInstructions?: string[];
  };

  if (!res.ok) {
    throw new ApiRequestError(
      data.message ?? `Request failed (${res.status})`,
      res.status,
      data.code,
      data.setupInstructions
    );
  }
  return data as T;
}

export function runCodeApi(payload: {
  algorithmId?: string;
  language: PlaygroundLang;
  sourceCode: string;
  stdin: string;
  expectedOutput?: string;
}) {
  return postJson<RunResponse>('/execute/run', payload);
}

export function submitSolutionApi(payload: {
  algorithmId: string;
  language: PlaygroundLang;
  sourceCode: string;
}) {
  return postJson<SubmitResponse>('/execute/submit', payload);
}

export function traceCustomCodeApi(payload: {
  language: PlaygroundLang;
  sourceCode: string;
  stdin: string;
}) {
  return postJson<TraceResponse>('/execute/trace', payload);
}
