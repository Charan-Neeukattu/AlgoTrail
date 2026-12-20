import { useCallback, useEffect, useState } from 'react';
import { BarChart3, AlertTriangle, RefreshCw } from 'lucide-react';
import { TOPIC_METADATA } from '@algovision/engine';
import { useAppStore } from '@/store/useAppStore';
import {
  getAdminProblemAnalyticsApi,
  type AdminProblemAnalyticsResponse,
} from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge, difficultyVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function AdminAnalyticsPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [search, setSearch] = useState('');
  const [data, setData] = useState<AdminProblemAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminProblemAnalyticsApi(accessToken, { topic, difficulty, search });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, topic, difficulty, search]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminLayout
      title="Problem & Topic Analytics"
      subtitle="Aggregated engagement, acceptance rates, visualization usage, and topic performance."
      actions={
        <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      }
    >
      {error && <Card className="p-4 text-xs text-accent-rose">{error}</Card>}

      {loading && !data ? (
        <Skeleton className="h-64 w-full" />
      ) : data ? (
        <>
          {/* Highlights: Most Practiced & Low Acceptance */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-[var(--accent-primary)]" />
                <h2 className="text-sm font-semibold text-text-primary">Most Practiced Problems</h2>
              </div>
              {data.mostPracticed.length === 0 ? (
                <p className="text-xs text-text-muted">No problem practice activity recorded yet.</p>
              ) : (
                <ul className="divide-y divide-border-subtle text-xs">
                  {data.mostPracticed.map((p) => (
                    <li key={p.algorithmId} className="flex items-center justify-between py-2">
                      <span className="truncate font-medium text-text-primary">{p.title}</span>
                      <span className="shrink-0 font-mono text-[11px] text-text-muted">
                        {p.uniqueUsersOpened} users · {p.submissions} subs
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card className="p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-accent-amber" />
                <h2 className="text-sm font-semibold text-text-primary">
                  Low Acceptance Rate (&lt; 50%)
                </h2>
              </div>
              {data.lowAcceptance.length === 0 ? (
                <p className="text-xs text-text-muted">No problems currently below 50% acceptance.</p>
              ) : (
                <ul className="divide-y divide-border-subtle text-xs">
                  {data.lowAcceptance.map((p) => (
                    <li key={p.algorithmId} className="flex items-center justify-between py-2">
                      <span className="truncate font-medium text-text-primary">{p.title}</span>
                      <Badge variant="amber">{p.acceptanceRate ?? 0}% AC</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Topic-Level Analytics */}
          <Card className="p-4 sm:p-5">
            <h2 className="mb-3 text-sm font-semibold text-text-primary">Topic-Level Analytics</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border-subtle text-text-muted">
                    <th className="py-2 pr-3 font-medium">Topic</th>
                    <th className="py-2 pr-3 font-medium text-right">Published</th>
                    <th className="py-2 pr-3 font-medium text-right">Opens</th>
                    <th className="py-2 pr-3 font-medium text-right">Submissions</th>
                    <th className="py-2 font-medium text-right">Acceptance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {data.topicAnalytics.map((t) => (
                    <tr key={t.topicId}>
                      <td className="py-2 pr-3 font-medium text-text-primary">{t.label}</td>
                      <td className="py-2 pr-3 text-right font-mono">{t.publishedCount}/{t.problemCount}</td>
                      <td className="py-2 pr-3 text-right font-mono">{t.uniqueOpens}</td>
                      <td className="py-2 pr-3 text-right font-mono">{t.submissions}</td>
                      <td className="py-2 text-right font-mono">
                        {t.acceptanceRate != null ? `${t.acceptanceRate}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Per-Problem Analytics Table */}
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-text-primary">Per-Problem Breakdown</h2>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  placeholder="Filter problem..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
                />
                <select
                  aria-label="Filter by topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
                >
                  <option value="">All Topics</option>
                  {TOPIC_METADATA.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter by difficulty"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
                >
                  <option value="">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border-subtle text-text-muted">
                    <th className="py-2 pr-3 font-medium">Problem</th>
                    <th className="py-2 pr-3 font-medium">Difficulty</th>
                    <th className="py-2 pr-3 font-medium text-right">Opens</th>
                    <th className="py-2 pr-3 font-medium text-right">Attempts</th>
                    <th className="py-2 pr-3 font-medium text-right">Subs</th>
                    <th className="py-2 pr-3 font-medium text-right">AC Rate</th>
                    <th className="py-2 pr-3 font-medium text-right">Completion</th>
                    <th className="py-2 pr-3 font-medium text-right">Avg Attempts</th>
                    <th className="py-2 font-medium text-right">Viz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {data.items.slice(0, 40).map((row) => (
                    <tr key={row.algorithmId}>
                      <td className="py-2 pr-3">
                        <div className="font-medium text-text-primary">{row.title}</div>
                        <div className="text-[10px] text-text-muted">{row.topicLabel}</div>
                      </td>
                      <td className="py-2 pr-3">
                        <Badge variant={difficultyVariant(row.difficulty)}>{row.difficulty}</Badge>
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">{row.uniqueUsersOpened}</td>
                      <td className="py-2 pr-3 text-right font-mono">{row.attempts}</td>
                      <td className="py-2 pr-3 text-right font-mono">{row.submissions}</td>
                      <td className="py-2 pr-3 text-right font-mono">
                        {row.acceptanceRate != null ? `${row.acceptanceRate}%` : '—'}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">
                        {row.completionRate != null ? `${row.completionRate}%` : '—'}
                      </td>
                      <td className="py-2 pr-3 text-right font-mono">
                        {row.avgAttemptsBeforeAcceptance ?? '—'}
                      </td>
                      <td className="py-2 text-right font-mono">{row.visualizationUsage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : null}
    </AdminLayout>
  );
}
