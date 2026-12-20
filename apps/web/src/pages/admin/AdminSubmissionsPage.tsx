import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { LANGUAGE_LIST } from '@algovision/engine';
import { useAppStore } from '@/store/useAppStore';
import { getAdminSubmissionsApi, type AdminSubmissionsResponse } from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function AdminSubmissionsPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const [language, setLanguage] = useState('');
  const [verdict, setVerdict] = useState('');
  const [algorithmId, setAlgorithmId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<AdminSubmissionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminSubmissionsApi(accessToken, {
        language,
        verdict,
        algorithmId: algorithmId.trim(),
        from,
        to,
        page,
        limit: 20,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load submissions.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, language, verdict, algorithmId, from, to, page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminLayout
      title="Submission Monitoring"
      subtitle="Inspect verified Judge0 execution verdicts, languages, runtime, and memory."
      actions={
        <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      }
    >
      {error && <Card className="p-3 text-xs text-accent-rose">{error}</Card>}

      <Card className="flex flex-wrap items-center gap-2 p-4 text-xs">
        <select
          aria-label="Filter by language"
          value={language}
          onChange={(e) => {
            setLanguage(e.target.value);
            setPage(1);
          }}
          className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
        >
          <option value="">All Languages</option>
          {LANGUAGE_LIST.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by verdict"
          value={verdict}
          onChange={(e) => {
            setVerdict(e.target.value);
            setPage(1);
          }}
          className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
        >
          <option value="">All Verdicts</option>
          <option value="Accepted">Accepted</option>
          <option value="Wrong Answer">Wrong Answer</option>
          <option value="Compilation Error">Compilation Error</option>
          <option value="Runtime Error">Runtime Error</option>
          <option value="Time Limit Exceeded">Time Limit Exceeded</option>
        </select>

        <input
          type="text"
          placeholder="Problem ID (e.g. two-sum)"
          value={algorithmId}
          onChange={(e) => {
            setAlgorithmId(e.target.value);
            setPage(1);
          }}
          className="h-8 w-44 rounded-md border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
        />

        <input
          type="date"
          aria-label="From date"
          value={from}
          onChange={(e) => {
            setFrom(e.target.value);
            setPage(1);
          }}
          className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
        />
        <input
          type="date"
          aria-label="To date"
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setPage(1);
          }}
          className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
        />
      </Card>

      <Card className="p-4">
        {loading && !data ? (
          <Skeleton className="h-64 w-full" />
        ) : !data || data.items.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-muted">No submissions match your filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="py-2 pr-3 font-medium">User</th>
                  <th className="py-2 pr-3 font-medium">Problem</th>
                  <th className="py-2 pr-3 font-medium">Language</th>
                  <th className="py-2 pr-3 font-medium">Verdict</th>
                  <th className="py-2 pr-3 font-medium text-right">Cases</th>
                  <th className="py-2 pr-3 font-medium text-right">Runtime</th>
                  <th className="py-2 pr-3 font-medium text-right">Memory</th>
                  <th className="py-2 font-medium text-right">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((s) => (
                  <tr key={s.id}>
                    <td className="py-2 pr-3">
                      <div className="font-medium text-text-primary">{s.userName}</div>
                      <div className="text-[10px] text-text-muted">{s.userEmail}</div>
                    </td>
                    <td className="py-2 pr-3 font-medium text-text-primary">{s.problemTitle}</td>
                    <td className="py-2 pr-3 font-mono">{s.language}</td>
                    <td className="py-2 pr-3">
                      <Badge variant={s.verdict === 'Accepted' ? 'emerald' : 'default'}>
                        {s.verdict}
                      </Badge>
                    </td>
                    <td className="py-2 pr-3 text-right font-mono">
                      {s.passedCount}/{s.totalCount}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono">
                      {s.runtimeMs != null ? `${s.runtimeMs} ms` : '—'}
                    </td>
                    <td className="py-2 pr-3 text-right font-mono">
                      {s.memoryKb != null ? `${s.memoryKb} KB` : '—'}
                    </td>
                    <td className="py-2 text-right font-mono text-[11px] text-text-muted">
                      {new Date(s.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data && data.totalPages > 1 && (
          <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-3 text-xs">
            <span className="text-text-muted">
              Page {data.page} of {data.totalPages} ({data.total} total)
            </span>
            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </AdminLayout>
  );
}
