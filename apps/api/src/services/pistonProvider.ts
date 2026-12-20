import {
  DEFAULT_EXECUTION_LIMITS,
  type ExecuteRequest,
  type ExecuteResult,
  type ExecutionLimits,
  type ExecutionProvider,
  type ExecutionVerdict,
  type SupportedLanguage,
} from './executionProvider';

const PISTON_LANGUAGES: Record<SupportedLanguage, { language: string; version: string; filename: string }> = {
  c: { language: 'c', version: '10.2.0', filename: 'main.c' },
  cpp: { language: 'c++', version: '10.2.0', filename: 'main.cpp' },
  python: { language: 'python', version: '3.10.0', filename: 'main.py' },
  java: { language: 'java', version: '15.0.2', filename: 'Main.java' },
  javascript: { language: 'javascript', version: '18.15.0', filename: 'main.js' },
  typescript: { language: 'typescript', version: '5.0.3', filename: 'main.ts' },
  go: { language: 'go', version: '1.16.2', filename: 'main.go' },
  rust: { language: 'rust', version: '1.68.2', filename: 'main.rs' },
  csharp: { language: 'csharp', version: '6.12.0', filename: 'Main.cs' },
};

interface PistonExecuteResponse {
  compile?: {
    stdout?: string;
    stderr?: string;
    code?: number;
    signal?: string | null;
  };
  run?: {
    stdout?: string;
    stderr?: string;
    code?: number;
    signal?: string | null;
  };
}

function truncateText(text: string, maxChars: number): { value: string; truncated: boolean } {
  if (text.length <= maxChars) return { value: text, truncated: false };
  return {
    value: `${text.slice(0, maxChars)}\n... [output truncated at ${maxChars} characters]`,
    truncated: true,
  };
}

export class PistonProvider implements ExecutionProvider {
  public readonly name = 'piston';
  private readonly apiUrl: string;

  constructor(apiUrl = 'https://emkc.org/api/v2/piston/execute') {
    this.apiUrl = apiUrl.replace(/\/+$/, '');
  }

  public isConfigured(): boolean {
    return this.apiUrl.length > 0;
  }

  public async execute(
    req: ExecuteRequest,
    limits: ExecutionLimits = DEFAULT_EXECUTION_LIMITS
  ): Promise<ExecuteResult> {
    const langSpec = PISTON_LANGUAGES[req.language];
    const startMs = Date.now();

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: langSpec.language,
        version: langSpec.version,
        files: [{ name: langSpec.filename, content: req.sourceCode }],
        stdin: req.stdin ?? '',
        compile_timeout: 5000,
        run_timeout: limits.cpuTimeLimitSec * 1000,
        run_memory_limit: limits.memoryLimitKb * 1024,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      throw new Error(`Piston API error (${response.status}): ${errBody.slice(0, 300)}`);
    }

    const data = (await response.json()) as PistonExecuteResponse;
    const elapsedMs = Date.now() - startMs;

    const compileErr = truncateText(data.compile?.stderr ?? '', limits.maxOutputChars);
    if (data.compile && data.compile.code !== 0) {
      return {
        verdict: 'Compilation Error',
        stdout: '',
        stderr: '',
        compileOutput: compileErr.value,
        runtimeMs: null,
        memoryKb: null,
        truncatedOutput: compileErr.truncated,
      };
    }

    const rawStdout = data.run?.stdout ?? '';
    const rawStderr = data.run?.stderr ?? '';
    const out = truncateText(rawStdout, limits.maxOutputChars);
    const err = truncateText(rawStderr, limits.maxOutputChars);

    let verdict: ExecutionVerdict = 'Accepted';
    if (data.run?.signal === 'SIGKILL' || data.run?.signal === 'SIGTERM') {
      verdict = 'Time Limit Exceeded';
    } else if (data.run && data.run.code !== 0) {
      verdict = rawStderr.toLowerCase().includes('memory') ? 'Memory Limit Exceeded' : 'Runtime Error';
    } else if (
      req.expectedOutput !== undefined &&
      rawStdout.trim() !== req.expectedOutput.trim()
    ) {
      verdict = 'Wrong Answer';
    }

    return {
      verdict,
      stdout: out.value,
      stderr: err.value,
      compileOutput: compileErr.value,
      runtimeMs: elapsedMs,
      memoryKb: null,
      truncatedOutput: out.truncated || err.truncated || compileErr.truncated,
    };
  }
}
