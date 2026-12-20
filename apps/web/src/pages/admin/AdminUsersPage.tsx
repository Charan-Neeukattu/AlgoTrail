import { useCallback, useEffect, useState } from 'react';
import { Eye, RefreshCw, ShieldAlert, UserCheck, UserX } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  getAdminUserDetailApi,
  getAdminUsersApi,
  updateAdminUserStatusApi,
  type AdminUserDetailResponse,
  type AdminUserRow,
  type AdminUsersResponse,
} from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function AdminUsersPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const currentUserId = useAppStore((s) => s.authUser?.id);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminUsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<AdminUserDetailResponse | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{
    user: AdminUserRow;
    nextStatus: 'active' | 'suspended';
  } | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminUsersApi(accessToken, {
        search,
        status: statusFilter,
        page,
        limit: 15,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, search, statusFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleInspect = async (userId: string) => {
    if (!accessToken) return;
    try {
      const res = await getAdminUserDetailApi(accessToken, userId);
      setDetail(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load user details.');
    }
  };

  const handleConfirmStatus = async () => {
    if (!accessToken || !confirmTarget) return;
    setSaving(true);
    try {
      await updateAdminUserStatusApi(accessToken, confirmTarget.user.id, {
        status: confirmTarget.nextStatus,
        reason: reason.trim() || undefined,
      });
      setConfirmTarget(null);
      setReason('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="User Management"
      subtitle="Search accounts, inspect learning statistics, and manage account status."
      actions={
        <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      }
    >
      {error && <Card className="p-3 text-xs text-accent-rose">{error}</Card>}

      {/* Filters */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-8 w-64 rounded-md border border-border-subtle bg-bg-primary px-3 text-xs text-text-primary"
          />
          <select
            aria-label="Filter by account status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
        <span className="text-xs text-text-muted">{data?.total ?? 0} total accounts</span>
      </Card>

      {/* Confirmation Dialog */}
      {confirmTarget && (
        <Card className="border-accent-amber/50 bg-bg-secondary p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-accent-amber" />
            <div className="flex-1 space-y-2">
              <p className="text-sm font-semibold text-text-primary">
                {confirmTarget.nextStatus === 'suspended' ? 'Suspend' : 'Reactivate'}{' '}
                {confirmTarget.user.name} ({confirmTarget.user.email})?
              </p>
              <p className="text-xs text-text-secondary">
                This action is recorded in the Admin Audit Log.
              </p>
              {confirmTarget.nextStatus === 'suspended' && (
                <input
                  type="text"
                  placeholder="Optional reason for suspension..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="h-8 w-full max-w-md rounded border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
                />
              )}
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() => void handleConfirmStatus()}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Confirm'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setConfirmTarget(null);
                    setReason('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* User Table */}
      <Card className="p-4">
        {loading && !data ? (
          <Skeleton className="h-56 w-full" />
        ) : !data || data.items.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-muted">No users match your filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="py-2 pr-3 font-medium">User</th>
                  <th className="py-2 pr-3 font-medium">Role</th>
                  <th className="py-2 pr-3 font-medium">Registered</th>
                  <th className="py-2 pr-3 font-medium">Last Active</th>
                  <th className="py-2 pr-3 font-medium text-right">Solved</th>
                  <th className="py-2 pr-3 font-medium text-right">Submissions</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((u) => {
                  const isSelf = u.id === currentUserId;
                  return (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3">
                        <div className="font-medium text-text-primary">{u.name}</div>
                        <div className="text-[11px] text-text-muted">{u.email}</div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <Badge variant={u.role === 'admin' ? 'blue' : 'default'}>{u.role}</Badge>
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-text-muted">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[11px] text-text-muted">
                        {new Date(u.lastActiveAt).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono">{u.problemsSolved}</td>
                      <td className="py-2.5 pr-3 text-right font-mono">{u.submissionCount}</td>
                      <td className="py-2.5 pr-3">
                        <Badge variant={u.status === 'active' ? 'emerald' : 'rose'}>
                          {u.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() => void handleInspect(u.id)}
                            aria-label={`Inspect ${u.name}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          {!isSelf && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 px-2 text-xs"
                              onClick={() =>
                                setConfirmTarget({
                                  user: u,
                                  nextStatus: u.status === 'active' ? 'suspended' : 'active',
                                })
                              }
                              aria-label={
                                u.status === 'active'
                                  ? `Suspend ${u.name}`
                                  : `Reactivate ${u.name}`
                              }
                            >
                              {u.status === 'active' ? (
                                <UserX className="h-3.5 w-3.5 text-accent-rose" />
                              ) : (
                                <UserCheck className="h-3.5 w-3.5 text-accent-emerald" />
                              )}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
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

      {/* Inspected User Learning Stats */}
      {detail && (
        <Card className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-text-primary">
                Learning Summary: {detail.user.name}
              </h2>
              <p className="text-xs text-text-muted">{detail.user.email}</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setDetail(null)}>
              Close
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-border-subtle p-3">
              <div className="text-[11px] text-text-muted">Solved</div>
              <div className="font-mono text-lg font-bold">{detail.stats.solvedCount}</div>
            </div>
            <div className="rounded-lg border border-border-subtle p-3">
              <div className="text-[11px] text-text-muted">Attempted</div>
              <div className="font-mono text-lg font-bold">{detail.stats.attemptedCount}</div>
            </div>
            <div className="rounded-lg border border-border-subtle p-3">
              <div className="text-[11px] text-text-muted">Revised</div>
              <div className="font-mono text-lg font-bold">{detail.stats.revisedCount}</div>
            </div>
            <div className="rounded-lg border border-border-subtle p-3">
              <div className="text-[11px] text-text-muted">Submissions</div>
              <div className="font-mono text-lg font-bold">{detail.stats.totalSubmissions}</div>
            </div>
          </div>
          {detail.recentSubmissions.length > 0 && (
            <div className="text-xs">
              <p className="mb-1.5 font-medium text-text-secondary">Recent Submissions</p>
              <ul className="divide-y divide-border-subtle">
                {detail.recentSubmissions.slice(0, 5).map((s) => (
                  <li key={s._id} className="flex items-center justify-between py-1.5">
                    <span>
                      {s.title} <span className="font-mono text-text-muted">({s.language})</span>
                    </span>
                    <Badge variant={s.verdict === 'Accepted' ? 'emerald' : 'default'}>
                      {s.verdict}
                    </Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </AdminLayout>
  );
}
