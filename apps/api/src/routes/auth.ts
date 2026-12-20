import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { SUPPORTED_LANGUAGE_IDS } from '@algovision/engine';
import { ensureDatabaseConnected } from '../config/db';
import type { AppEnv } from '../config/env';
import {
  ActivityEventModel,
  EmailOtpModel,
  LearningSessionModel,
  UserModel,
  UserPreferenceModel,
  UserProgressModel,
  type OtpPurpose,
} from '../models';
import {
  ConfiguredEmailSender,
  EmailNotConfiguredError,
  type EmailSender,
} from '../services/emailService';
import {
  createAuthMiddleware,
  signTokens,
  type AuthenticatedRequest,
  type AuthPayload,
  type JwtSecrets,
} from '../middleware/auth';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email required').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const forgotSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
});

const verifyEmailOtpSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

const resendOtpSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  purpose: z.enum(['register', 'login_verify', 'password_reset']).default('register'),
});

const forgotVerifyOtpSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit recovery code'),
});

const resetWithAuthSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  resetToken: z.string().min(32, 'Invalid reset authorization token'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80).optional(),
  learningGoals: z.string().trim().max(500).optional(),
  theme: z.enum(['dark', 'light']).optional(),
  preferredLanguage: z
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
    .optional(),
  tutorMode: z.string().trim().max(40).optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'New password must be at least 8 characters').max(128),
});

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function hashOtp(email: string, purpose: OtpPurpose, otp: string, hmacSecret: string): string {
  return crypto
    .createHmac('sha256', hmacSecret)
    .update(`${email.toLowerCase()}:${purpose}:${otp}`)
    .digest('hex');
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

function generateSixDigitOtp(): string {
  return String(crypto.randomInt(100000, 1000000));
}

async function issueAndSendOtp(options: {
  email: string;
  name: string;
  purpose: OtpPurpose;
  env: AppEnv;
  emailSender: EmailSender;
}): Promise<{ cooldownRemaining?: number }> {
  const { email, name, purpose, env, emailSender } = options;
  if (!emailSender.isConfigured()) {
    throw new EmailNotConfiguredError(
      'Email OTP delivery is not configured on the server. Set RESEND_API_KEY and RESEND_FROM (or SMTP_* credentials) in .env.'
    );
  }

  const now = new Date();
  const latest = await EmailOtpModel.findOne({ email, purpose }).sort({ createdAt: -1 }).lean();
  if (latest && !latest.consumedAt) {
    const elapsedSec = Math.floor((now.getTime() - new Date(latest.lastSentAt).getTime()) / 1000);
    if (elapsedSec < env.OTP_RESEND_COOLDOWN_SECONDS) {
      return { cooldownRemaining: env.OTP_RESEND_COOLDOWN_SECONDS - elapsedSec };
    }
  }

  // Invalidate any previous unconsumed OTPs for this email & purpose
  await EmailOtpModel.updateMany(
    { email, purpose, consumedAt: { $exists: false } },
    { $set: { consumedAt: now } }
  );

  const otp = generateSixDigitOtp();
  const otpHash = hashOtp(email, purpose, otp, env.OTP_HMAC_SECRET);
  const expiresAt = new Date(now.getTime() + env.OTP_EXPIRY_MINUTES * 60 * 1000);

  await EmailOtpModel.create({
    email,
    purpose,
    otpHash,
    expiresAt,
    lastSentAt: now,
    attempts: 0,
  });

  await emailSender.sendOtpEmail({
    to: email,
    name,
    otp,
    purpose,
    expiryMinutes: env.OTP_EXPIRY_MINUTES,
  });

  return {};
}

function computeStreaks(dates: string[]): { currentStreak: number; longestStreak: number } {
  if (dates.length === 0) return { currentStreak: 0, longestStreak: 0 };
  const sorted = Array.from(new Set(dates)).sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(`${sorted[i - 1]}T00:00:00Z`).getTime();
    const curr = new Date(`${sorted[i]}T00:00:00Z`).getTime();
    if (curr - prev === 86_400_000) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const set = new Set(sorted);
  const now = new Date();
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (!set.has(cursor.toISOString().slice(0, 10))) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  let current = 0;
  while (set.has(cursor.toISOString().slice(0, 10))) {
    current++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return { currentStreak: current, longestStreak: longest };
}

export function createAuthRouter(
  env: AppEnv,
  secrets: JwtSecrets,
  customEmailSender?: EmailSender
) {
  const router = Router();
  const { requireAuth } = createAuthMiddleware(secrets);
  const emailSender = customEmailSender ?? new ConfiguredEmailSender(env);

  const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many authentication attempts.' },
  });

  const otpVerifyLimiter = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 25,
    keyGenerator: (req) => `${req.ip}:${String(req.body?.email ?? '').toLowerCase()}`,
    standardHeaders: true,
    legacyHeaders: false,
    message: { code: 'RATE_LIMIT_EXCEEDED', message: 'Too many OTP verification attempts. Please wait and try again.' },
  });

  router.use(authLimiter);

  const setRefreshCookie = (res: import('express').Response, refreshToken: string) => {
    res.cookie('algovision_refresh', refreshToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/api/auth',
    });
  };

  router.get('/capabilities', (_req, res) => {
    res.json({
      emailOtpConfigured: emailSender.isConfigured(),
      emailResetConfigured: emailSender.isConfigured(),
      emailProvider: emailSender.providerName,
      googleOAuthConfigured: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    });
  });

  router.post('/register', async (req, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({
        code: 'DATABASE_NOT_CONFIGURED',
        message: 'MongoDB Atlas is not connected. Set MONGODB_URI in .env to enable accounts.',
      });
      return;
    }

    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid registration data.',
      });
      return;
    }

    if (!emailSender.isConfigured()) {
      res.status(503).json({
        code: 'EMAIL_NOT_CONFIGURED',
        message:
          'Email OTP delivery is not configured on the server. Set RESEND_API_KEY and RESEND_FROM (or SMTP_* credentials) in .env.',
      });
      return;
    }

    const existing = await UserModel.findOne({ email: parsed.data.email });
    if (existing && existing.emailVerified === true) {
      res.status(409).json({ code: 'EMAIL_EXISTS', message: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const now = new Date();
    if (existing) {
      existing.name = parsed.data.name;
      existing.passwordHash = passwordHash;
      existing.emailVerified = false;
      existing.lastActiveAt = now;
      await existing.save();
    } else {
      await UserModel.create({
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: 'student',
        status: 'active',
        emailVerified: false,
        lastActiveAt: now,
      });
    }

    try {
      const otpRes = await issueAndSendOtp({
        email: parsed.data.email,
        name: parsed.data.name,
        purpose: 'register',
        env,
        emailSender,
      });
      if (otpRes.cooldownRemaining) {
        res.status(429).json({
          code: 'OTP_COOLDOWN',
          retryAfterSeconds: otpRes.cooldownRemaining,
          verificationRequired: true,
          email: parsed.data.email,
          purpose: 'register',
          message: `A verification code was recently sent. Please wait ${otpRes.cooldownRemaining}s before requesting a new code.`,
        });
        return;
      }
    } catch (err) {
      if (err instanceof EmailNotConfiguredError) {
        res.status(503).json({ code: err.code, message: err.message });
        return;
      }
      res.status(502).json({
        code: 'EMAIL_SEND_FAILED',
        message: err instanceof Error ? err.message : 'Failed to send verification email.',
      });
      return;
    }

    res.status(202).json({
      verificationRequired: true,
      email: parsed.data.email,
      purpose: 'register',
      expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
      message: 'Verification code sent to your email. Enter the 6-digit code to activate your account.',
    });
  });

  router.post('/verify-email-otp', otpVerifyLimiter, async (req, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = verifyEmailOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Valid email and 6-digit code required.',
      });
      return;
    }

    const user = await UserModel.findOne({ email: parsed.data.email });
    if (!user) {
      res.status(400).json({ code: 'INVALID_OTP', message: 'Invalid or expired verification code.' });
      return;
    }
    if (user.status === 'suspended') {
      res.status(403).json({ code: 'ACCOUNT_SUSPENDED', message: 'Your account has been suspended.' });
      return;
    }

    const now = new Date();
    const record = await EmailOtpModel.findOne({
      email: parsed.data.email,
      purpose: { $in: ['register', 'login_verify'] },
      consumedAt: { $exists: false },
    }).sort({ createdAt: -1 });

    if (!record) {
      res.status(400).json({ code: 'INVALID_OTP', message: 'Invalid or expired verification code.' });
      return;
    }
    if (record.expiresAt <= now) {
      record.consumedAt = now;
      await record.save();
      res.status(400).json({ code: 'OTP_EXPIRED', message: 'Verification code has expired. Please request a new code.' });
      return;
    }
    if (record.attempts >= env.OTP_MAX_ATTEMPTS) {
      record.consumedAt = now;
      await record.save();
      res.status(429).json({
        code: 'OTP_MAX_ATTEMPTS',
        message: 'Too many incorrect attempts. Please request a new verification code.',
      });
      return;
    }

    const candidateHash = hashOtp(parsed.data.email, record.purpose, parsed.data.otp, env.OTP_HMAC_SECRET);
    if (!timingSafeHexEqual(record.otpHash, candidateHash)) {
      record.attempts += 1;
      if (record.attempts >= env.OTP_MAX_ATTEMPTS) {
        record.consumedAt = now;
      }
      await record.save();
      const remaining = Math.max(0, env.OTP_MAX_ATTEMPTS - record.attempts);
      res.status(remaining === 0 ? 429 : 400).json({
        code: remaining === 0 ? 'OTP_MAX_ATTEMPTS' : 'INVALID_OTP',
        message:
          remaining === 0
            ? 'Too many incorrect attempts. Please request a new verification code.'
            : `Incorrect verification code. ${remaining} attempt(s) remaining.`,
      });
      return;
    }

    record.consumedAt = now;
    await record.save();

    user.emailVerified = true;
    user.emailVerifiedAt = now;
    user.lastActiveAt = now;

    const tokens = signTokens(
      { sub: String(user._id), email: user.email, role: user.role },
      secrets
    );
    user.refreshTokenHashes = [...(user.refreshTokenHashes ?? []).slice(-4), hashToken(tokens.refreshToken)];
    await user.save();

    await Promise.all([
      UserPreferenceModel.findOneAndUpdate(
        { userId: user._id },
        { $setOnInsert: { userId: user._id } },
        { upsert: true }
      ),
      ActivityEventModel.findOneAndUpdate(
        { userId: user._id, dedupeKey: `register:${user._id}` },
        {
          $setOnInsert: {
            userId: user._id,
            algorithmId: 'platform',
            eventType: 'user_registered',
            dedupeKey: `register:${user._id}`,
            occurredAt: now,
          },
        },
        { upsert: true }
      ),
    ]);

    setRefreshCookie(res, tokens.refreshToken);
    res.json({
      accessToken: tokens.accessToken,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        learningGoals: user.learningGoals ?? '',
        createdAt: user.createdAt,
      },
    });
  });

  router.post('/resend-otp', otpVerifyLimiter, async (req, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = resendOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Valid email and purpose required.' });
      return;
    }
    if (!emailSender.isConfigured()) {
      res.status(503).json({
        code: 'EMAIL_NOT_CONFIGURED',
        message: 'Email OTP delivery is not configured on the server.',
      });
      return;
    }

    const user = await UserModel.findOne({ email: parsed.data.email }).lean();
    if (!user || user.status === 'suspended') {
      res.json({
        ok: true,
        expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
        cooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
        message: 'If an account exists, a new verification code has been sent.',
      });
      return;
    }

    try {
      const otpRes = await issueAndSendOtp({
        email: user.email,
        name: user.name,
        purpose: parsed.data.purpose,
        env,
        emailSender,
      });
      if (otpRes.cooldownRemaining) {
        res.status(429).json({
          code: 'OTP_COOLDOWN',
          retryAfterSeconds: otpRes.cooldownRemaining,
          message: `Please wait ${otpRes.cooldownRemaining}s before requesting another code.`,
        });
        return;
      }
    } catch (err) {
      if (err instanceof EmailNotConfiguredError) {
        res.status(503).json({ code: err.code, message: err.message });
        return;
      }
      res.status(502).json({
        code: 'EMAIL_SEND_FAILED',
        message: err instanceof Error ? err.message : 'Failed to send verification email.',
      });
      return;
    }

    res.json({
      ok: true,
      expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
      message: 'A new 6-digit verification code has been sent.',
    });
  });

  router.post('/login', async (req, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({
        code: 'DATABASE_NOT_CONFIGURED',
        message: 'MongoDB Atlas is not connected. Set MONGODB_URI in .env.',
      });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid credentials.',
      });
      return;
    }

    const user = await UserModel.findOne({ email: parsed.data.email });
    if (!user || !user.passwordHash) {
      res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
      return;
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
      return;
    }

    if (user.status === 'suspended') {
      res.status(403).json({
        code: 'ACCOUNT_SUSPENDED',
        message: 'Your account has been suspended. Contact an administrator for assistance.',
      });
      return;
    }

    if (user.emailVerified !== true) {
      if (!emailSender.isConfigured()) {
        res.status(503).json({
          code: 'EMAIL_NOT_CONFIGURED',
          message:
            'Your email is not verified yet and email OTP delivery is not configured on the server.',
        });
        return;
      }
      try {
        await issueAndSendOtp({
          email: user.email,
          name: user.name,
          purpose: 'login_verify',
          env,
          emailSender,
        });
      } catch (err) {
        res.status(502).json({
          code: 'EMAIL_SEND_FAILED',
          message: err instanceof Error ? err.message : 'Failed to send verification code.',
        });
        return;
      }
      res.status(403).json({
        code: 'EMAIL_NOT_VERIFIED',
        verificationRequired: true,
        email: user.email,
        purpose: 'login_verify',
        expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
        cooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
        message: 'Please verify your email address. We sent a 6-digit verification code to your inbox.',
      });
      return;
    }

    const now = new Date();
    const tokens = signTokens(
      { sub: String(user._id), email: user.email, role: user.role },
      secrets
    );
    const nextHashes = [...(user.refreshTokenHashes ?? []).slice(-4), hashToken(tokens.refreshToken)];
    user.refreshTokenHashes = nextHashes;
    user.lastActiveAt = now;
    await user.save();

    const hourKey = now.toISOString().slice(0, 13);
    await ActivityEventModel.findOneAndUpdate(
      { userId: user._id, dedupeKey: `login:${hourKey}` },
      {
        $setOnInsert: {
          userId: user._id,
          algorithmId: 'platform',
          eventType: 'user_login',
          dedupeKey: `login:${hourKey}`,
          occurredAt: now,
        },
      },
      { upsert: true }
    );

    setRefreshCookie(res, tokens.refreshToken);

    res.json({
      accessToken: tokens.accessToken,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        learningGoals: user.learningGoals ?? '',
        createdAt: user.createdAt,
      },
    });
  });

  router.post('/refresh', async (req, res) => {
    const token = req.cookies?.algovision_refresh as string | undefined;
    if (!token) {
      res.status(401).json({ code: 'NO_REFRESH_TOKEN', message: 'Refresh token missing.' });
      return;
    }
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({
        code: 'DATABASE_NOT_CONFIGURED',
        message: 'MongoDB Atlas is not connected.',
      });
      return;
    }
    try {
      const decoded = jwt.verify(token, secrets.refreshSecret) as AuthPayload;
      const user = await UserModel.findById(decoded.sub);
      const tokenHash = hashToken(token);
      if (!user || !(user.refreshTokenHashes ?? []).includes(tokenHash)) {
        res.clearCookie('algovision_refresh', { path: '/api/auth', sameSite: 'lax', secure: env.NODE_ENV === 'production' });
        res.status(401).json({ code: 'REVOKED_REFRESH_TOKEN', message: 'Session revoked or expired.' });
        return;
      }
      if (user.status === 'suspended') {
        res.clearCookie('algovision_refresh', { path: '/api/auth', sameSite: 'lax', secure: env.NODE_ENV === 'production' });
        res.status(403).json({ code: 'ACCOUNT_SUSPENDED', message: 'Account is suspended.' });
        return;
      }
      if (user.emailVerified !== true) {
        res.clearCookie('algovision_refresh', { path: '/api/auth', sameSite: 'lax', secure: env.NODE_ENV === 'production' });
        res.status(403).json({ code: 'EMAIL_NOT_VERIFIED', message: 'Email verification required.' });
        return;
      }

      const tokens = signTokens(
        { sub: String(user._id), email: user.email, role: user.role },
        secrets
      );
      const remaining = (user.refreshTokenHashes ?? []).filter((h) => h !== tokenHash).slice(-4);
      user.refreshTokenHashes = [...remaining, hashToken(tokens.refreshToken)];
      await user.save();
      setRefreshCookie(res, tokens.refreshToken);
      res.json({
        accessToken: tokens.accessToken,
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          learningGoals: user.learningGoals ?? '',
          createdAt: user.createdAt,
        },
      });
    } catch {
      res.clearCookie('algovision_refresh', { path: '/api/auth', sameSite: 'lax', secure: env.NODE_ENV === 'production' });
      res.status(401).json({ code: 'INVALID_REFRESH_TOKEN', message: 'Refresh token expired or invalid.' });
    }
  });

  router.post('/logout', async (req, res) => {
    const token = req.cookies?.algovision_refresh as string | undefined;
    if (token) {
      try {
        const decoded = jwt.verify(token, secrets.refreshSecret) as AuthPayload;
        const tokenHash = hashToken(token);
        await UserModel.updateOne(
          { _id: decoded.sub },
          { $pull: { refreshTokenHashes: tokenHash } }
        );
      } catch {
        // Ignore expired/invalid refresh cookie during logout
      }
    }
    res.clearCookie('algovision_refresh', {
      path: '/api/auth',
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
    });
    res.json({ ok: true });
  });

  router.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const [user, prefs, solvedCount, sessions] = await Promise.all([
      UserModel.findById(req.userId).select('name email role emailVerified learningGoals createdAt').lean(),
      UserPreferenceModel.findOne({ userId: req.userId }).lean(),
      UserProgressModel.countDocuments({ userId: req.userId, status: 'solved' }),
      LearningSessionModel.find({ userId: req.userId }).select('activityDate').lean(),
    ]);
    if (!user) {
      res.status(404).json({ code: 'USER_NOT_FOUND', message: 'User not found.' });
      return;
    }
    if (user.emailVerified !== true) {
      res.status(403).json({ code: 'EMAIL_NOT_VERIFIED', message: 'Email verification required.' });
      return;
    }
    const streaks = computeStreaks(sessions.map((s) => s.activityDate));
    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        learningGoals: user.learningGoals ?? '',
        createdAt: user.createdAt,
      },
      preferences: {
        theme: prefs?.theme ?? 'dark',
        preferredLanguage: prefs?.preferredLanguage ?? 'cpp',
        tutorMode: prefs?.tutorMode ?? 'beginner',
      },
      stats: {
        problemsSolved: solvedCount,
        currentStreak: streaks.currentStreak,
        longestStreak: streaks.longestStreak,
      },
    });
  });

  router.patch('/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid profile update.',
      });
      return;
    }

    const userUpdate: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) userUpdate.name = parsed.data.name;
    if (parsed.data.learningGoals !== undefined) userUpdate.learningGoals = parsed.data.learningGoals;

    const user =
      Object.keys(userUpdate).length > 0
        ? await UserModel.findByIdAndUpdate(req.userId, { $set: userUpdate }, { new: true })
            .select('name email role learningGoals createdAt')
            .lean()
        : await UserModel.findById(req.userId)
            .select('name email role learningGoals createdAt')
            .lean();

    if (!user) {
      res.status(404).json({ code: 'USER_NOT_FOUND', message: 'User not found.' });
      return;
    }

    const prefUpdate: Record<string, unknown> = {};
    if (parsed.data.theme !== undefined) prefUpdate.theme = parsed.data.theme;
    if (parsed.data.preferredLanguage !== undefined) prefUpdate.preferredLanguage = parsed.data.preferredLanguage;
    if (parsed.data.tutorMode !== undefined) prefUpdate.tutorMode = parsed.data.tutorMode;

    const prefs = await UserPreferenceModel.findOneAndUpdate(
      { userId: req.userId },
      { $set: prefUpdate },
      { upsert: true, new: true }
    ).lean();

    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        learningGoals: user.learningGoals ?? '',
        createdAt: user.createdAt,
      },
      preferences: {
        theme: prefs?.theme ?? 'dark',
        preferredLanguage: prefs?.preferredLanguage ?? 'cpp',
        tutorMode: prefs?.tutorMode ?? 'beginner',
      },
    });
  });

  router.post('/change-password', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid password change payload.',
      });
      return;
    }
    const user = await UserModel.findById(req.userId);
    if (!user || !user.passwordHash) {
      res.status(400).json({ code: 'PASSWORD_UNAVAILABLE', message: 'Password change is unavailable for this account.' });
      return;
    }
    const valid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
    if (!valid) {
      res.status(401).json({ code: 'INVALID_CURRENT_PASSWORD', message: 'Current password is incorrect.' });
      return;
    }
    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    const tokens = signTokens({ sub: String(user._id), email: user.email, role: user.role }, secrets);
    user.refreshTokenHashes = [hashToken(tokens.refreshToken)];
    await user.save();
    setRefreshCookie(res, tokens.refreshToken);
    res.json({ ok: true, accessToken: tokens.accessToken });
  });

  const handleForgotRequestOtp = async (req: import('express').Request, res: import('express').Response) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = forgotSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Valid email required.' });
      return;
    }
    if (!emailSender.isConfigured()) {
      res.status(503).json({
        code: 'EMAIL_NOT_CONFIGURED',
        message:
          'Email OTP delivery is not configured on the server. Set RESEND_API_KEY and RESEND_FROM (or SMTP_* credentials) in .env.',
      });
      return;
    }

    const user = await UserModel.findOne({ email: parsed.data.email }).lean();
    if (user && user.status !== 'suspended') {
      try {
        const otpRes = await issueAndSendOtp({
          email: user.email,
          name: user.name,
          purpose: 'password_reset',
          env,
          emailSender,
        });
        if (otpRes.cooldownRemaining) {
          res.status(429).json({
            code: 'OTP_COOLDOWN',
            retryAfterSeconds: otpRes.cooldownRemaining,
            message: `Please wait ${otpRes.cooldownRemaining}s before requesting another recovery code.`,
          });
          return;
        }
      } catch (err) {
        res.status(502).json({
          code: 'EMAIL_SEND_FAILED',
          message: err instanceof Error ? err.message : 'Failed to send recovery email.',
        });
        return;
      }
    }

    res.json({
      ok: true,
      expiresInSeconds: env.OTP_EXPIRY_MINUTES * 60,
      cooldownSeconds: env.OTP_RESEND_COOLDOWN_SECONDS,
      message: 'If an account exists for that email, a 6-digit recovery code has been sent.',
    });
  };

  router.post('/forgot-password', otpVerifyLimiter, handleForgotRequestOtp);
  router.post('/forgot-password/request-otp', otpVerifyLimiter, handleForgotRequestOtp);

  router.post('/forgot-password/verify-otp', otpVerifyLimiter, async (req, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = forgotVerifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Valid email and 6-digit code required.',
      });
      return;
    }

    const now = new Date();
    const record = await EmailOtpModel.findOne({
      email: parsed.data.email,
      purpose: 'password_reset',
      consumedAt: { $exists: false },
    }).sort({ createdAt: -1 });

    if (!record) {
      res.status(400).json({ code: 'INVALID_OTP', message: 'Invalid or expired recovery code.' });
      return;
    }
    if (record.expiresAt <= now) {
      record.consumedAt = now;
      await record.save();
      res.status(400).json({ code: 'OTP_EXPIRED', message: 'Recovery code has expired. Please request a new code.' });
      return;
    }
    if (record.attempts >= env.OTP_MAX_ATTEMPTS) {
      record.consumedAt = now;
      await record.save();
      res.status(429).json({
        code: 'OTP_MAX_ATTEMPTS',
        message: 'Too many incorrect attempts. Please request a new recovery code.',
      });
      return;
    }

    const candidateHash = hashOtp(parsed.data.email, 'password_reset', parsed.data.otp, env.OTP_HMAC_SECRET);
    if (!timingSafeHexEqual(record.otpHash, candidateHash)) {
      record.attempts += 1;
      if (record.attempts >= env.OTP_MAX_ATTEMPTS) {
        record.consumedAt = now;
      }
      await record.save();
      const remaining = Math.max(0, env.OTP_MAX_ATTEMPTS - record.attempts);
      res.status(remaining === 0 ? 429 : 400).json({
        code: remaining === 0 ? 'OTP_MAX_ATTEMPTS' : 'INVALID_OTP',
        message:
          remaining === 0
            ? 'Too many incorrect attempts. Please request a new recovery code.'
            : `Incorrect recovery code. ${remaining} attempt(s) remaining.`,
      });
      return;
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    record.consumedAt = now;
    record.resetAuthTokenHash = hashToken(resetToken);
    record.resetAuthExpiresAt = new Date(now.getTime() + 10 * 60 * 1000);
    await record.save();

    res.json({
      ok: true,
      resetToken,
      expiresInSeconds: 600,
    });
  });

  router.post('/forgot-password/reset', async (req, res) => {
    if (!(await ensureDatabaseConnected())) {
      res.status(503).json({ code: 'DATABASE_NOT_CONFIGURED', message: 'Database unavailable.' });
      return;
    }
    const parsed = resetWithAuthSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        code: 'VALIDATION_ERROR',
        message: parsed.error.issues[0]?.message ?? 'Invalid password reset request.',
      });
      return;
    }

    const now = new Date();
    const tokenHash = hashToken(parsed.data.resetToken);
    const record = await EmailOtpModel.findOne({
      email: parsed.data.email,
      purpose: 'password_reset',
      resetAuthTokenHash: tokenHash,
      resetAuthConsumedAt: { $exists: false },
      resetAuthExpiresAt: { $gt: now },
    });
    if (!record) {
      res.status(400).json({
        code: 'INVALID_RESET_TOKEN',
        message: 'Password reset authorization is invalid or expired. Please request a new code.',
      });
      return;
    }

    const user = await UserModel.findOne({ email: parsed.data.email });
    if (!user) {
      res.status(400).json({ code: 'INVALID_RESET_TOKEN', message: 'Account not found.' });
      return;
    }

    record.resetAuthConsumedAt = now;
    await record.save();

    user.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    user.refreshTokenHashes = [];
    if (user.emailVerified !== true) {
      user.emailVerified = true;
      user.emailVerifiedAt = now;
    }
    await user.save();

    res.clearCookie('algovision_refresh', {
      path: '/api/auth',
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
    });

    res.json({
      ok: true,
      message: 'Password updated and all previous sessions signed out. You can now sign in.',
    });
  });

  router.get('/google', (_req, res) => {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      res.status(503).json({
        code: 'OAUTH_NOT_CONFIGURED',
        message: 'Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.',
      });
      return;
    }
    const redirectUri = encodeURIComponent(`${env.CORS_ORIGIN}/auth/google/callback`);
    res.redirect(
      `https://accounts.google.com/o/oauth2/v2/auth?client_id=${env.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile`
    );
  });

  return router;
}
