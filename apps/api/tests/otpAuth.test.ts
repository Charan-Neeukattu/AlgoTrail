import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import express from 'express';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { AppEnv } from '../src/config/env';
import { EmailOtpModel, UserModel } from '../src/models';
import { createAuthRouter } from '../src/routes/auth';
import type { EmailSender, SendOtpEmailParams } from '../src/services/emailService';

class InMemoryTestEmailSender implements EmailSender {
  public readonly providerName = 'test-transport';
  public configured = true;
  public sent: SendOtpEmailParams[] = [];

  isConfigured(): boolean {
    return this.configured;
  }

  async sendOtpEmail(params: SendOtpEmailParams): Promise<void> {
    this.sent.push(params);
  }
}

describe('Email OTP Verification & Password Recovery Integration', () => {
  let mongod: MongoMemoryServer;
  let app: express.Express;
  let testMailer: InMemoryTestEmailSender;

  const testEnv: AppEnv = {
    PORT: 5000,
    NODE_ENV: 'test',
    CORS_ORIGIN: 'http://localhost:5173',
    EXECUTION_PROVIDER: 'judge0',
    ONLINECOMPILER_API_URL: 'https://api.onlinecompiler.io',
    ONLINECOMPILER_MONTHLY_QUOTA: 100000,
    ONLINECOMPILER_MAX_CONCURRENT: 4,
    PISTON_API_URL: 'https://emkc.org/api/v2/piston/execute',
    JUDGE0_API_URL: 'https://ce.judge0.com',
    JUDGE0_API_HOST: 'judge0-ce.prapidapi.com',
    AI_PROVIDER: 'gemini',
    JWT_ACCESS_SECRET: 'test-access-secret-must-be-32-chars-long',
    JWT_REFRESH_SECRET: 'test-refresh-secret-must-be-32-chars-long',
    JWT_ACCESS_EXPIRES_IN: '15m',
    JWT_REFRESH_EXPIRES_IN: '7d',
    EMAIL_PROVIDER: 'resend',
    OTP_HMAC_SECRET: 'test-otp-hmac-secret-32-characters-min',
    OTP_EXPIRY_MINUTES: 5,
    OTP_RESEND_COOLDOWN_SECONDS: 60,
    OTP_MAX_ATTEMPTS: 5,
  };

  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());

    testMailer = new InMemoryTestEmailSender();
    app = express();
    app.use(cookieParser());
    app.use(express.json());
    app.use(
      '/api/auth',
      createAuthRouter(
        testEnv,
        {
          accessSecret: testEnv.JWT_ACCESS_SECRET,
          refreshSecret: testEnv.JWT_REFRESH_SECRET,
          accessExpiresIn: testEnv.JWT_ACCESS_EXPIRES_IN,
          refreshExpiresIn: testEnv.JWT_REFRESH_EXPIRES_IN,
        },
        testMailer
      )
    );
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    testMailer.configured = true;
    testMailer.sent = [];
    await Promise.all([UserModel.deleteMany({}), EmailOtpModel.deleteMany({})]);
  });

  it('returns explicit 503 configuration error when email provider credentials are missing', async () => {
    testMailer.configured = false;
    const res = await request(app).post('/api/auth/register').send({
      name: 'Alice Test',
      email: 'alice@example.com',
      password: 'Password123!',
    });
    expect(res.status).toBe(503);
    expect(res.body.code).toBe('EMAIL_NOT_CONFIGURED');
    expect(testMailer.sent.length).toBe(0);
  });

  it('registers pending user with hashed OTP, blocks unverified login, and verifies OTP once (no replay)', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Bob Student',
      email: 'bob@example.com',
      password: 'Password123!',
    });
    expect(reg.status).toBe(202);
    expect(reg.body.verificationRequired).toBe(true);
    expect(reg.body.accessToken).toBeUndefined();
    expect(JSON.stringify(reg.body)).not.toContain(testMailer.sent[0]?.otp);

    const otpDoc = await EmailOtpModel.findOne({ email: 'bob@example.com' }).lean();
    expect(otpDoc).toBeTruthy();
    expect(otpDoc!.otpHash).not.toBe(testMailer.sent[0]!.otp);

    // Unverified login blocked
    const unverifiedLogin = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'Password123!',
    });
    expect(unverifiedLogin.status).toBe(403);
    expect(unverifiedLogin.body.code).toBe('EMAIL_NOT_VERIFIED');

    // Note: login sent a new login_verify OTP; latest OTP is testMailer.sent[1]
    const latestOtp = testMailer.sent[testMailer.sent.length - 1]!.otp;

    // Wrong OTP rejected
    const badVerify = await request(app).post('/api/auth/verify-email-otp').send({
      email: 'bob@example.com',
      otp: latestOtp === '000000' ? '111111' : '000000',
    });
    expect(badVerify.status).toBe(400);
    expect(badVerify.body.code).toBe('INVALID_OTP');

    // Correct OTP succeeds & creates session
    const okVerify = await request(app).post('/api/auth/verify-email-otp').send({
      email: 'bob@example.com',
      otp: latestOtp,
    });
    expect(okVerify.status).toBe(200);
    expect(okVerify.body.accessToken).toBeTruthy();
    expect(okVerify.body.user.role).toBe('student');

    // Replay rejected
    const replay = await request(app).post('/api/auth/verify-email-otp').send({
      email: 'bob@example.com',
      otp: latestOtp,
    });
    expect(replay.status).toBe(400);

    // Verified /me works
    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${okVerify.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('bob@example.com');
  });

  it('enforces resend cooldown, max attempts lockout, and OTP expiration', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Carol Learner',
      email: 'carol@example.com',
      password: 'Password123!',
    });

    // Immediate resend blocked by 60s cooldown
    const cooldownRes = await request(app).post('/api/auth/resend-otp').send({
      email: 'carol@example.com',
      purpose: 'register',
    });
    expect(cooldownRes.status).toBe(429);
    expect(cooldownRes.body.code).toBe('OTP_COOLDOWN');

    // Exhaust max attempts (5)
    for (let i = 0; i < 4; i++) {
      const r = await request(app).post('/api/auth/verify-email-otp').send({
        email: 'carol@example.com',
        otp: '999999',
      });
      expect(r.status).toBe(400);
    }
    const fifth = await request(app).post('/api/auth/verify-email-otp').send({
      email: 'carol@example.com',
      otp: '999999',
    });
    expect(fifth.status).toBe(429);
    expect(fifth.body.code).toBe('OTP_MAX_ATTEMPTS');

    // Test expired OTP
    await EmailOtpModel.updateMany({}, { $set: { lastSentAt: new Date(Date.now() - 120_000) } });
    await request(app).post('/api/auth/resend-otp').send({
      email: 'carol@example.com',
      purpose: 'register',
    });
    const freshOtp = testMailer.sent[testMailer.sent.length - 1]!.otp;
    await EmailOtpModel.updateMany(
      { email: 'carol@example.com', consumedAt: { $exists: false } },
      { $set: { expiresAt: new Date(Date.now() - 1000) } }
    );
    const expiredRes = await request(app).post('/api/auth/verify-email-otp').send({
      email: 'carol@example.com',
      otp: freshOtp,
    });
    expect(expiredRes.status).toBe(400);
    expect(expiredRes.body.code).toBe('OTP_EXPIRED');
  });

  it('supports OTP-based password recovery and invalidates old sessions', async () => {
    const passwordHash = await bcrypt.hash('OldPass123!', 10);
    const user = await UserModel.create({
      name: 'Dave Verified',
      email: 'dave@example.com',
      passwordHash,
      role: 'student',
      status: 'active',
      emailVerified: true,
      emailVerifiedAt: new Date(),
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'dave@example.com',
      password: 'OldPass123!',
    });
    expect(loginRes.status).toBe(200);
    const cookies = loginRes.headers['set-cookie'];

    const reqOtp = await request(app).post('/api/auth/forgot-password/request-otp').send({
      email: 'dave@example.com',
    });
    expect(reqOtp.status).toBe(200);
    const recoveryOtp = testMailer.sent[0]!.otp;

    const verifyOtp = await request(app).post('/api/auth/forgot-password/verify-otp').send({
      email: 'dave@example.com',
      otp: recoveryOtp,
    });
    expect(verifyOtp.status).toBe(200);
    expect(verifyOtp.body.resetToken).toBeTruthy();

    const resetRes = await request(app).post('/api/auth/forgot-password/reset').send({
      email: 'dave@example.com',
      resetToken: verifyOtp.body.resetToken,
      newPassword: 'NewStrongPassword123!',
    });
    expect(resetRes.status).toBe(200);

    // Old refresh cookie must be revoked
    const refreshAfterReset = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', cookies!);
    expect(refreshAfterReset.status).toBe(401);

    // New password works; old password rejected
    const oldLogin = await request(app).post('/api/auth/login').send({
      email: 'dave@example.com',
      password: 'OldPass123!',
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app).post('/api/auth/login').send({
      email: 'dave@example.com',
      password: 'NewStrongPassword123!',
    });
    expect(newLogin.status).toBe(200);
    expect(String((await UserModel.findById(user._id))!._id)).toBe(String(user._id));
  });

  it('migrates existing pre-OTP accounts safely without deleting data or auto-verifying', async () => {
    const passwordHash = await bcrypt.hash('LegacyPass123!', 10);
    await UserModel.create({
      name: 'Legacy Admin',
      email: 'legacy@example.com',
      passwordHash,
      role: 'admin',
      status: 'active',
      // emailVerified omitted (pre-migration)
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'legacy@example.com',
      password: 'LegacyPass123!',
    });
    expect(loginRes.status).toBe(403);
    expect(loginRes.body.code).toBe('EMAIL_NOT_VERIFIED');

    const otp = testMailer.sent[0]!.otp;
    const verifyRes = await request(app).post('/api/auth/verify-email-otp').send({
      email: 'legacy@example.com',
      otp,
    });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.user.role).toBe('admin');
  });
});
