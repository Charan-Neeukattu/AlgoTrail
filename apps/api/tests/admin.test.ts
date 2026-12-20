import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import type { AppEnv } from '../src/config/env';
import { AdminAuditLogModel, UserModel } from '../src/models';
import type { ExecutionProvider } from '../src/services/executionProvider';

const mockExec: ExecutionProvider = {
  name: 'mock-exec',
  isConfigured: () => true,
  execute: async (req) => ({
    verdict: 'Accepted',
    stdout: req.expectedOutput ?? '6',
    stderr: '',
    compileOutput: '',
    runtimeMs: 5,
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

async function registerAndVerify(payload: { name: string; email: string; password: string; role?: string }) {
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

describe('Admin RBAC, Analytics, User Management & Audit Logging', () => {
  it('enforces student role on registration and blocks unauthenticated/student access to admin APIs', async () => {
    // Even if client sends role: 'admin', registration must assign 'student'
    const regStudent = await registerAndVerify({
      name: 'Student One',
      email: 'student1@example.com',
      password: 'Password123!',
      role: 'admin',
    });
    expect(regStudent.status).toBe(200);
    expect(regStudent.body.user.role).toBe('student');
    const studentToken = regStudent.body.accessToken as string;

    // Unauthenticated -> 401
    const unauth = await request(app).get('/api/admin/overview');
    expect(unauth.status).toBe(401);

    // Student -> 403 on all admin routes
    const studentOverview = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentOverview.status).toBe(403);

    const studentUsers = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentUsers.status).toBe(403);

    const studentAudit = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${studentToken}`);
    expect(studentAudit.status).toBe(403);
  });

  it('supports admin analytics, duplicate-event prevention, date filters, suspension, problem unpublishing, and audit logs', async () => {
    // Register a second student and an admin account (promoted server-side)
    const regAdmin = await registerAndVerify({
      name: 'Platform Admin',
      email: 'admin@example.com',
      password: 'Password123!',
    });
    expect(regAdmin.status).toBe(200);

    await UserModel.updateOne({ email: 'admin@example.com' }, { $set: { role: 'admin' } });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'Password123!',
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');
    const adminToken = adminLogin.body.accessToken as string;

    const regStudent2 = await registerAndVerify({
      name: 'Student Two',
      email: 'student2@example.com',
      password: 'Password123!',
    });
    const student2Token = regStudent2.body.accessToken as string;
    const student2Id = regStudent2.body.user.id as string;

    // Student 2 opens problem twice (must deduplicate), completes stage, submits solution, sends heartbeat
    await request(app)
      .post('/api/learning/progress')
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ algorithmId: 'gcd-euclidean', status: 'viewed' })
      .expect(200);
    await request(app)
      .post('/api/learning/progress')
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ algorithmId: 'gcd-euclidean', status: 'viewed' })
      .expect(200);

    await request(app)
      .post('/api/learning/heartbeat')
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ path: '/workspace/gcd-euclidean', algorithmId: 'gcd-euclidean' })
      .expect(200);

    await request(app)
      .post('/api/execute/submit')
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ algorithmId: 'gcd-euclidean', language: 'cpp', sourceCode: 'int main(){}' })
      .expect(200);

    // Admin overview with today, 7d, and custom date filters
    const ovToday = await request(app)
      .get('/api/admin/overview?range=today')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(ovToday.status).toBe(200);
    expect(ovToday.body.metrics.totalUsers).toBeGreaterThanOrEqual(3);
    expect(ovToday.body.metrics.totalSubmissions).toBe(1);
    expect(ovToday.body.metrics.acceptedSubmissions).toBe(1);
    expect(ovToday.body.metrics.acceptanceRate).toBe(100);
    expect(ovToday.body.metrics.recentlyActiveUsers).toBeGreaterThanOrEqual(1);

    const todayStr = new Date().toISOString().slice(0, 10);
    const ovCustom = await request(app)
      .get(`/api/admin/overview?range=custom&from=${todayStr}&to=${todayStr}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(ovCustom.status).toBe(200);
    expect(ovCustom.body.range.preset).toBe('custom');

    // Problem analytics accuracy
    const probAnalytics = await request(app)
      .get('/api/admin/analytics/problems?search=gcd')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(probAnalytics.status).toBe(200);
    const gcdRow = probAnalytics.body.items.find(
      (i: { algorithmId: string }) => i.algorithmId === 'gcd-euclidean'
    );
    expect(gcdRow).toBeTruthy();
    expect(gcdRow.uniqueUsersOpened).toBe(1);
    expect(gcdRow.submissions).toBe(1);
    expect(gcdRow.acceptanceRate).toBe(100);

    // Suspend Student Two -> blocks login, writes audit log -> Reactivate restores login
    const suspendRes = await request(app)
      .patch(`/api/admin/users/${student2Id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'suspended', reason: 'Policy test' });
    expect(suspendRes.status).toBe(200);
    expect(suspendRes.body.user.status).toBe('suspended');

    const suspendedLogin = await request(app).post('/api/auth/login').send({
      email: 'student2@example.com',
      password: 'Password123!',
    });
    expect(suspendedLogin.status).toBe(403);

    const reactivateRes = await request(app)
      .patch(`/api/admin/users/${student2Id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'active' });
    expect(reactivateRes.status).toBe(200);

    const restoredLogin = await request(app).post('/api/auth/login').send({
      email: 'student2@example.com',
      password: 'Password123!',
    });
    expect(restoredLogin.status).toBe(200);

    // Unpublish & republish problem + audit log check
    const unpub = await request(app)
      .patch('/api/admin/problems/gcd-euclidean')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ publishedOverride: false });
    expect(unpub.status).toBe(200);
    expect(unpub.body.override.publishedOverride).toBe(false);

    const pub = await request(app)
      .patch('/api/admin/problems/gcd-euclidean')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ publishedOverride: true });
    expect(pub.status).toBe(200);

    // Audit logs & System Health
    const auditLogs = await request(app)
      .get('/api/admin/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditLogs.status).toBe(200);
    expect(auditLogs.body.total).toBeGreaterThanOrEqual(4);
    expect(await AdminAuditLogModel.countDocuments({ action: 'suspend_user' })).toBe(1);

    const health = await request(app)
      .get('/api/admin/system-health')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(health.status).toBe(200);
    expect(health.body.services.length).toBe(4);
  }, 15_000);
});
