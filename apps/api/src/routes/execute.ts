import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import {
  LANGUAGE_LIST,
  SUPPORTED_LANGUAGE_IDS,
  buildHarnessedExecution,
  compareHarnessOutputs,
  getAlgorithmById,
  getProblemSignature,
} from '@algovision/engine';
import {
  ExecutionQuotaExceededError,
  MAX_SOURCE_CHARS,
  MAX_STDIN_CHARS,
  ProviderNotConfiguredError,
  type ExecutionProvider,
} from '../services/executionProvider';
import type { OnlineCompilerProvider } from '../services/onlineCompilerProvider';
import { getTracerAdapter } from '../services/tracing/pythonTracer';
import { isDatabaseConnected } from '../config/db';
import {
  ActivityEventModel,
  LearningSessionModel,
  SubmissionModel,
  UserPreferenceModel,
  UserProgressModel,
} from '../models';
import { formatDateInTimeZone, resolveTimeZone } from '../utils/activityUtils';
import {
  createAuthMiddleware,
  type AuthenticatedRequest,
  type JwtSecrets,
} from '../middleware/auth';
import { recordServiceError } from '../utils/serviceTelemetry';

const languageSchema = z.enum(
  SUPPORTED_LANGUAGE_IDS as [
    'cpp',
    'python',
    'java',
    'c',
    'javascript',
    'typescript',
    'go',
    'rust',
    'csharp',
  ]
);

const runSchema = z.object({
  algorithmId: z.string().trim().min(1).optional(),
  language: languageSchema,
  sourceCode: z.string().trim().min(1, 'Source code cannot be empty').max(MAX_SOURCE_CHARS, 'Source code exceeds 32KB limit'),
  stdin: z.string().max(MAX_STDIN_CHARS, 'Standard input exceeds 8KB limit').optional().default(''),
  expectedOutput: z.string().max(MAX_STDIN_CHARS).optional(),
});

const submitSchema = z.object({
  algorithmId: z.string().trim().min(1),
  language: languageSchema,
  sourceCode: z.string().trim().min(1, 'Source code cannot be empty').max(MAX_SOURCE_CHARS, 'Source code exceeds 32KB limit'),
  testCases: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        stdin: z.string().max(MAX_STDIN_CHARS).default(''),
        expectedOutput: z.string().max(MAX_STDIN_CHARS),
      })
    )
    .min(1)
    .max(10)
    .optional(),
});

const traceSchema = z.object({
  language: languageSchema,
  sourceCode: z.string().trim().min(1, 'Source code cannot be empty').max(MAX_SOURCE_CHARS),
  stdin: z.string().max(MAX_STDIN_CHARS).optional().default(''),
});

export function createExecuteRouter(provider: ExecutionProvider, jwtSecrets?: JwtSecrets) {
  const router = Router();
  const optionalAuth = jwtSecrets ? createAuthMiddleware(jwtSecrets).optionalAuth : undefined;

  const execLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 25,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many code execution requests. Please wait a minute before trying again.',
    },
  });

  router.use(execLimiter);

  router.get('/status', async (_req, res) => {
    const quota =
      typeof (provider as Partial<OnlineCompilerProvider>).getQuotaStatus === 'function'
        ? await (provider as OnlineCompilerProvider).getQuotaStatus().catch(() => null)
        : null;
    res.json({
      provider: provider.name,
      configured: provider.isConfigured(),
      quota,
      supportedLanguages: SUPPORTED_LANGUAGE_IDS,
      tracingSupportedLanguages: ['python'],
      languages: LANGUAGE_LIST.map((l) => ({
        id: l.id,
        name: l.name,
        providerLanguageId: l.providerLanguageId,
        runtimeVersion: l.runtimeVersion,
        executionAvailable: l.executionAvailable,
        referenceSolutionAvailable: l.referenceSolutionAvailable,
        customTracingAvailable: l.customTracingAvailable,
      })),
    });
  });

  router.post(
    '/run',
    ...(optionalAuth ? [optionalAuth] : []),
    async (req: AuthenticatedRequest, res) => {
    const parsed = runSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid execution request.',
      });
      return;
    }

    try {
      const algo = parsed.data.algorithmId ? getAlgorithmById(parsed.data.algorithmId) : undefined;
      const sig = algo ? getProblemSignature(algo) : undefined;
      const harnessed = sig
        ? buildHarnessedExecution(sig, parsed.data.language, parsed.data.sourceCode, parsed.data.stdin)
        : { sourceCode: parsed.data.sourceCode, stdin: parsed.data.stdin, harnessed: false };

      const result = await provider.execute({
        language: parsed.data.language,
        sourceCode: harnessed.sourceCode,
        stdin: harnessed.stdin,
        expectedOutput: parsed.data.expectedOutput,
      });
      if (
        sig &&
        parsed.data.expectedOutput !== undefined &&
        result.verdict === 'Wrong Answer' &&
        compareHarnessOutputs(result.stdout, parsed.data.expectedOutput, sig.outputComparator)
      ) {
        result.verdict = 'Accepted';
      }
      if (req.userId && isDatabaseConnected()) {
        const now = new Date();
        const key = `run:${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
        await ActivityEventModel.create({
          userId: req.userId,
          algorithmId: 'playground',
          eventType: 'code_executed',
          metadata: { language: parsed.data.language, verdict: result.verdict },
          dedupeKey: key,
          occurredAt: now,
        }).catch(() => {});
      }
      res.json(result);
    } catch (err) {
      recordServiceError(
        'execution',
        err instanceof Error ? err.message : 'Execution error',
        err instanceof ProviderNotConfiguredError ? err.code : 'EXECUTION_PROVIDER_ERROR'
      );
      if (err instanceof ExecutionQuotaExceededError) {
        res.status(429).json({
          code: err.code,
          message: err.message,
        });
        return;
      }
      if (err instanceof ProviderNotConfiguredError) {
        res.status(503).json({
          code: err.code,
          message: err.message,
          setupInstructions: [
            'Sign up for a free account at https://onlinecompiler.io/ (no credit card required)',
            'Copy your API key and set ONLINECOMPILER_API_KEY in your root .env file',
            'Ensure EXECUTION_PROVIDER=onlinecompiler in .env and restart the backend',
          ],
        });
        return;
      }
      res.status(502).json({
        code: 'EXECUTION_PROVIDER_ERROR',
        message: err instanceof Error ? err.message : 'Execution service error.',
      });
    }
  });

  router.post(
    '/submit',
    ...(optionalAuth ? [optionalAuth] : []),
    async (req: AuthenticatedRequest, res) => {
    const parsed = submitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid submission request.',
      });
      return;
    }

    const algo = getAlgorithmById(parsed.data.algorithmId);
    if (!algo) {
      res.status(404).json({ code: 'ALGORITHM_NOT_FOUND', message: 'Unknown algorithm ID.' });
      return;
    }

    const cases =
      parsed.data.testCases ??
      algo.sampleTestCases.map((tc) => ({
        id: tc.id,
        label: tc.label,
        stdin: tc.inputSummary,
        expectedOutput: tc.expectedOutput,
      }));

    const sig = getProblemSignature(algo);

    try {
      const results = [];
      let overallVerdict: string = 'Accepted';

      for (const tc of cases) {
        const harnessed = buildHarnessedExecution(
          sig,
          parsed.data.language,
          parsed.data.sourceCode,
          tc.stdin
        );
        const execRes = await provider.execute({
          language: parsed.data.language,
          sourceCode: harnessed.sourceCode,
          stdin: harnessed.stdin,
          expectedOutput: tc.expectedOutput,
        });

        if (
          execRes.verdict === 'Wrong Answer' &&
          compareHarnessOutputs(execRes.stdout, tc.expectedOutput, sig.outputComparator)
        ) {
          execRes.verdict = 'Accepted';
        }

        results.push({
          testCaseId: tc.id,
          label: tc.label,
          expectedOutput: tc.expectedOutput,
          actualOutput: execRes.stdout,
          ...execRes,
        });

        if (execRes.verdict !== 'Accepted' && overallVerdict === 'Accepted') {
          overallVerdict = execRes.verdict;
        }
        if (execRes.verdict === 'Compilation Error') {
          break;
        }
      }

      const passedCount = results.filter((r) => r.verdict === 'Accepted').length;
      let persisted = false;
      if (req.userId && isDatabaseConnected()) {
        const now = new Date();
        const submission = await SubmissionModel.create({
          userId: req.userId,
          algorithmId: algo.id,
          language: parsed.data.language,
          code: parsed.data.sourceCode,
          verdict: overallVerdict,
          runtimeMs: results[0]?.runtimeMs ?? null,
          memoryKb: results[0]?.memoryKb ?? null,
          passedCount,
          totalCount: cases.length,
        });

        const prefs = await UserPreferenceModel.findOne({ userId: req.userId }).lean();
        const tz = resolveTimeZone(prefs?.timezone ?? 'UTC');
        const dateStr = formatDateInTimeZone(now, tz);

        await ActivityEventModel.findOneAndUpdate(
          { userId: req.userId, dedupeKey: `submit:${submission._id}` },
          {
            $setOnInsert: {
              userId: req.userId,
              algorithmId: algo.id,
              eventType: 'solution_submitted',
              metadata: { language: parsed.data.language, verdict: overallVerdict },
              dedupeKey: `submit:${submission._id}`,
              occurredAt: now,
            },
          },
          { upsert: true }
        );
        await ActivityEventModel.findOneAndUpdate(
          { userId: req.userId, dedupeKey: `verdict:${submission._id}` },
          {
            $setOnInsert: {
              userId: req.userId,
              algorithmId: algo.id,
              eventType: 'verdict_received',
              metadata: { verdict: overallVerdict, passedCount, totalCount: cases.length },
              dedupeKey: `verdict:${submission._id}`,
              occurredAt: now,
            },
          },
          { upsert: true }
        );

        if (overallVerdict === 'Accepted') {
          await UserProgressModel.findOneAndUpdate(
            { userId: req.userId, algorithmId: algo.id },
            {
              $set: {
                status: 'accepted',
                acceptedAt: now,
                attemptedAt: now,
                lastStudiedAt: now,
              },
              $inc: { attemptsCount: 1 },
            },
            { upsert: true }
          );
          await ActivityEventModel.findOneAndUpdate(
            { userId: req.userId, dedupeKey: `complete:${algo.id}:${dateStr}` },
            {
              $setOnInsert: {
                userId: req.userId,
                algorithmId: algo.id,
                eventType: 'problem_completed',
                dedupeKey: `complete:${algo.id}:${dateStr}`,
                occurredAt: now,
              },
            },
            { upsert: true }
          );
          await LearningSessionModel.create({
            userId: req.userId,
            algorithmId: algo.id,
            activityDate: dateStr,
            durationSec: 0,
          });
        } else {
          const existing = await UserProgressModel.findOne({
            userId: req.userId,
            algorithmId: algo.id,
          }).lean();
          const keepSolved =
            existing &&
            ['accepted', 'manually_completed', 'solved'].includes(existing.status);
          await UserProgressModel.findOneAndUpdate(
            { userId: req.userId, algorithmId: algo.id },
            {
              $set: {
                ...(keepSolved ? {} : { status: 'attempted' }),
                attemptedAt: now,
                lastStudiedAt: now,
              },
              $inc: { attemptsCount: 1 },
            },
            { upsert: true }
          );
        }
        persisted = true;
      }

      res.json({
        algorithmId: algo.id,
        language: parsed.data.language,
        overallVerdict,
        passedCount,
        totalCount: cases.length,
        results,
        persisted,
        persistenceNote: persisted
          ? 'Submission saved to your account.'
          : 'Guest submission evaluated (sign in to save submissions).',
      });
    } catch (err) {
      if (err instanceof ExecutionQuotaExceededError) {
        res.status(429).json({
          code: err.code,
          message: err.message,
        });
        return;
      }
      if (err instanceof ProviderNotConfiguredError) {
        res.status(503).json({
          code: err.code,
          message: err.message,
          setupInstructions: [
            'Sign up for a free account at https://onlinecompiler.io/ (no credit card required)',
            'Copy your API key and set ONLINECOMPILER_API_KEY in your root .env file',
            'Ensure EXECUTION_PROVIDER=onlinecompiler in .env and restart the backend',
          ],
        });
        return;
      }
      res.status(502).json({
        code: 'EXECUTION_PROVIDER_ERROR',
        message: err instanceof Error ? err.message : 'Execution service error.',
      });
    }
  });

  router.post('/trace', async (req, res) => {
    const parsed = traceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid trace request.',
      });
      return;
    }

    const adapter = getTracerAdapter(parsed.data.language);
    if (!adapter.isSupported) {
      res.status(422).json({
        code: 'TRACING_UNSUPPORTED_LANGUAGE',
        supported: false,
        language: parsed.data.language,
        limitations: adapter.limitations,
        message: `Live custom-code visual tracing is currently supported only for Python 3. ${parsed.data.language.toUpperCase()} code can be executed via Run Code / Submit.`,
      });
      return;
    }

    const instrumented = adapter.instrumentSource(parsed.data.sourceCode);
    try {
      const execRes = await provider.execute({
        language: 'python',
        sourceCode: instrumented,
        stdin: parsed.data.stdin,
      });
      const parsedTrace = adapter.parseTraceOutput(execRes.stdout);

      res.json({
        execution: {
          ...execRes,
          stdout: parsedTrace.userStdout,
        },
        trace: {
          supported: true,
          language: 'python',
          frames: parsedTrace.frames,
          truncated: parsedTrace.truncated,
          limitations: adapter.limitations,
        },
      });
    } catch (err) {
      if (err instanceof ProviderNotConfiguredError) {
        res.status(503).json({
          code: err.code,
          message: err.message,
          setupInstructions: [
            'Set JUDGE0_API_URL and JUDGE0_API_KEY in .env to run instrumented Python tracing inside the isolated Judge0 sandbox.',
          ],
        });
        return;
      }
      res.status(502).json({
        code: 'EXECUTION_PROVIDER_ERROR',
        message: err instanceof Error ? err.message : 'Execution service error.',
      });
    }
  });

  return router;
}
