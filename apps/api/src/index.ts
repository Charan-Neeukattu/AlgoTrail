import dns from 'node:dns';
import { connectDatabase } from './config/db';

dns.setDefaultResultOrder('ipv4first');
import { loadEnv } from './config/env';
import { Judge0Provider } from './services/judge0Provider';
import { OnlineCompilerProvider } from './services/onlineCompilerProvider';
import { PistonProvider } from './services/pistonProvider';
import { GeminiOpenAiTutorProvider } from './services/aiTutorProvider';
import { createApp } from './app';

async function bootstrap() {
  const env = loadEnv();
  if (env.NODE_ENV === 'production') {
    const missing: string[] = [];
    if (!env.MONGODB_URI?.trim()) missing.push('MONGODB_URI');
    if (env.JWT_ACCESS_SECRET.startsWith('dev-')) missing.push('JWT_ACCESS_SECRET');
    if (env.JWT_REFRESH_SECRET.startsWith('dev-')) missing.push('JWT_REFRESH_SECRET');
    if (env.OTP_HMAC_SECRET.startsWith('dev-')) missing.push('OTP_HMAC_SECRET');
    if (missing.length > 0) {
      throw new Error(
        `Missing or default production environment variable(s): ${missing.join(', ')}`
      );
    }
  }
  const dbConnected = await connectDatabase(env.MONGODB_URI);

  const executionProvider =
    env.EXECUTION_PROVIDER === 'onlinecompiler'
      ? new OnlineCompilerProvider(env)
      : env.EXECUTION_PROVIDER === 'judge0'
        ? new Judge0Provider(env)
        : new PistonProvider(env.PISTON_API_URL);
  const aiTutor = new GeminiOpenAiTutorProvider(env);

  const app = createApp({
    corsOrigin: env.CORS_ORIGIN,
    executionProvider,
    aiTutorProvider: aiTutor,
    env,
    jwtSecrets: {
      accessSecret: env.JWT_ACCESS_SECRET,
      refreshSecret: env.JWT_REFRESH_SECRET,
      accessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
      refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
    },
  });

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log('');
    console.log('=== AlgoVision AI Backend ===');
    console.log(`API URL:    http://localhost:${env.PORT}/api`);
    console.log(`Health:     http://localhost:${env.PORT}/api/health`);
    console.log(`Database:   ${dbConnected ? 'Connected (MongoDB Atlas)' : 'Degraded (Guest mode only)'}`);
    console.log(`Execution:  ${executionProvider.name} (${executionProvider.isConfigured() ? 'configured' : 'not configured'})`);
    console.log(`AI Tutor:   ${aiTutor.name} (${aiTutor.isConfigured() ? 'configured' : 'not configured'})`);
    console.log('=============================');
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start AlgoVision API:', err);
  process.exit(1);
});
