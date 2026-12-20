import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { getAlgorithmById, SUPPORTED_LANGUAGE_IDS } from '@algovision/engine';
import {
  buildTutorSystemPrompt,
  extractAndValidateTutorActions,
  wrapUntrustedUserMessage,
} from '../services/aiContextBuilder';
import {
  AiProviderNotConfiguredError,
  type AiTutorProvider,
} from '../services/aiTutorProvider';
import { isDatabaseConnected } from '../config/db';
import { ActivityEventModel } from '../models';
import {
  createAuthMiddleware,
  type AuthenticatedRequest,
  type JwtSecrets,
} from '../middleware/auth';
import { recordServiceError } from '../utils/serviceTelemetry';

const tutorSchema = z.object({
  algorithmId: z.string().trim().min(1),
  approachId: z.string().trim().min(1),
  tutorMode: z
    .enum(['beginner', 'detailed', 'interview', 'hint-only', 'debugging', 'quiz'])
    .default('beginner'),
  language: z
    .enum(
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
    )
    .default('cpp'),
  learningStage: z
    .enum(['understand', 'intuition', 'approaches', 'dry-run', 'practice', 'revision'])
    .optional(),
  problemSceneState: z
    .object({
      sceneId: z.string().max(100).optional(),
      summary: z.string().max(400).optional(),
      state: z.record(z.string(), z.unknown()).optional(),
    })
    .optional(),
  referenceCode: z.string().max(6000).optional(),
  userCode: z.string().max(8192).optional(),
  executionResult: z
    .object({
      verdict: z.string().max(80),
      stdout: z.string().max(1000).optional(),
      stderr: z.string().max(1000).optional(),
      compileOutput: z.string().max(1000).optional(),
      runtimeMs: z.number().nullable().optional(),
      passedCount: z.number().int().min(0).optional(),
      totalCount: z.number().int().min(0).optional(),
    })
    .optional(),
  customInput: z.record(z.string(), z.unknown()).optional(),
  stepFrame: z
    .object({
      stepIndex: z.number().int().min(0),
      lineNumber: z.number().int().min(1),
      eventType: z.string().optional(),
      explanation: z.string().max(1000),
      variables: z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()])),
      callStack: z.array(z.object({ fn: z.string(), args: z.string() })).max(20).optional(),
    })
    .optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(8)
    .default([]),
  userMessage: z.string().trim().min(1, 'Question cannot be empty').max(1500, 'Question exceeds 1500 characters'),
});

export function createAiTutorRouter(aiProvider: AiTutorProvider, jwtSecrets?: JwtSecrets) {
  const router = Router();
  const optionalAuth = jwtSecrets ? createAuthMiddleware(jwtSecrets).optionalAuth : undefined;

  const tutorLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: (req) => (req.headers.authorization?.startsWith('Bearer ') ? 30 : 15),
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'AI Tutor rate limit reached. Please wait a minute before sending another question.',
    },
  });

  router.use(tutorLimiter);

  router.get('/status', (_req, res) => {
    res.json({
      provider: aiProvider.name,
      configured: aiProvider.isConfigured(),
    });
  });

  router.post(
    '/tutor',
    ...(optionalAuth ? [optionalAuth] : []),
    async (req: AuthenticatedRequest, res) => {
    const parsed = tutorSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid AI tutor request.',
      });
      return;
    }

    const algo = getAlgorithmById(parsed.data.algorithmId);
    if (!algo) {
      res.status(404).json({ code: 'ALGORITHM_NOT_FOUND', message: 'Unknown algorithm ID.' });
      return;
    }

    if (!aiProvider.isConfigured()) {
      recordServiceError('aiTutor', `AI provider (${aiProvider.name}) is not configured.`, 'AI_PROVIDER_NOT_CONFIGURED');
      res.status(503).json({
        code: 'AI_PROVIDER_NOT_CONFIGURED',
        message: `AI provider (${aiProvider.name}) is not configured. Add your API key in the server .env file.`,
        setupInstructions: [
          'Set AI_PROVIDER=gemini (or openai) in .env',
          'Set GEMINI_API_KEY=<your-key> (or OPENAI_API_KEY=<your-key>) in .env',
          'Restart apps/api (npm --workspace=apps/api run dev)',
        ],
      });
      return;
    }

    if (req.userId && isDatabaseConnected()) {
      const now = new Date();
      await ActivityEventModel.create({
        userId: req.userId,
        algorithmId: algo.id,
        eventType: 'ai_tutor_request',
        stage: parsed.data.learningStage,
        metadata: { mode: parsed.data.tutorMode, language: parsed.data.language },
        dedupeKey: `ai:${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
        occurredAt: now,
      }).catch(() => {});
    }

    const systemPrompt = buildTutorSystemPrompt({
      algorithm: algo,
      approachId: parsed.data.approachId,
      tutorMode: parsed.data.tutorMode,
      language: parsed.data.language,
      learningStage: parsed.data.learningStage,
      problemSceneState: parsed.data.problemSceneState,
      referenceCode: parsed.data.referenceCode,
      userCode: parsed.data.userCode,
      customInput: parsed.data.customInput,
      stepFrame: parsed.data.stepFrame,
      executionResult: parsed.data.executionResult,
    });

    const userMessage = wrapUntrustedUserMessage(parsed.data.userMessage);
    const controller = new AbortController();
    req.on('close', () => controller.abort());

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let fullText = '';
    let holdingActionsBlock = false;

    try {
      await aiProvider.streamResponse(
        {
          systemPrompt,
          history: parsed.data.history.slice(-6),
          userMessage,
          maxOutputTokens: 1800,
        },
        (delta) => {
          fullText += delta;
          if (!holdingActionsBlock && fullText.includes('```tutor-actions')) {
            holdingActionsBlock = true;
          }
          if (!holdingActionsBlock && !res.writableEnded) {
            res.write(`data: ${JSON.stringify({ delta })}\n\n`);
          }
        },
        controller.signal
      );

      if (!res.writableEnded) {
        const { cleanText, actions } = extractAndValidateTutorActions(fullText, algo);
        if (holdingActionsBlock) {
          res.write(`data: ${JSON.stringify({ cleanContent: cleanText })}\n\n`);
        }
        if (actions.length > 0) {
          res.write(`data: ${JSON.stringify({ actions })}\n\n`);
        }
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (err) {
      if (controller.signal.aborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      const message =
        err instanceof AiProviderNotConfiguredError
          ? err.message
          : err instanceof Error
          ? err.message
          : 'AI tutor generation failed.';
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  return router;
}
