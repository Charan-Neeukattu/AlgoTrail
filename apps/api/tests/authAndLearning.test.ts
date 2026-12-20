import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import type { AppEnv } from '../src/config/env';
import type { ExecutionProvider } from '../src/services/executionProvider';

const mockExec: ExecutionProvider = {
  name: 'mock-exec',
  isConfigured: () => true,
  execute: async (req) => ({
    verdict: 'Accepted',
    stdout: req.expectedOutput ?? '13',
    stderr: '',
    compileOutput: '',
    runtimeMs: 4,
    memoryKb: 1024,
  }),
};

const testEnv: AppEnv = {
  PORT: 5000,
  NODE_ENV: 'test',
  CORS_ORIGIN: 'http://localhost:5173',
  EXECUTION_PROVIDER: 'piston',
  ONLINECOMPILER_API_URL: 'https://api.onlinecompiler.io',
  ONLINECOMPILER_MONTHLY_QUOTA: 100000,
  ONLINECOMPILER_MAX_CONCURRENT: 4,
  PISTON_API_URL: 'https://emkc.org/api/v2/piston/execute',
  JUDGE0_API_URL: 'https://judge0-ce.p.rapidapi.com',
  JUDGE0_API_HOST: 'judge0-ce.p.rapidapi.com',
  AI_PROVIDER: 'gemini',
  JWT_ACCESS_SECRET: 'test-access-secret-1234567890',
  JWT_REFRESH_SECRET: 'test-refresh-secret-1234567890',
  JWT_ACCESS_EXPIRES_IN: '15m',
  JWT_REFRESH_EXPIRES_IN: '7d',
  EMAIL_PROVIDER: 'resend',
  OTP_HMAC_SECRET: 'test-otp-hmac-secret-32-characters-min',
  OTP_EXPIRY_MINUTES: 5,
  OTP_RESEND_COOLDOWN_SECONDS: 60,
  OTP_MAX_ATTEMPTS: 5,
};

const sentOtps = new Map<string, string>();
const testEmailSender = {
  providerName: 'test-transport',
  isConfigured: () => true,
  sendOtpEmail: async ({ to, otp }: { to: string; otp: string }) => {
    sentOtps.set(to.toLowerCase(), otp);
  },
};

async function registerAndVerify(payload: { name: string; email: string; password: string }) {
  const reg = await request(app).post('/api/auth/register').send(payload);
  expect(reg.status).toBe(202);
  const otp = sentOtps.get(payload.email.toLowerCase())!;
  return request(app).post('/api/auth/verify-email-otp').send({ email: payload.email, otp });
}

const jwtSecrets = {
  accessSecret: testEnv.JWT_ACCESS_SECRET,
  refreshSecret: testEnv.JWT_REFRESH_SECRET,
  accessExpiresIn: testEnv.JWT_ACCESS_EXPIRES_IN,
  refreshExpiresIn: testEnv.JWT_REFRESH_EXPIRES_IN,
};

let mongo: MongoMemoryServer;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp({
    corsOrigin: testEnv.CORS_ORIGIN,
    executionProvider: mockExec,
    emailSender: testEmailSender,
    env: testEnv,
    jwtSecrets,
  });
}, 240_000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

describe('Auth, MongoDB Persistence, Isolation & Dashboard APIs', () => {
  it('registers, prevents duplicate email, logs in, checks /me, and logs out', async () => {
    const reg = await registerAndVerify({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(reg.status).toBe(200);
    expect(reg.body.accessToken).toBeTruthy();

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Alice2',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(dup.status).toBe(409);

    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'WrongPassword',
    });
    expect(badLogin.status).toBe(401);

    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.status).toBe(401);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${reg.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('alice@example.com');

    // Profile update + persistence check
    const patchProf = await request(app)
      .patch('/api/auth/profile')
      .set('Authorization', `Bearer ${reg.body.accessToken}`)
      .send({ name: 'Alice Updated', learningGoals: 'Master DP & Graphs', preferredLanguage: 'python' });
    expect(patchProf.status).toBe(200);
    expect(patchProf.body.user.name).toBe('Alice Updated');
    expect(patchProf.body.preferences.preferredLanguage).toBe('python');

    // Refresh token rotation & logout revocation
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(loginRes.status).toBe(200);
    const cookieHeader = (loginRes.headers['set-cookie'] ?? []) as unknown as string[];
    expect(cookieHeader.length).toBeGreaterThan(0);

    const refresh1 = await request(app).post('/api/auth/refresh').set('Cookie', cookieHeader);
    expect(refresh1.status).toBe(200);
    expect(refresh1.body.accessToken).toBeTruthy();
    expect(refresh1.body.user.name).toBe('Alice Updated');

    // Old refresh cookie should be revoked after rotation
    const replayOld = await request(app).post('/api/auth/refresh').set('Cookie', cookieHeader);
    expect(replayOld.status).toBe(401);

    const rotatedCookie = (refresh1.headers['set-cookie'] ?? []) as unknown as string[];
    const logout = await request(app).post('/api/auth/logout').set('Cookie', rotatedCookie);
    expect(logout.status).toBe(200);

    // Rotated cookie must fail after logout revocation
    const afterLogout = await request(app).post('/api/auth/refresh').set('Cookie', rotatedCookie);
    expect(afterLogout.status).toBe(401);
  });

  it('persists progress, submissions, bookmarks, revision items, and isolates users', async () => {
    const userA = await registerAndVerify({
      name: 'User A',
      email: 'usera@example.com',
      password: 'Password123!',
    });
    const userB = await registerAndVerify({
      name: 'User B',
      email: 'userb@example.com',
      password: 'Password123!',
    });

    const tokenA = userA.body.accessToken as string;
    const tokenB = userB.body.accessToken as string;

    // User A records progress, bookmark, revision, draft, and submission
    await request(app)
      .post('/api/learning/progress')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'fibonacci', status: 'solved', timeSpentSec: 180 })
      .expect(200);

    await request(app)
      .post('/api/learning/bookmarks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'knapsack-01', notes: 'Review 1D space opt' })
      .expect(201);

    await request(app)
      .post('/api/learning/revision')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'lcs', confidence: 'low', notes: 'Re-derive backtrack' })
      .expect(201);

    await request(app)
      .put('/api/learning/drafts')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'fibonacci', language: 'cpp', code: 'int f(){return 1;}' })
      .expect(200);

    await request(app)
      .post('/api/execute/submit')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ algorithmId: 'fibonacci', language: 'cpp', sourceCode: 'int main(){}' })
      .expect(200);

    // Verify User A dashboard computes real metrics
    const dashA = await request(app)
      .get('/api/learning/dashboard')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(dashA.status).toBe(200);
    expect(dashA.body.stats.solvedCount).toBe(1);
    expect(dashA.body.stats.bookmarksCount).toBe(1);
    expect(dashA.body.stats.revisionCount).toBe(1);
    expect(dashA.body.stats.streak).toBeGreaterThanOrEqual(1);
    expect(dashA.body.roadmap.length).toBe(4);
    expect(dashA.body.recommendedNext.length).toBeGreaterThan(0);

    // Verify User B cannot see or delete User A's data
    const dashB = await request(app)
      .get('/api/learning/dashboard')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(dashB.status).toBe(200);
    expect(dashB.body.stats.solvedCount).toBe(0);
    expect(dashB.body.stats.bookmarksCount).toBe(0);

    const delB = await request(app)
      .delete('/api/learning/bookmarks/knapsack-01')
      .set('Authorization', `Bearer ${tokenB}`);
    expect(delB.status).toBe(404);

    // Verify paginated submissions for User A
    const subsA = await request(app)
      .get('/api/learning/submissions?page=1&limit=5')
      .set('Authorization', `Bearer ${tokenA}`);
    expect(subsA.status).toBe(200);
    expect(subsA.body.total).toBe(1);
  });

  it('does not count visualization as solved, deduplicates repeated stage events, and tracks revision due dates', async () => {
    const reg = await registerAndVerify({
      name: 'Progress Tester',
      email: 'progresstester@example.com',
      password: 'Password123!',
    });
    expect(reg.status).toBe(200);
    const token = reg.body.accessToken as string;

    // Viewing and visualizing should NOT count as solved
    await request(app)
      .post('/api/learning/progress')
      .set('Authorization', `Bearer ${token}`)
      .send({ algorithmId: 'two-sum', status: 'viewed' })
      .expect(200);

    await request(app)
      .post('/api/learning/progress')
      .set('Authorization', `Bearer ${token}`)
      .send({ algorithmId: 'two-sum', status: 'visualized' })
      .expect(200);

    // Repeated stage_completed calls for the same stage on the same day must deduplicate to 1
    await request(app)
      .post('/api/learning/activity')
      .set('Authorization', `Bearer ${token}`)
      .send({ algorithmId: 'two-sum', eventType: 'stage_completed', stage: 'dry-run', timezone: 'Asia/Kolkata' })
      .expect(201);
    await request(app)
      .post('/api/learning/activity')
      .set('Authorization', `Bearer ${token}`)
      .send({ algorithmId: 'two-sum', eventType: 'stage_completed', stage: 'dry-run', timezone: 'Asia/Kolkata' })
      .expect(201);

    // Revision with markReviewed sets dueDate in the future
    const revRes = await request(app)
      .post('/api/learning/revision')
      .set('Authorization', `Bearer ${token}`)
      .send({
        algorithmId: 'two-sum',
        confidence: 'medium',
        notes: 'Use hash map complement',
        markReviewed: true,
        timezone: 'Asia/Kolkata',
      });
    expect(revRes.status).toBe(201);
    expect(revRes.body.item.dueDate).toBeTruthy();

    const dash = await request(app)
      .get('/api/learning/dashboard?tz=Asia/Kolkata')
      .set('Authorization', `Bearer ${token}`);
    expect(dash.status).toBe(200);
    expect(dash.body.timezone).toBe('Asia/Kolkata');
    expect(dash.body.stats.solvedCount).toBe(0);
    expect(dash.body.stats.viewedCount).toBe(1);
    expect(dash.body.stats.attemptedCount).toBe(1);
    expect(dash.body.stats.revisedCount).toBe(1);
    // 1 deduplicated stage_completed + 1 deduplicated revision_completed = 2
    expect(dash.body.stats.weeklyCompleted).toBe(2);
    expect(dash.body.activityHeatmap.length).toBe(1);
    expect(dash.body.activityHeatmap[0].count).toBe(2);
    expect(dash.body.revisionQueue[0].isDue).toBe(false);
  });
});
