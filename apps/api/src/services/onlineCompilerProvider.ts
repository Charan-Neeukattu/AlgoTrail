import { LANGUAGE_REGISTRY } from '@algovision/engine';
import { isDatabaseConnected } from '../config/db';
import type { AppEnv } from '../config/env';
import { UsageLimitModel } from '../models';
import {
  DEFAULT_EXECUTION_LIMITS,
  ExecutionQuotaExceededError,
  ProviderNotConfiguredError,
  type ExecuteRequest,
  type ExecuteResult,
  type ExecutionLimits,
  type ExecutionProvider,
  type ExecutionVerdict,
  type SupportedLanguage,
} from './executionProvider';

const COMPILER_MAP: Record<SupportedLanguage, string> = {
  cpp: 'g++-15',
  python: 'python-3.14',
  java: 'openjdk-25',
  c: 'gcc-15',
  javascript: 'nodejs-24',
  typescript: 'typescript-deno',
  go: 'go-1.26',
  rust: 'rust-1.93',
  csharp: 'dotnet-csharp-10',
};

interface OnlineCompilerSyncResponse {
  output?: string | null;
  stdout?: string | null;
  error?: string | null;
  stderr?: string | null;
  compile_output?: string | null;
  status?: string | null;
  exit_code?: number | null;
  time?: number | string | null;
  memory?: number | null;
  signal?: string | null;
}

function truncateText(text: string, maxChars: number): { value: string; truncated: boolean } {
  if (text.length <= maxChars) return { value: text, truncated: false };
  return {
    value: `${text.slice(0, maxChars)}\n... [output truncated at ${maxChars} characters]`,
    truncated: true,
  };
}

function getUtcMonthKey(): string {
  return new Date().toISOString().slice(0, 7); // YYYY-MM (UTC)
}

export class OnlineCompilerProvider implements ExecutionProvider {
  public readonly name = 'onlinecompiler';
  private readonly apiUrl: string;
  private readonly apiKey?: string;
  private readonly monthlyQuota: number;
  private readonly maxConcurrent: number;

  private activeRuns = 0;
  private readonly waitQueue: Array<() => void> = [];
  private memoryMonthKey = getUtcMonthKey();
  private memoryMonthCount = 0;

  constructor(
    env: Pick<
      AppEnv,
      | 'ONLINECOMPILER_API_URL'
      | 'ONLINECOMPILER_API_KEY'
      | 'ONLINECOMPILER_MONTHLY_QUOTA'
      | 'ONLINECOMPILER_MAX_CONCURRENT'
    >
  ) {
    this.apiUrl = env.ONLINECOMPILER_API_URL.replace(/\/+$/, '');
    this.apiKey = env.ONLINECOMPILER_API_KEY;
    this.monthlyQuota = env.ONLINECOMPILER_MONTHLY_QUOTA;
    this.maxConcurrent = env.ONLINECOMPILER_MAX_CONCURRENT;
  }

  public isConfigured(): boolean {
    if (!this.apiKey) return false;
    const trimmed = this.apiKey.trim();
    return trimmed.length > 0 && trimmed !== 'your-onlinecompiler-api-key';
  }

  public async getQuotaStatus(): Promise<{
    monthUtc: string;
    used: number;
    quota: number;
    activeConcurrent: number;
    maxConcurrent: number;
  }> {
    const monthKey = getUtcMonthKey();
    let used = this.memoryMonthKey === monthKey ? this.memoryMonthCount : 0;

    if (isDatabaseConnected()) {
      const doc = await UsageLimitModel.findOne({
        subjectKey: 'platform:onlinecompiler',
        windowDate: monthKey,
      })
        .select('execRequests')
        .lean();
      if (doc) {
        used = Math.max(used, doc.execRequests ?? 0);
      }
    }

    return {
      monthUtc: monthKey,
      used,
      quota: this.monthlyQuota,
      activeConcurrent: this.activeRuns,
      maxConcurrent: this.maxConcurrent,
    };
  }

  private async reserveMonthlyQuota(): Promise<void> {
    const monthKey = getUtcMonthKey();
    if (this.memoryMonthKey !== monthKey) {
      this.memoryMonthKey = monthKey;
      this.memoryMonthCount = 0;
    }

    if (isDatabaseConnected()) {
      const updated = await UsageLimitModel.findOneAndUpdate(
        {
          subjectKey: 'platform:onlinecompiler',
          windowDate: monthKey,
        },
        { $inc: { execRequests: 1 } },
        { upsert: true, new: true }
      ).lean();

      const count = updated?.execRequests ?? 1;
      this.memoryMonthCount = Math.max(this.memoryMonthCount, count);
      if (count > this.monthlyQuota) {
        await UsageLimitModel.updateOne(
          { subjectKey: 'platform:onlinecompiler', windowDate: monthKey },
          { $inc: { execRequests: -1 } }
        ).catch(() => {});
        throw new ExecutionQuotaExceededError(
          `Monthly free-tier execution quota (${this.monthlyQuota.toLocaleString()} runs/month) reached. Further runs are blocked to guarantee zero charges.`
        );
      }
      return;
    }

    if (this.memoryMonthCount >= this.monthlyQuota) {
      throw new ExecutionQuotaExceededError(
        `Monthly free-tier execution quota (${this.monthlyQuota.toLocaleString()} runs/month) reached.`
      );
    }
    this.memoryMonthCount += 1;
  }

  private async acquireSlot(): Promise<void> {
    if (this.activeRuns < this.maxConcurrent) {
      this.activeRuns += 1;
      return;
    }
    if (this.waitQueue.length >= 16) {
      throw new ExecutionQuotaExceededError(
        'Execution sandbox is busy (concurrency queue full). Please retry in a few seconds.'
      );
    }
    await new Promise<void>((resolve) => {
      this.waitQueue.push(resolve);
    });
    this.activeRuns += 1;
  }

  private releaseSlot(): void {
    this.activeRuns = Math.max(0, this.activeRuns - 1);
    const next = this.waitQueue.shift();
    if (next) next();
  }

  public async execute(
    req: ExecuteRequest,
    limits: ExecutionLimits = DEFAULT_EXECUTION_LIMITS
  ): Promise<ExecuteResult> {
    if (!this.isConfigured()) {
      throw new ProviderNotConfiguredError(
        'OnlineCompiler.io API key is not configured. Set ONLINECOMPILER_API_KEY in your root .env file.'
      );
    }

    const langSpec = LANGUAGE_REGISTRY[req.language];
    if (!langSpec || !langSpec.executionAvailable) {
      throw new Error(`Language "${req.language}" is not enabled for execution.`);
    }

    const compiler = COMPILER_MAP[req.language];
    await this.reserveMonthlyQuota();
    await this.acquireSlot();

    const startMs = Date.now();
    try {
      const controller = new AbortController();
      const timeoutHandle = setTimeout(() => controller.abort(), (limits.cpuTimeLimitSec + 8) * 1000);

      let response: Response;
      try {
        response = await fetch(`${this.apiUrl}/api/run-code-sync/`, {
          method: 'POST',
          headers: {
            Authorization: this.apiKey!.trim(),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            compiler,
            code: req.sourceCode,
            input: req.stdin ?? '',
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutHandle);
      }

      if (response.status === 429) {
        throw new ExecutionQuotaExceededError(
          'OnlineCompiler.io rate or concurrency limit reached (HTTP 429). Please wait a moment and try again.'
        );
      }

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        throw new Error(`OnlineCompiler.io API error (${response.status}): ${errBody.slice(0, 240)}`);
      }

      const data = (await response.json()) as OnlineCompilerSyncResponse;
      const elapsedMs =
        typeof data.time === 'number'
          ? Math.round(data.time * 1000)
          : typeof data.time === 'string' && !Number.isNaN(Number(data.time))
            ? Math.round(Number(data.time) * 1000)
            : Date.now() - startMs;

      const rawOut = String(data.output ?? data.stdout ?? '');
      const rawErr = String(data.error ?? data.stderr ?? '');
      const rawCompile = String(data.compile_output ?? '');
      const statusStr = String(data.status ?? '').toLowerCase();
      const exitCode = typeof data.exit_code === 'number' ? data.exit_code : 0;

      const out = truncateText(rawOut, limits.maxOutputChars);
      const err = truncateText(rawErr, limits.maxOutputChars);
      const comp = truncateText(rawCompile, limits.maxOutputChars);

      let verdict: ExecutionVerdict = 'Accepted';

      if (/timeout|timed?\s*out|tle/i.test(statusStr) || /timed?\s*out/i.test(rawErr)) {
        verdict = 'Time Limit Exceeded';
      } else if (/MemoryError|OutOfMemoryError|std::bad_alloc|oom|memory limit/i.test(rawErr)) {
        verdict = 'Memory Limit Exceeded';
      } else if (
        /compil/i.test(statusStr) ||
        rawCompile.trim().length > 0 ||
        (exitCode !== 0 &&
          /(?:^|\s)error:|syntaxerror:|indentationerror:|taberror:|cannot find symbol|undefined reference/i.test(
            rawErr
          ))
      ) {
        verdict = 'Compilation Error';
      } else if (statusStr === 'error' || statusStr === 'failed' || exitCode !== 0) {
        verdict = 'Runtime Error';
      } else if (
        req.expectedOutput !== undefined &&
        rawOut.trim() !== req.expectedOutput.trim()
      ) {
        verdict = 'Wrong Answer';
      }

      return {
        verdict,
        stdout: out.value,
        stderr: verdict === 'Compilation Error' ? '' : err.value,
        compileOutput:
          verdict === 'Compilation Error' ? comp.value || err.value : comp.value,
        runtimeMs: elapsedMs,
        memoryKb: typeof data.memory === 'number' ? data.memory : null,
        truncatedOutput: out.truncated || err.truncated || comp.truncated,
      };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return {
          verdict: 'Time Limit Exceeded',
          stdout: '',
          stderr: 'Execution exceeded time limit.',
          compileOutput: '',
          runtimeMs: limits.cpuTimeLimitSec * 1000,
          memoryKb: null,
        };
      }
      throw err;
    } finally {
      this.releaseSlot();
    }
  }
}
