import type { SupportedLanguageId } from '@algovision/engine';
import { API_BASE } from '@/config/api';
import { ApiRequestError } from './executeApi';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  learningGoals?: string;
  createdAt?: string;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  preferredLanguage: SupportedLanguageId;
  tutorMode: string;
}

export interface UserProfileStats {
  problemsSolved: number;
  currentStreak: number;
  longestStreak: number;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface MeResponse {
  user: AuthUser;
  preferences: UserPreferences;
  stats: UserProfileStats;
}

export interface AuthCapabilities {
  emailOtpConfigured: boolean;
  emailResetConfigured: boolean;
  emailProvider?: string;
  googleOAuthConfigured: boolean;
}

export interface RegisterPendingResponse {
  verificationRequired: true;
  email: string;
  purpose: 'register' | 'login_verify';
  expiresInSeconds: number;
  cooldownSeconds: number;
  message: string;
}

async function authFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError(
      `Cannot reach backend at ${API_BASE}. Please ensure the API server is running.`,
      0,
      'API_UNREACHABLE'
    );
  }
  const data = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
  if (!res.ok) {
    throw new ApiRequestError(data.message ?? `Request failed (${res.status})`, res.status, data.code);
  }
  return data as T;
}

export function registerApi(payload: { name: string; email: string; password: string }) {
  return authFetch<RegisterPendingResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function verifyEmailOtpApi(payload: { email: string; otp: string }) {
  return authFetch<AuthResponse>('/auth/verify-email-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function resendOtpApi(payload: {
  email: string;
  purpose: 'register' | 'login_verify' | 'password_reset';
}) {
  return authFetch<{
    ok: boolean;
    expiresInSeconds: number;
    cooldownSeconds: number;
    message: string;
  }>('/auth/resend-otp', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginApi(payload: { email: string; password: string }) {
  return authFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

let refreshInFlight: Promise<AuthResponse> | null = null;

export function refreshSessionApi() {
  if (refreshInFlight) {
    return refreshInFlight;
  }
  refreshInFlight = authFetch<AuthResponse>('/auth/refresh', {
    method: 'POST',
  }).finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
}

export function getMeApi(accessToken: string) {
  return authFetch<MeResponse>('/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

export function updateProfileApi(
  accessToken: string,
  payload: {
    name?: string;
    learningGoals?: string;
    theme?: 'dark' | 'light';
    preferredLanguage?: SupportedLanguageId;
  }
) {
  return authFetch<{ user: AuthUser; preferences: UserPreferences }>('/auth/profile', {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export function changePasswordApi(
  accessToken: string,
  payload: { currentPassword: string; newPassword: string }
) {
  return authFetch<{ ok: boolean; accessToken: string }>('/auth/change-password', {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(payload),
  });
}

export function getAuthCapabilitiesApi() {
  return authFetch<AuthCapabilities>('/auth/capabilities', { method: 'GET' });
}

export function forgotPasswordApi(email: string) {
  return authFetch<{
    ok: boolean;
    expiresInSeconds: number;
    cooldownSeconds: number;
    message: string;
  }>('/auth/forgot-password/request-otp', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function forgotVerifyOtpApi(payload: { email: string; otp: string }) {
  return authFetch<{ ok: boolean; resetToken: string; expiresInSeconds: number }>(
    '/auth/forgot-password/verify-otp',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export function forgotResetPasswordApi(payload: {
  email: string;
  resetToken: string;
  newPassword: string;
}) {
  return authFetch<{ ok: boolean; message: string }>('/auth/forgot-password/reset', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutApi() {
  return authFetch<{ ok: boolean }>('/auth/logout', { method: 'POST' });
}
