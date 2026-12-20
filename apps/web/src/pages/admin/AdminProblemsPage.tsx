import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, EyeOff, Globe, RefreshCw } from 'lucide-react';
import { TOPIC_METADATA } from '@algovision/engine';
import { useAppStore } from '@/store/useAppStore';
import {
  getAdminProblemsApi,
  updateAdminProblemApi,
  type AdminProblemsResponse,
} from '@/services/adminApi';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Card } from '@/components/ui/Card';
import { Badge, difficultyVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';

export function AdminProblemsPage() {
  const accessToken = useAppStore((s) => s.accessToken);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<AdminProblemsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState<AdminProblemsResponse['items'][number] | null>(null);
  const [titleDraft, setTitleDraft] = useState('');
  const [shortDraft, setShortDraft] = useState('');
  const [stmtDraft, setStmtDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getAdminProblemsApi(accessToken, {
        search,
        topic,
        status: statusFilter,
        page,
        limit: 20,
      });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load problems.');
    } finally {
      setLoading(false);
    }
  }, [accessToken, search, topic, statusFilter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleTogglePublish = async (
    item: AdminProblemsResponse['items'][number]
  ) => {
    if (!accessToken) return;
    setSaving(true);
    try {
      await updateAdminProblemApi(accessToken, item.algorithmId, {
        publishedOverride: !item.published,
      });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update publication status.');
    } finally {
      setSaving(false);
    }
  };

  const openEditor = (item: AdminProblemsResponse['items'][number]) => {
    setEditing(item);
    setTitleDraft(item.title);
    setShortDraft(item.shortDescription);
    setStmtDraft(item.problemStatement);
  };

  const handleSaveEdit = async () => {
    if (!accessToken || !editing) return;
    setSaving(true);
    try {
      await updateAdminProblemApi(accessToken, editing.algorithmId, {
        titleOverride: titleDraft.trim(),
        shortDescriptionOverride: shortDraft.trim(),
        problemStatementOverride: stmtDraft.trim(),
      });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save educational content.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Problem Content Management"
      subtitle="Inspect verification status, edit plain-text educational content, and publish or unpublish problems."
      actions={
        <Button variant="ghost" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </Button>
      }
    >
      {error && <Card className="p-3 text-xs text-accent-rose">{error}</Card>}

      {/* Filters */}
      <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search by title or ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-8 w-56 rounded-md border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
          />
          <select
            aria-label="Filter by topic"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setPage(1);
            }}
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
            aria-label="Filter by publication status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-8 rounded-md border border-border-subtle bg-bg-primary px-2 text-xs text-text-primary"
          >
            <option value="">All States</option>
            <option value="published">Published</option>
            <option value="unpublished">Unpublished</option>
          </select>
        </div>
        <span className="text-xs text-text-muted">{data?.total ?? 0} matching problems</span>
      </Card>

      {/* Content Editor */}
      {editing && (
        <Card className="space-y-3 border-[var(--accent-primary)]/40 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">
              Edit Educational Content: <code className="font-mono">{editing.algorithmId}</code>
            </h2>
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
          <div className="space-y-2.5 text-xs">
            <div>
              <label className="mb-1 block font-medium text-text-secondary">Title</label>
              <input
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="h-8 w-full rounded border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-text-secondary">Short Description</label>
              <input
                type="text"
                value={shortDraft}
                onChange={(e) => setShortDraft(e.target.value)}
                className="h-8 w-full rounded border border-border-subtle bg-bg-primary px-2.5 text-xs text-text-primary"
              />
            </div>
            <div>
              <label className="mb-1 block font-medium text-text-secondary">Problem Statement</label>
              <textarea
                rows={4}
                value={stmtDraft}
                onChange={(e) => setStmtDraft(e.target.value)}
                className="w-full rounded border border-border-subtle bg-bg-primary p-2.5 text-xs text-text-primary"
              />
            </div>
            <Button size="sm" onClick={() => void handleSaveEdit()} disabled={saving}>
              {saving ? 'Saving...' : 'Save Content Override'}
            </Button>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card className="p-4">
        {loading && !data ? (
          <Skeleton className="h-64 w-full" />
        ) : !data || data.items.length === 0 ? (
          <p className="py-8 text-center text-xs text-text-muted">No problems match your filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-text-muted">
                  <th className="py-2 pr-3 font-medium">Problem</th>
                  <th className="py-2 pr-3 font-medium">Topic</th>
                  <th className="py-2 pr-3 font-medium">Difficulty</th>
                  <th className="py-2 pr-3 font-medium">Catalog</th>
                  <th className="py-2 pr-3 font-medium">State</th>
                  <th className="py-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {data.items.map((item) => (
                  <tr key={item.algorithmId}>
                    <td className="py-2.5 pr-3">
                      <div className="font-medium text-text-primary">{item.title}</div>
                      <div className="font-mono text-[10px] text-text-muted">
                        {item.algorithmId}
                      </div>
                    </td>
                    <td className="py-2.5 pr-3 text-text-secondary">{item.topicLabel}</td>
                    <td className="py-2.5 pr-3">
                      <Badge variant={difficultyVariant(item.difficulty)}>{item.difficulty}</Badge>
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge>{item.catalogStatus}</Badge>
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge variant={item.published ? 'emerald' : 'amber'}>
                        {item.published ? 'Published' : 'Unpublished'}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link to={`/workspace/${item.algorithmId}`} title="Preview problem">
                          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs"
                          onClick={() => openEditor(item)}
                          aria-label={`Edit ${item.title}`}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2 text-xs"
                          disabled={saving}
                          onClick={() => void handleTogglePublish(item)}
                          aria-label={
                            item.published ? `Unpublish ${item.title}` : `Publish ${item.title}`
                          }
                          title={item.published ? 'Unpublish problem' : 'Republish problem'}
                        >
                          {item.published ? (
                            <EyeOff className="h-3.5 w-3.5 text-accent-amber" />
                          ) : (
                            <Globe className="h-3.5 w-3.5 text-accent-emerald" />
                          )}
                        </Button>
                      </div>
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
