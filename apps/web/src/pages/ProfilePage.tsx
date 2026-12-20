import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Code2,
  Flame,
  KeyRound,
  LogOut,
  Mail,
  Moon,
  Save,
  Sun,
  Target,
  Trophy,
} from 'lucide-react';
import { LANGUAGE_LIST, type SupportedLanguageId } from '@algovision/engine';
import { useAppStore } from '@/store/useAppStore';
import {
  changePasswordApi,
  getMeApi,
  logoutApi,
  updateProfileApi,
  type UserProfileStats,
} from '@/services/authApi';
import { ApiRequestError } from '@/services/executeApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ''}${parts[parts.length - 1]![0] ?? ''}`.toUpperCase();
}

export function ProfilePage() {
  const navigate = useNavigate();
  const {
    authUser,
    accessToken,
    theme,
    setTheme,
    highContrast,
    toggleHighContrast,
    completedIds,
    setAuth,
    updateAuthUser,
    clearAuth,
  } = useAppStore();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserProfileStats>({
    problemsSolved: completedIds.length,
    currentStreak: 0,
    longestStreak: 0,
  });

  const [name, setName] = useState(authUser?.name ?? '');
  const [learningGoals, setLearningGoals] = useState(authUser?.learningGoals ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState<SupportedLanguageId>('cpp');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    let active = true;
    getMeApi(accessToken)
      .then((res) => {
        if (!active) return;
        updateAuthUser(res.user);
        setName(res.user.name);
        setLearningGoals(res.user.learningGoals ?? '');
        setPreferredLanguage(res.preferences.preferredLanguage ?? 'cpp');
        setStats({
          problemsSolved: Math.max(res.stats.problemsSolved, completedIds.length),
          currentStreak: res.stats.currentStreak,
          longestStreak: res.stats.longestStreak,
        });
      })
      .catch(() => {
        // Keep current store user if transient fetch error occurs
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessToken]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      const res = await updateProfileApi(accessToken, {
        name,
        learningGoals,
        preferredLanguage,
        theme,
      });
      updateAuthUser(res.user);
      setProfileMsg({ type: 'ok', text: 'Profile and preferences saved.' });
    } catch (err) {
      setProfileMsg({
        type: 'err',
        text: err instanceof ApiRequestError ? err.message : 'Failed to update profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleThemeToggle = async (nextTheme: 'dark' | 'light') => {
    setTheme(nextTheme);
    if (!accessToken) return;
    try {
      await updateProfileApi(accessToken, { theme: nextTheme });
    } catch {
      // Local theme already updated
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    setSavingPassword(true);
    setPasswordMsg(null);
    try {
      const res = await changePasswordApi(accessToken, { currentPassword, newPassword });
      if (authUser && res.accessToken) {
        setAuth(authUser, res.accessToken);
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMsg({ type: 'ok', text: 'Password updated and active session rotated.' });
    } catch (err) {
      setPasswordMsg({
        type: 'err',
        text: err instanceof ApiRequestError ? err.message : 'Failed to update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // Continue local logout cleanup
    }
    clearAuth();
    navigate('/auth', { replace: true });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-32 w-full" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!authUser) return null;

  const createdLabel = authUser.createdAt
    ? new Date(authUser.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'Active Account';

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header Card */}
      <Card className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-blue via-accent-violet to-accent-cyan text-xl font-bold text-white"
          >
            {getInitials(authUser.name)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-text-primary">{authUser.name}</h1>
              <Badge variant="blue" className="capitalize">
                {authUser.role}
              </Badge>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
              <span className="inline-flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" />
                {authUser.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Joined {createdLabel}
              </span>
            </div>
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={handleLogout} data-testid="profile-logout-btn">
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </Card>

      {/* Progress & Streak Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Problems Solved</span>
            <Trophy className="h-4 w-4 text-accent-emerald" />
          </div>
          <div className="mt-2 text-2xl font-bold text-text-primary">{stats.problemsSolved}</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-accent-amber" />
          </div>
          <div className="mt-2 text-2xl font-bold text-text-primary">
            {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Longest Streak</span>
            <Target className="h-4 w-4 text-accent-cyan" />
          </div>
          <div className="mt-2 text-2xl font-bold text-text-primary">
            {stats.longestStreak} {stats.longestStreak === 1 ? 'day' : 'days'}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Edit Profile & Learning Preferences */}
        <Card className="p-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-text-primary">
            <Code2 className="h-4 w-4 text-accent-blue" />
            Edit Profile & Learning Preferences
          </h2>

          {profileMsg && (
            <div
              role="status"
              className={`mb-3 flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                profileMsg.type === 'ok'
                  ? 'border-accent-emerald/40 bg-accent-emerald/10 text-accent-emerald'
                  : 'border-accent-rose/40 bg-accent-rose/10 text-accent-rose'
              }`}
            >
              {profileMsg.type === 'ok' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{profileMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-3">
            <div>
              <label htmlFor="profile-name" className="mb-1 block text-xs font-medium text-text-secondary">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-9 w-full rounded-lg border border-border-strong bg-bg-primary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
              />
            </div>

            <div>
              <label htmlFor="profile-lang" className="mb-1 block text-xs font-medium text-text-secondary">
                Preferred Programming Language
              </label>
              <select
                id="profile-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as SupportedLanguageId)}
                className="h-9 w-full rounded-lg border border-border-strong bg-bg-primary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
              >
                {LANGUAGE_LIST.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.runtimeVersion})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="profile-goals" className="mb-1 block text-xs font-medium text-text-secondary">
                Learning Goals
              </label>
              <textarea
                id="profile-goals"
                rows={3}
                maxLength={500}
                value={learningGoals}
                onChange={(e) => setLearningGoals(e.target.value)}
                placeholder="e.g., Master Binary Search on Answers & Dynamic Programming for upcoming interviews"
                className="w-full rounded-lg border border-border-strong bg-bg-primary p-2.5 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
              />
            </div>

            <Button type="submit" disabled={savingProfile} className="w-full">
              <Save className="h-4 w-4" />
              <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
            </Button>
          </form>
        </Card>

        {/* Security & Appearance */}
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-text-primary">
              <KeyRound className="h-4 w-4 text-accent-violet" />
              Change Password
            </h2>

            {passwordMsg && (
              <div
                role="status"
                className={`mb-3 flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                  passwordMsg.type === 'ok'
                    ? 'border-accent-emerald/40 bg-accent-emerald/10 text-accent-emerald'
                    : 'border-accent-rose/40 bg-accent-rose/10 text-accent-rose'
                }`}
              >
                {passwordMsg.type === 'ok' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{passwordMsg.text}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label htmlFor="cur-pw" className="mb-1 block text-xs font-medium text-text-secondary">
                  Current Password
                </label>
                <input
                  id="cur-pw"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border-strong bg-bg-primary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                />
              </div>
              <div>
                <label htmlFor="new-pw" className="mb-1 block text-xs font-medium text-text-secondary">
                  New Password
                </label>
                <input
                  id="new-pw"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border-strong bg-bg-primary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                />
              </div>
              <div>
                <label htmlFor="confirm-pw" className="mb-1 block text-xs font-medium text-text-secondary">
                  Confirm New Password
                </label>
                <input
                  id="confirm-pw"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border-strong bg-bg-primary px-3 text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                />
              </div>
              <Button type="submit" variant="secondary" disabled={savingPassword} className="w-full">
                {savingPassword ? 'Updating...' : 'Update Password'}
              </Button>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-base font-semibold text-text-primary">Theme Preferences</h2>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={theme === 'dark' ? 'primary' : 'outline'}
                  onClick={() => void handleThemeToggle('dark')}
                >
                  <Moon className="h-3.5 w-3.5" />
                  Dark
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={theme === 'light' ? 'primary' : 'outline'}
                  onClick={() => void handleThemeToggle('light')}
                >
                  <Sun className="h-3.5 w-3.5" />
                  Light
                </Button>
              </div>
              <Button
                type="button"
                size="sm"
                variant={highContrast ? 'secondary' : 'ghost'}
                onClick={toggleHighContrast}
              >
                {highContrast ? 'High Contrast: On' : 'High Contrast: Off'}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
