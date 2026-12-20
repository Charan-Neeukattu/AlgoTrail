import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bot,
  CheckCircle2,
  Code2,
  FileCode2,
  RefreshCw,
  Users,
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  getAdminOverviewApi,
  getAdminRecentActivityApi,
  type AdminOverviewResponse,
  type AdminRecentActivityResponse,
} from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';

type RangePreset = 'today' | '7d' | '30d' | 'custom';

function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  return `${diffHr}h ago`;
}

export function AdminOverviewPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const [range, setRange] = useState<RangePreset>('7d');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [recent, setRecent] = useState<AdminRecentActivityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const [ov, rec] = await Promise.all([
        getAdminOverviewApi(accessToken, {
          range,
          ...(range === 'custom' && fromDate && toDate ? { from: fromDate, to: toDate } : {}),
        }),
        getAdminRecentActivityApi(accessToken),
      ]);
      setOverview(ov);
      setRecent(rec);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, range, fromDate, toDate]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => {
      if (accessToken) {
        void getAdminRecentActivityApi(accessToken)
          .then(setRecent)
          .catch(() => {});
      }
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [load, accessToken]);

  const maxTrend = Math.max(1, ...(overview?.activityTrend.map((d) => d.total) ?? [1]));

  return (
    <AdminLayout
      title="Admin Overview"
      subtitle="Real-time database metrics, active presence, and platform usage."
      actions={
        <div className="flex flex-wrap items-center gap-1.5">
          {(['today', '7d', '30d', 'custom'] as RangePreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRange(preset)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition-colors',
                range === preset
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-border-subtle bg-bg-secondary text-text-secondary hover:text-text-primary'
              )}
            >
              {preset === '7d' ? 'Last 7d' : preset === '30d' ? 'Last 30d' : preset}
            </button>
          ))}
          {range === 'custom' && (
            <div className="flex items-center gap-1">
              <input
                type="date"
                aria-label="Custom start date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-xs text-text-primary"
              />
              <span className="text-xs text-text-muted">to</span>
              <input
                type="date"
                aria-label="Custom end date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-xs text-text-primary"
              />
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
          </Button>
        </div>
      }
    >
      {error && (
        <Card className="border-accent-rose/40 p-4 text-xs text-accent-rose">{error}</Card>
      )}

      {loading && !overview ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : overview ? (
        <>
          {/* KPI Grid */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>Registered Users</span>
                <Users className="h-4 w-4 text-[var(--accent-primary)]" />
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
                {overview.metrics.totalUsers}
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                +{overview.metrics.newRegistrationsToday} today · +{overview.metrics.newRegistrationsInRange} in range
              </p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>Active Users (DAU / WAU / MAU)</span>
                <Activity className="h-4 w-4 text-accent-emerald" />
              </div>
              <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                {overview.metrics.dau} / {overview.metrics.wau} / {overview.metrics.mau}
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                {overview.metrics.recentlyActiveUsers} recently active (last {overview.metrics.presenceThresholdMinutes} min)
              </p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>Submissions & Acceptance</span>
                <FileCode2 className="h-4 w-4 text-accent-blue" />
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
                {overview.metrics.totalSubmissions}{' '}
                <span className="text-xs font-normal text-text-muted">
                  ({overview.metrics.acceptanceRate}% AC)
                </span>
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                {overview.metrics.acceptedSubmissions} accepted in selected range
              </p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between text-xs text-text-muted">
                <span>Published & Completed</span>
                <CheckCircle2 className="h-4 w-4 text-accent-emerald" />
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-text-primary">
                {overview.metrics.totalPublishedProblems}
              </p>
              <p className="mt-1 text-[11px] text-text-muted">
                {overview.metrics.problemsCompleted} user-problem completions
              </p>
            </Card>
          </div>

          {/* Usage Row */}
          <div className="grid gap-3 sm:grid-cols-2">
            <Card className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-text-muted">Code Execution Usage (Range)</p>
                <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                  {overview.metrics.codeExecutionUsage}
                </p>
                <p className="text-[11px] text-text-muted">Run Code + Submit Solution events</p>
              </div>
              <Code2 className="h-5 w-5 text-accent-blue" />
            </Card>

            <Card className="flex items-center justify-between p-4">
              <div>
                <p className="text-xs text-text-muted">AI Tutor Requests (Range)</p>
                <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                  {overview.metrics.aiTutorUsage}
                </p>
                <p className="text-[11px] text-text-muted">Authenticated tutor interactions</p>
              </div>
              <Bot className="h-5 w-5 text-accent-violet" />
            </Card>
          </div>

          {/* Activity Trend Chart + Recently Active Presence */}
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="p-4 sm:p-5 lg:col-span-7">
              <h2 className="mb-3 text-sm font-semibold text-text-primary">
                Daily Activity Trend
              </h2>
              {overview.activityTrend.length === 0 ? (
                <p className="py-8 text-center text-xs text-text-muted">
                  No activity events recorded in this date range.
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="flex h-36 items-end gap-1.5 overflow-x-auto pt-4">
                    {overview.activityTrend.map((d) => {
                      const heightPct = Math.max(6, Math.round((d.total / maxTrend) * 100));
                      return (
                        <div
                          key={d.date}
                          className="flex min-w-[24px] flex-1 flex-col items-center gap-1"
                          title={`${d.date}: ${d.total} events (${d.submissions} submissions, ${d.completions} completions, ${d.aiTutor} AI)`}
                        >
                          <span className="font-mono text-[10px] text-text-muted">{d.total}</span>
                          <div
                            className="w-full max-w-[28px] rounded-t bg-[var(--accent-primary)] transition-all"
                            style={{ height: `${heightPct}%` }}
                          />
                          <span className="font-mono text-[9px] text-text-muted">
                            {d.date.slice(5)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>

            <Card className="p-4 sm:p-5 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-primary">
                  Recently Active (Last 5 Min)
                </h2>
                <Badge variant="emerald">{recent?.recentlyActiveUsers.length ?? 0}</Badge>
              </div>
              {!recent || recent.recentlyActiveUsers.length === 0 ? (
                <p className="py-6 text-center text-xs text-text-muted">
                  No users recorded a heartbeat in the last 5 minutes.
                </p>
              ) : (
                <ul className="divide-y divide-border-subtle">
                  {recent.recentlyActiveUsers.slice(0, 6).map((u) => (
                    <li
                      key={u.userId}
                      className="flex items-center justify-between gap-2 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-text-primary">{u.name}</p>
                        <p className="truncate font-mono text-[10px] text-text-muted">
                          {u.currentPath}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[10px] text-text-muted">
                        {formatTimeAgo(u.lastSeenAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Near-Real-Time Activity Stream */}
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-text-primary">
                Recent Platform Activity (Polled every 15s)
              </h2>
              <span className="text-[11px] text-text-muted">Latest 25 deduplicated events</span>
            </div>
            {!recent || recent.recentEvents.length === 0 ? (
              <p className="py-6 text-center text-xs text-text-muted">No recent events recorded.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border-subtle text-text-muted">
                      <th className="py-2 pr-3 font-medium">User</th>
                      <th className="py-2 pr-3 font-medium">Event</th>
                      <th className="py-2 pr-3 font-medium">Problem</th>
                      <th className="py-2 font-medium text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle">
                    {recent.recentEvents.slice(0, 12).map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-2 pr-3">
                          <span className="font-medium text-text-primary">{ev.userName}</span>
                        </td>
                        <td className="py-2 pr-3">
                          <Badge>{ev.eventType.replace(/_/g, ' ')}</Badge>
                        </td>
                        <td className="py-2 pr-3 text-text-secondary">{ev.problemTitle}</td>
                        <td className="py-2 text-right font-mono text-[11px] text-text-muted">
                          {formatTimeAgo(ev.occurredAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      ) : null}
    </AdminLayout>
  );
}
