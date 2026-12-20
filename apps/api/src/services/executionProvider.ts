import type { SupportedLanguageId } from '@algovision/engine';

export type SupportedLanguage = SupportedLanguageId;

export type ExecutionVerdict =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Compilation Error'
  | 'Runtime Error'
  | 'Time Limit Exceeded'
  | 'Memory Limit Exceeded'
  | 'Internal Error';

export interface ExecutionLimits {
  cpuTimeLimitSec: number;
  memoryLimitKb: number;
  maxOutputChars: number;
}

export const DEFAULT_EXECUTION_LIMITS: ExecutionLimits = {
  cpuTimeLimitSec: 2,
  memoryLimitKb: 128_000,
  maxOutputChars: 16_384,
};

export const MAX_SOURCE_CHARS = 32_768;
export const MAX_STDIN_CHARS = 8_192;

export interface ExecuteRequest {
  language: SupportedLanguage;
  sourceCode: string;
  stdin?: string;
  expectedOutput?: string;
}

export interface ExecuteResult {
  verdict: ExecutionVerdict;
  stdout: string;
  stderr: string;
  compileOutput: string;
  runtimeMs: number | null;
  memoryKb: number | null;
  truncatedOutput?: boolean;
}

export class ProviderNotConfiguredError extends Error {
  public readonly code = 'EXECUTION_PROVIDER_NOT_CONFIGURED';
  constructor(message: string) {
    super(message);
    this.name = 'ProviderNotConfiguredError';
  }
}

export class ExecutionQuotaExceededError extends Error {
  public readonly code = 'EXECUTION_QUOTA_EXCEEDED';
  constructor(message: string) {
    super(message);
    this.name = 'ExecutionQuotaExceededError';
  }
}

export interface ExecutionProvider {
  readonly name: string;
  isConfigured(): boolean;
  execute(req: ExecuteRequest, limits?: ExecutionLimits): Promise<ExecuteResult>;
  getQuotaStatus?(): Promise<{
    monthUtc: string;
    used: number;
    quota: number;
    activeConcurrent: number;
    maxConcurrent: number;
  }>;
}
