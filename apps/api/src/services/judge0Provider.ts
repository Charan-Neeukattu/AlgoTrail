import { LANGUAGE_REGISTRY } from '@algovision/engine';
import type { AppEnv } from '../config/env';
import {
  DEFAULT_EXECUTION_LIMITS,
  ProviderNotConfiguredError,
  type ExecuteRequest,
  type ExecuteResult,
  type ExecutionLimits,
  type ExecutionProvider,
  type ExecutionVerdict,
  type SupportedLanguage,
} from './executionProvider';

// Language IDs are resolved from the centralized @algovision/engine LANGUAGE_REGISTRY

interface Judge0SubmissionResponse {
  stdout: string | null;
  stderr: string | null;
  compile_output: string | null;
  time: string | null;
  memory: number | null;
  status?: {
    id: number;
    description: string;
  };
}

function b64Encode(value: string): string {
  return Buffer.from(value, 'utf-8').toString('base64');
}

function b64Decode(value: string | null | undefined): string {
  if (!value) return '';
  return Buffer.from(value, 'base64').toString('utf-8');
}

function truncateText(text: string, maxChars: number): { value: string; truncated: boolean } {
  if (text.length <= maxChars) return { value: text, truncated: false };
  return {
    value: `${text.slice(0, maxChars)}\n... [output truncated at ${maxChars} characters]`,
    truncated: true,
  };
}

function mapJudge0Status(
  statusId: number | undefined,
  hasExpected: boolean,
  memoryKb: number | null,
  memoryLimitKb: number,
  stderr: string
): ExecutionVerdict {
  if (memoryKb !== null && memoryKb > memoryLimitKb) {
    return 'Memory Limit Exceeded';
  }
  if (/MemoryError|OutOfMemoryError|std::bad_alloc/i.test(stderr)) {
    return 'Memory Limit Exceeded';
  }
  switch (statusId) {
    case 3:
      return 'Accepted';
    case 4:
      return hasExpected ? 'Wrong Answer' : 'Accepted';
    case 5:
      return 'Time Limit Exceeded';
    case 6:
      return 'Compilation Error';
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return 'Runtime Error';
    case 13:
    case 14:
      return 'Internal Error';
    default:
      return 'Runtime Error';
  }
}

export class Judge0Provider implements ExecutionProvider {
  public readonly name = 'judge0';
  private readonly apiUrl: string;
  private readonly apiKey?: string;
  private readonly apiHost: string;

  constructor(env: Pick<AppEnv, 'JUDGE0_API_URL' | 'JUDGE0_API_KEY' | 'JUDGE0_API_HOST'>) {
    this.apiUrl = env.JUDGE0_API_URL.replace(/\/+$/, '');
    this.apiKey = env.JUDGE0_API_KEY;
    this.apiHost = env.JUDGE0_API_HOST;
  }

  public isConfigured(): boolean {
    if (!this.apiUrl.includes('rapidapi.com')) {
      return this.apiUrl.length > 0;
    }
    if (!this.apiKey) return false;
    const trimmed = this.apiKey.trim();
    return trimmed.length > 0 && trimmed !== 'your-judge0-api-key';
  }

  public async execute(
    req: ExecuteRequest,
    limits: ExecutionLimits = DEFAULT_EXECUTION_LIMITS
  ): Promise<ExecuteResult> {
    if (!this.isConfigured()) {
      throw new ProviderNotConfiguredError(
        'Judge0 execution provider is not configured. Set JUDGE0_API_KEY and JUDGE0_API_URL in your server .env file.'
      );
    }

    const langSpec = LANGUAGE_REGISTRY[req.language];
    if (!langSpec || !langSpec.executionAvailable) {
      throw new Error(`Language "${req.language}" is not enabled for execution.`);
    }

    const payload = {
      language_id: langSpec.providerLanguageId,
      source_code: b64Encode(req.sourceCode),
      stdin: b64Encode(req.stdin ?? ''),
      ...(req.expectedOutput !== undefined ? { expected_output: b64Encode(req.expectedOutput) } : {}),
      cpu_time_limit: limits.cpuTimeLimitSec,
      memory_limit: limits.memoryLimitKb,
      enable_network: false,
    };

    const url = `${this.apiUrl}/submissions?base64_encoded=true&wait=true`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiUrl.includes('rapidapi.com') && this.apiKey) {
      headers['X-RapidAPI-Key'] = this.apiKey;
      headers['X-RapidAPI-Host'] = this.apiHost;
    }

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`Judge0 API error (${response.status}): ${errBody.slice(0, 300)}`);
    }

    const data = (await response.json()) as Judge0SubmissionResponse;
    const rawStdout = b64Decode(data.stdout);
    const rawStderr = b64Decode(data.stderr);
    const rawCompile = b64Decode(data.compile_output);

    const out = truncateText(rawStdout, limits.maxOutputChars);
    const err = truncateText(rawStderr, limits.maxOutputChars);
    const comp = truncateText(rawCompile, limits.maxOutputChars);

    let verdict = mapJudge0Status(
      data.status?.id,
      req.expectedOutput !== undefined,
      data.memory,
      limits.memoryLimitKb,
      rawStderr
    );
    if (
      verdict === 'Runtime Error' &&
      rawStderr.toLowerCase().includes('memory')
    ) {
      verdict = 'Memory Limit Exceeded';
    }

    if (
      verdict === 'Accepted' &&
      req.expectedOutput !== undefined &&
      rawStdout.trim() !== req.expectedOutput.trim()
    ) {
      verdict = 'Wrong Answer';
    }

    return {
      verdict,
      stdout: out.value,
      stderr: err.value,
      compileOutput: comp.value,
      runtimeMs: data.time ? Math.round(Number(data.time) * 1000) : null,
      memoryKb: data.memory ?? null,
      truncatedOutput: out.truncated || err.truncated || comp.truncated,
    };
  }
}
