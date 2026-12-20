import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getAdminAuditLogsApi, type AdminAuditLogsResponse } from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function AdminAuditLogsPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminAuditLogsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminAuditLogsApi(accessToken, {
        action: actionFilter,
        page,
        limit: 20,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, actionFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminLayout
      title="Admin Audit Logs"
      subtitle="Immutable trail of administrative actions across accounts and problem content."
      actions={
        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by audit action"
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-md border border-border-subtle bg-bg-secondary px-2 text-xs text-text-primary"
          >
            <option value="">All Actions</option>
            <option value="promote_admin">Promote Admin</option>
            <option value="suspend_user">Suspend User</option>
            <option value="reactivate_user">Reactivate User</option>
            <option value="edit_problem_content">Edit Problem</option>
            <option value="unpublish_problem">Unpublish Problem</option>
            <option value="publish_problem">Publish Problem</option>
          </select>
          <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      }
    >
      {error && <Card className="p-3 text-xs text-accent-rose">{error}</Card>}

      <Card className="p-4">
        {loading && !data ? (
          <Skeleton className="h-56 w-full" />
        ) : !data || data.items.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-muted">No audit log entries found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="py-2 pr-3 font-medium">Actor</th>
                  <th className="py-2 pr-3 font-medium">Action</th>
                  <th className="py-2 pr-3 font-medium">Target</th>
                  <th className="py-2 pr-3 font-medium">Details</th>
                  <th className="py-2 font-medium text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2 pr-3 font-medium text-text-primary">{log.actorEmail}</td>
                    <td className="py-2 pr-3">
                      <Badge>{log.action.replace(/_/g, ' ')}</Badge>
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px] text-text-secondary">
                      {log.targetType}:{log.targetId}
                    </td>
                    <td className="py-2 pr-3 text-text-secondary">{log.details}</td>
                    <td className="py-2 text-right font-mono text-[11px] text-text-muted">
                      {new Date(log.createdAt).toLocaleString()}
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
              Page {data.page} of {data.totalPages}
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
