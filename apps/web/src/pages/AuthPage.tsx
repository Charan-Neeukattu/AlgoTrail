import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  LogIn,
  Moon,
  ShieldCheck,
  Sun,
  UserPlus,
} from 'lucide-react';
import { BRAND } from '@/config/brand';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { AuthIllustration } from '@/components/auth/AuthIllustration';
import { useAppStore } from '@/store/useAppStore';
import {
  forgotPasswordApi,
  forgotResetPasswordApi,
  forgotVerifyOtpApi,
  getAuthCapabilitiesApi,
  loginApi,
  registerApi,
  resendOtpApi,
  verifyEmailOtpApi,
} from '@/services/authApi';
import { ApiRequestError } from '@/services/executeApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth, theme, toggleTheme } = useAppStore();
  const [mode, setMode] = useState<
    'login' | 'register' | 'verify_email' | 'forgot_email' | 'forgot_otp' | 'forgot_new_password'
  >('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpPurpose, setOtpPurpose] = useState<'register' | 'login_verify'>('register');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [emailOtpEnabled, setEmailOtpEnabled] = useState(true);

  const fromState = (location.state as { from?: { pathname: string; search?: string } } | null)?.from;
  const redirectTo =
    fromState && fromState.pathname !== '/auth'
      ? `${fromState.pathname}${fromState.search ?? ''}`
      : '/';

  useEffect(() => {
    document.title = `Sign In — ${BRAND.name}`;
    getAuthCapabilitiesApi()
      .then((cap) => setEmailOtpEnabled(cap.emailOtpConfigured))
      .catch(() => setEmailOtpEnabled(false));
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => {
      setCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'login') {
        const res = await loginApi({ email, password });
        setAuth(res.user, res.accessToken);
        navigate(redirectTo, { replace: true });
        return;
      }

      if (mode === 'register') {
        const res = await registerApi({ name, email, password });
        setOtp('');
        setOtpPurpose(res.purpose);
        setCooldown(res.cooldownSeconds);
        setMode('verify_email');
        setInfo(res.message);
        return;
      }

      if (mode === 'verify_email') {
        const res = await verifyEmailOtpApi({ email, otp });
        setAuth(res.user, res.accessToken);
        navigate(redirectTo, { replace: true });
        return;
      }

      if (mode === 'forgot_email') {
        const res = await forgotPasswordApi(email);
        setOtp('');
        setCooldown(res.cooldownSeconds);
        setMode('forgot_otp');
        setInfo(res.message);
        return;
      }

      if (mode === 'forgot_otp') {
        const res = await forgotVerifyOtpApi({ email, otp });
        setResetToken(res.resetToken);
        setNewPassword('');
        setMode('forgot_new_password');
        setInfo('Recovery code verified. Choose a new password.');
        return;
      }

      if (mode === 'forgot_new_password') {
        const res = await forgotResetPasswordApi({ email, resetToken, newPassword });
        setMode('login');
        setPassword('');
        setResetToken('');
        setInfo(res.message);
      }
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === 'EMAIL_NOT_VERIFIED') {
        setOtp('');
        setOtpPurpose('login_verify');
        setCooldown(60);
        setMode('verify_email');
        setInfo(err.message);
        return;
      }
      setError(err instanceof ApiRequestError ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async (purpose: 'register' | 'login_verify' | 'password_reset') => {
    if (cooldown > 0 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await resendOtpApi({ email, purpose });
      setCooldown(res.cooldownSeconds);
      setInfo(res.message);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Could not resend verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-bg-primary text-text-primary">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-12">
        {/* Left column: Educational Showcase (desktop) */}
        <section
          aria-label="AlgoTrail platform overview"
          className="order-2 flex flex-col justify-between border-t border-border-subtle bg-bg-tertiary/55 px-5 py-8 sm:px-8 lg:order-1 lg:col-span-7 lg:border-r lg:border-t-0 lg:px-12 lg:py-10"
        >
          <div className="space-y-6">
            {/* Desktop Brand Header */}
            <div className="hidden items-center gap-3 lg:flex">
              <BrandLogo size="lg" />
              <div>
                <span className="text-xl font-bold tracking-tight text-text-primary">
                  {BRAND.name}
                </span>
                <p className="text-xs font-medium text-text-muted">{BRAND.tagline}</p>
              </div>
            </div>

            <div className="space-y-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl lg:text-[2rem] lg:leading-tight">
                {BRAND.tagline}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-text-secondary">
                {BRAND.description}
              </p>
            </div>

            {/* Full Interactive-Style Algorithm SVG on Desktop/Tablet, Compact on Mobile */}
            <div className="hidden sm:block">
              <AuthIllustration />
            </div>
            <div className="sm:hidden">
              <AuthIllustration compact />
            </div>
          </div>

          <div className="mt-6 grid gap-3 border-t border-border-subtle pt-5 text-xs text-text-secondary sm:grid-cols-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                1
              </span>
              <span>Interactive real-world problem scenes</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                2
              </span>
              <span>Step-by-step code &amp; variable dry runs</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                3
              </span>
              <span>407 verified problems across 17 topics</span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--accent-soft)] font-mono text-[11px] font-bold text-[var(--accent-primary)]">
                4
              </span>
              <span>LeetCode-style multi-language coding</span>
            </div>
          </div>
        </section>

        {/* Right column: Auth Form (prioritized first on mobile/tablet) */}
        <section className="order-1 flex flex-col justify-center px-4 py-8 sm:px-8 lg:order-2 lg:col-span-5 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 lg:hidden">
                <BrandLogo size="md" />
                <div>
                  <span className="text-lg font-bold tracking-tight text-text-primary">
                    {BRAND.name}
                  </span>
                  <p className="text-[11px] text-text-muted">DSA Learning Platform</p>
                </div>
              </div>
              <div className="ml-auto">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                  title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-subtle bg-bg-secondary px-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-border-strong hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                </button>
              </div>
            </div>

            <Card className="w-full p-6 shadow-sm sm:p-7">
              <div className="mb-5">
                <h2 className="text-xl font-bold tracking-tight text-text-primary">
                  {mode === 'login'
                    ? `Sign in to ${BRAND.name}`
                    : mode === 'register'
                      ? 'Create your student account'
                      : mode === 'verify_email'
                        ? 'Verify your email'
                        : 'Reset your password'}
                </h2>
                <p className="mt-1 text-xs text-text-muted">
                  {mode === 'verify_email'
                    ? `Enter the 6-digit code sent to ${email}`
                    : mode === 'forgot_otp'
                      ? `Enter the 6-digit recovery code sent to ${email}`
                      : mode === 'forgot_new_password'
                        ? 'Choose a strong password for your account.'
                        : 'Continue your structured DSA learning path.'}
                </p>
              </div>

            {(mode === 'login' || mode === 'register') && (
              <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg border border-border-subtle bg-bg-tertiary p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setInfo(null);
                  }}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    mode === 'login'
                      ? 'bg-bg-secondary text-text-primary shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                    setInfo(null);
                  }}
                  className={`rounded-md py-1.5 text-xs font-medium transition-colors ${
                    mode === 'register'
                      ? 'bg-bg-secondary text-text-primary shadow-sm'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  Register
                </button>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-lg border border-accent-rose/30 bg-accent-rose/10 p-3 text-xs text-accent-rose"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2 rounded-lg border border-[var(--accent-primary)]/30 bg-[var(--accent-soft)] p-3 text-xs text-[var(--accent-primary)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{info}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="mb-1 block text-xs font-medium text-text-secondary">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="h-9 w-full rounded-lg border border-border-strong bg-bg-secondary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  />
                </div>
              )}

              {(mode === 'login' || mode === 'register' || mode === 'forgot_email') && (
                <div>
                  <label htmlFor="auth-email" className="mb-1 block text-xs font-medium text-text-secondary">
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="h-9 w-full rounded-lg border border-border-strong bg-bg-secondary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  />
                </div>
              )}

              {(mode === 'login' || mode === 'register') && (
                <div>
                  <label htmlFor="auth-password" className="mb-1 block text-xs font-medium text-text-secondary">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'login' ? 'Enter your password' : 'At least 8 characters'}
                      className="h-9 w-full rounded-lg border border-border-strong bg-bg-secondary pl-3 pr-10 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {(mode === 'verify_email' || mode === 'forgot_otp') && (
                <div>
                  <label htmlFor="auth-otp" className="mb-1 block text-xs font-medium text-text-secondary">
                    6-Digit Verification Code
                  </label>
                  <input
                    id="auth-otp"
                    type="text"
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="h-10 w-full rounded-lg border border-border-strong bg-bg-secondary px-3 text-center font-mono text-lg tracking-[0.35em] text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                  />
                </div>
              )}

              {mode === 'forgot_new_password' && (
                <div>
                  <label htmlFor="auth-new-password" className="mb-1 block text-xs font-medium text-text-secondary">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-new-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="h-9 w-full rounded-lg border border-border-strong bg-bg-secondary pl-3 pr-10 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      title={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted transition-colors hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {mode === 'login' ? (
                  <LogIn className="h-4 w-4" />
                ) : mode === 'register' ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <KeyRound className="h-4 w-4" />
                )}
                <span>
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : mode === 'register'
                        ? 'Create Account & Send Code'
                        : mode === 'verify_email'
                          ? 'Verify & Sign In'
                          : mode === 'forgot_email'
                            ? 'Send Recovery Code'
                            : mode === 'forgot_otp'
                              ? 'Verify Recovery Code'
                              : 'Update Password'}
                </span>
              </Button>
            </form>

            {!emailOtpEnabled && (mode === 'register' || mode === 'forgot_email') && (
              <p className="mt-3 text-center text-[11px] text-accent-amber">
                Email OTP provider is not configured on the backend yet (RESEND_API_KEY / SMTP_*).
              </p>
            )}

            {(mode === 'verify_email' || mode === 'forgot_otp') && (
              <div className="mt-3 flex items-center justify-between text-xs">
                <button
                  type="button"
                  disabled={cooldown > 0 || loading}
                  onClick={() =>
                    handleResendOtp(mode === 'verify_email' ? otpPurpose : 'password_reset')
                  }
                  className="font-medium text-[var(--accent-primary)] hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-text-muted hover:text-text-primary hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            )}

            {mode === 'login' && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot_email');
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Forgot your password?
                </button>
              </div>
            )}

            {(mode === 'forgot_email' || mode === 'forgot_new_password') && (
              <div className="mt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                    setInfo(null);
                  }}
                  className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  Back to Sign In
                </button>
              </div>
            )}

            <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-border-subtle pt-4 text-[11px] text-text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>Protected with email OTP verification &amp; encrypted sessions</span>
            </div>
          </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
