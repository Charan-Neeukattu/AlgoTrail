import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { Judge0Provider } from '../src/services/judge0Provider';
import { OnlineCompilerProvider } from '../src/services/onlineCompilerProvider';
import {
  MAX_SOURCE_CHARS,
  type ExecuteRequest,
  type ExecuteResult,
  type ExecutionProvider,
} from '../src/services/executionProvider';
import { PythonTracerAdapter } from '../src/services/tracing/pythonTracer';

class MockExecutionProvider implements ExecutionProvider {
  public readonly name = 'mock-judge0';
  constructor(private readonly handler: (req: ExecuteRequest) => ExecuteResult) {}
  isConfigured() {
    return true;
  }
  async execute(req: ExecuteRequest): Promise<ExecuteResult> {
    return this.handler(req);
  }
}

describe('POST /api/execute/*', () => {
  it('returns 503 with setup instructions when Judge0 credentials are missing (never fakes results)', async () => {
    const unconfigured = new Judge0Provider({
      JUDGE0_API_URL: 'https://judge0-ce.p.rapidapi.com',
      JUDGE0_API_KEY: 'your-judge0-api-key',
      JUDGE0_API_HOST: 'judge0-ce.p.rapidapi.com',
    });
    const app = createApp({ corsOrigin: '*', executionProvider: unconfigured });

    const res = await request(app).post('/api/execute/run').send({
      language: 'cpp',
      sourceCode: 'int main() { return 0; }',
      stdin: '',
    });

    expect(res.status).toBe(503);
    expect(res.body.code).toBe('EXECUTION_PROVIDER_NOT_CONFIGURED');
    expect(Array.isArray(res.body.setupInstructions)).toBe(true);
  });

  it('rejects empty source code and oversized payloads with 400', async () => {
    const provider = new MockExecutionProvider(() => ({
      verdict: 'Accepted',
      stdout: '',
      stderr: '',
      compileOutput: '',
      runtimeMs: 10,
      memoryKb: 1024,
    }));
    const app = createApp({ corsOrigin: '*', executionProvider: provider });

    const emptyRes = await request(app).post('/api/execute/run').send({
      language: 'python',
      sourceCode: '   ',
    });
    expect(emptyRes.status).toBe(400);

    const hugeRes = await request(app).post('/api/execute/run').send({
      language: 'python',
      sourceCode: 'x'.repeat(MAX_SOURCE_CHARS + 10),
    });
    expect(hugeRes.status).toBe(400);
  });

  it('handles Accepted, Wrong Answer, Compilation Error, Runtime Error, and TLE verdicts', async () => {
    const provider = new MockExecutionProvider((req) => {
      if (req.sourceCode.includes('SYNTAX_ERROR')) {
        return {
          verdict: 'Compilation Error',
          stdout: '',
          stderr: '',
          compileOutput: "error: expected ';'",
          runtimeMs: null,
          memoryKb: null,
        };
      }
      if (req.sourceCode.includes('ZERO_DIV')) {
        return {
          verdict: 'Runtime Error',
          stdout: '',
          stderr: 'ZeroDivisionError: division by zero',
          compileOutput: '',
          runtimeMs: 12,
          memoryKb: 3200,
        };
      }
      if (req.sourceCode.includes('while True')) {
        return {
          verdict: 'Time Limit Exceeded',
          stdout: '',
          stderr: '',
          compileOutput: '',
          runtimeMs: 2001,
          memoryKb: 4100,
        };
      }
      if (req.sourceCode.includes('WRONG')) {
        return {
          verdict: 'Wrong Answer',
          stdout: '999',
          stderr: '',
          compileOutput: '',
          runtimeMs: 8,
          memoryKb: 2048,
        };
      }
      return {
        verdict: 'Accepted',
        stdout: req.expectedOutput ?? '13',
        stderr: '',
        compileOutput: '',
        runtimeMs: 5,
        memoryKb: 2048,
      };
    });

    const app = createApp({ corsOrigin: '*', executionProvider: provider });

    const ok = await request(app).post('/api/execute/run').send({
      language: 'cpp',
      sourceCode: 'int main() { cout << 13; }',
      expectedOutput: '13',
    });
    expect(ok.status).toBe(200);
    expect(ok.body.verdict).toBe('Accepted');

    const wa = await request(app).post('/api/execute/submit').send({
      algorithmId: 'fibonacci',
      language: 'python',
      sourceCode: 'print("WRONG")',
    });
    expect(wa.status).toBe(200);
    expect(wa.body.overallVerdict).toBe('Wrong Answer');

    const ce = await request(app).post('/api/execute/run').send({
      language: 'java',
      sourceCode: 'SYNTAX_ERROR',
    });
    expect(ce.status).toBe(200);
    expect(ce.body.verdict).toBe('Compilation Error');
    expect(ce.body.compileOutput).toContain('expected');

    const re = await request(app).post('/api/execute/run').send({
      language: 'python',
      sourceCode: 'ZERO_DIV',
    });
    expect(re.status).toBe(200);
    expect(re.body.verdict).toBe('Runtime Error');
    expect(re.body.stderr).toContain('ZeroDivisionError');

    const tle = await request(app).post('/api/execute/run').send({
      language: 'python',
      sourceCode: 'while True: pass',
    });
    expect(tle.status).toBe(200);
    expect(tle.body.verdict).toBe('Time Limit Exceeded');
  });

  it('supports Python custom-code trace parsing and rejects C++/Java tracing honestly with 422', async () => {
    const adapter = new PythonTracerAdapter();
    const instrumented = adapter.instrumentSource('x = 5\nprint(x * 2)');
    expect(instrumented).toContain('sys.settrace');

    const fakeStdout = `10\n___ALGOVISION_TRACE_START___\n{"frames":[{"stepIndex":0,"lineNumber":1,"event":"line","functionName":"<module>","variables":{"x":"5"},"callStack":["<module>"]}],"truncated":false}\n___ALGOVISION_TRACE_END___\n`;
    const parsed = adapter.parseTraceOutput(fakeStdout);
    expect(parsed.userStdout).toBe('10');
    expect(parsed.frames.length).toBe(1);
    expect(parsed.frames[0]?.variables.x).toBe('5');

    const provider = new MockExecutionProvider(() => ({
      verdict: 'Accepted',
      stdout: fakeStdout,
      stderr: '',
      compileOutput: '',
      runtimeMs: 15,
      memoryKb: 4096,
    }));
    const app = createApp({ corsOrigin: '*', executionProvider: provider });

    const pyTrace = await request(app).post('/api/execute/trace').send({
      language: 'python',
      sourceCode: 'x = 5\nprint(x * 2)',
    });
    expect(pyTrace.status).toBe(200);
    expect(pyTrace.body.trace.supported).toBe(true);
    expect(pyTrace.body.trace.frames.length).toBe(1);
    expect(pyTrace.body.execution.stdout).toBe('10');

    const cppTrace = await request(app).post('/api/execute/trace').send({
      language: 'cpp',
      sourceCode: 'int main() {}',
    });
    expect(cppTrace.status).toBe(422);
    expect(cppTrace.body.supported).toBe(false);
  });

  it('returns 503 for unconfigured OnlineCompilerProvider and enforces monthly quota hard-stop with 429', async () => {
    const unconfigured = new OnlineCompilerProvider({
      ONLINECOMPILER_API_URL: 'https://api.onlinecompiler.io',
      ONLINECOMPILER_API_KEY: '',
      ONLINECOMPILER_MONTHLY_QUOTA: 100000,
      ONLINECOMPILER_MAX_CONCURRENT: 4,
    });
    const appUnconf = createApp({ corsOrigin: '*', executionProvider: unconfigured });
    const res503 = await request(appUnconf).post('/api/execute/run').send({
      language: 'python',
      sourceCode: 'print(1)',
    });
    expect(res503.status).toBe(503);
    expect(res503.body.code).toBe('EXECUTION_PROVIDER_NOT_CONFIGURED');

    const capped = new OnlineCompilerProvider({
      ONLINECOMPILER_API_URL: 'https://api.onlinecompiler.io',
      ONLINECOMPILER_API_KEY: 'test-key-not-real',
      ONLINECOMPILER_MONTHLY_QUOTA: 0,
      ONLINECOMPILER_MAX_CONCURRENT: 4,
    });
    const appCapped = createApp({ corsOrigin: '*', executionProvider: capped });
    const res429 = await request(appCapped).post('/api/execute/run').send({
      language: 'python',
      sourceCode: 'print(1)',
    });
    expect(res429.status).toBe(429);
    expect(res429.body.code).toBe('EXECUTION_QUOTA_EXCEEDED');
  });
});
