import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import type { AppEnv } from './config/env';
import type { JwtSecrets } from './middleware/auth';
import { errorHandler } from './middleware/errorHandler';
import { createAiTutorRouter } from './routes/aiTutor';
import { createAdminRouter } from './routes/admin';
import { createAuthRouter } from './routes/auth';
import { createExecuteRouter } from './routes/execute';
import { createLearningRouter } from './routes/learning';
import type { AiTutorProvider } from './services/aiTutorProvider';
import type { EmailSender } from './services/emailService';
import type { ExecutionProvider } from './services/executionProvider';
import { isDatabaseConnected } from './config/db';

export function createApp(options: {
  corsOrigin: string;
  executionProvider: ExecutionProvider;
  aiTutorProvider?: AiTutorProvider;
  emailSender?: EmailSender;
  env?: AppEnv;
  jwtSecrets?: JwtSecrets;
}) {
  const app = express();
  app.set('trust proxy', 1);

  const configuredOrigins = options.corsOrigin
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const allowedOrigins = new Set<string>(configuredOrigins);
  for (const origin of configuredOrigins) {
    if (origin.includes('://localhost')) {
      allowedOrigins.add(origin.replace('://localhost', '://127.0.0.1'));
    }
  }

  app.use(helmet());
  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        if (!requestOrigin || allowedOrigins.has(requestOrigin)) {
          callback(null, true);
          return;
        }
        callback(new Error(`CORS origin not allowed: ${requestOrigin}`));
      },
      credentials: true,
    })
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'algovision-api',
      services: {
        database: { connected: isDatabaseConnected() },
        execution: {
          provider: options.executionProvider.name,
          configured: options.executionProvider.isConfigured(),
        },
        aiTutor: {
          provider: options.aiTutorProvider?.name ?? 'none',
          configured: options.aiTutorProvider?.isConfigured() ?? false,
        },
      },
    });
  });

  app.use('/api/execute', createExecuteRouter(options.executionProvider, options.jwtSecrets));
  if (options.aiTutorProvider) {
    app.use('/api/ai', createAiTutorRouter(options.aiTutorProvider, options.jwtSecrets));
  }
  if (options.env && options.jwtSecrets) {
    app.use('/api/auth', createAuthRouter(options.env, options.jwtSecrets, options.emailSender));
    app.use('/api/learning', createLearningRouter(options.jwtSecrets));
    app.use(
      '/api/admin',
      createAdminRouter({
        secrets: options.jwtSecrets,
        env: options.env,
        executionProvider: options.executionProvider,
        aiTutorProvider: options.aiTutorProvider,
      })
    );
  }

  app.use((_req, res) => {
    res.status(404).json({ code: 'NOT_FOUND', message: 'Route not found.' });
  });

  app.use(errorHandler);

  return app;
}
