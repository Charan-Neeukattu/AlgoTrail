import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { getAdminSystemHealthApi, type AdminSystemHealthResponse } from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

function statusBadgeVariant(status: string): 'emerald' | 'amber' | 'rose' | 'default' {
  if (status === 'operational') return 'emerald';
  if (status === 'degraded') return 'amber';
  if (status === 'unavailable') return 'rose';
  return 'default';
}

export function AdminHealthPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const [data, setData] = useState<AdminSystemHealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminSystemHealthApi(accessToken);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load system health.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <AdminLayout
      title="System Health"
      subtitle="Live service readiness, latency checks, request counts, and recent service errors."
      actions={
        <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Run Check
        </Button>
      }
    >
      {error && <Card className="p-3 text-xs text-accent-rose">{error}</Card>}

      {loading && !data ? (
        <Skeleton className="h-56 w-full" />
      ) : data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.services.map((svc) => (
              <Card key={svc.id} className="space-y-2 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {svc.status === 'operational' ? (
                      <CheckCircle2 className="h-4 w-4 text-accent-emerald" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-accent-amber" />
                    )}
                    <span className="text-sm font-semibold text-text-primary">{svc.name}</span>
                  </div>
                  <Badge variant={statusBadgeVariant(svc.status)}>
                    {svc.status.replace('_', ' ')}
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary">{svc.detail}</p>
                {svc.latencyMs != null && (
                  <p className="font-mono text-[11px] text-text-muted">
                    Latency: {svc.latencyMs} ms
                  </p>
                )}
              </Card>
            ))}
          </div>

          {/* Request Counts */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-text-muted">Execution Requests Today</p>
              <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                {data.usage.executionRequestsToday}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-text-muted">AI Requests Today</p>
              <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                {data.usage.aiRequestsToday}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-text-muted">Total Execution Events</p>
              <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                {data.usage.totalExecutionEvents}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-text-muted">Total AI Tutor Events</p>
              <p className="mt-1 font-mono text-xl font-bold text-text-primary">
                {data.usage.totalAiTutorEvents}
              </p>
            </Card>
          </div>

          {/* Recent Service Errors */}
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Activity className="h-4 w-4 text-accent-rose" />
              <h2 className="text-sm font-semibold text-text-primary">Recent Service Errors</h2>
            </div>
            {data.recentErrors.length === 0 ? (
              <p className="text-xs text-text-muted">No service errors recorded since API start.</p>
            ) : (
              <ul className="divide-y divide-border-subtle text-xs">
                {data.recentErrors.map((err) => (
                  <li key={err.id} className="flex items-start justify-between gap-3 py-2">
                    <div>
                      <Badge variant="rose">{err.service}</Badge>{' '}
                      <span className="ml-1 text-text-primary">{err.message}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-text-muted">
                      {new Date(err.timestamp).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      ) : null}
    </AdminLayout>
  );
}
