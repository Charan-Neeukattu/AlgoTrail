import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Clock,
  Flame,
  ListChecks,
  RefreshCw,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ALGORITHM_CATALOG, getAlgorithmById, getVerificationStats } from '@algovision/engine';
import { useAppStore, type RevisionConfidence } from '@/store/useAppStore';
import {
  fetchDashboardApi,
  getBrowserTimeZone,
  removeBookmarkApi,
  removeRevisionApi,
  updateLearningPreferencesApi,
  upsertRevisionApi,
  type DashboardResponse,
} from '@/services/learningApi';
import { ActivityHeatmap } from '@/components/dashboard/ActivityHeatmap';
import { Card } from '@/components/ui/Card';
import { Badge, difficultyVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/cn';

function formatCompletionPct(done: number, total: number): string {
  if (total <= 0 || done <= 0) return '0%';
  const pct = (done / total) * 100;
  if (pct < 10) return `${pct.toFixed(1)}%`;
  return `${Math.round(pct)}%`;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function DashboardPage() {
  const { accessToken, authUser, toggleBookmark, removeFromRevision, updateRevisionConfidence } =
    useAppStore();

  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(5);

  // Revision queue filters
  const [revTopicFilter, setRevTopicFilter] = useState<string>('all');
  const [revDiffFilter, setRevDiffFilter] = useState<'all' | 'Easy' | 'Medium' | 'Hard'>('all');
  const [revStatusFilter, setRevStatusFilter] = useState<'all' | 'due' | 'upcoming' | 'reviewed'>(
    'all'
  );

  const loadDashboard = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchDashboardApi(accessToken, getBrowserTimeZone());
      setData(res);
      setGoalDraft(res.stats.weeklyGoal);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard, authUser?.id]);

  const publishedFallback = useMemo(
    () => ALGORITHM_CATALOG.find((a) => a.catalogStatus === 'Production ready') ?? ALGORITHM_CATALOG[0]!,
    []
  );

  const continueAlgo = useMemo(() => {
    const recentId = data?.recentlyStudied[0]?.algorithmId;
    if (!recentId) return null;
    return getAlgorithmById(recentId) ?? null;
  }, [data]);

  const starterAlgo = useMemo(() => {
    const recId = data?.recommendedNext[0]?.id;
    if (recId) return getAlgorithmById(recId) ?? publishedFallback;
    return publishedFallback;
  }, [data, publishedFallback]);

  const filteredRevision = useMemo(() => {
    if (!data) return [];
    return data.revisionQueue.filter((item) => {
      if (revTopicFilter !== 'all' && item.topic !== revTopicFilter) return false;
      if (revDiffFilter !== 'all' && item.difficulty !== revDiffFilter) return false;
      if (revStatusFilter === 'due' && !item.isDue) return false;
      if (revStatusFilter === 'upcoming' && item.isDue) return false;
      if (revStatusFilter === 'reviewed' && !item.lastReviewedAt) return false;
      return true;
    });
  }, [data, revTopicFilter, revDiffFilter, revStatusFilter]);

  const verStats = useMemo(() => getVerificationStats(), []);

  const revisionTopics = useMemo(() => {
    if (!data) return [];
    const seen = new Map<string, string>();
    for (const item of data.revisionQueue) {
      seen.set(item.topic, item.topicLabel);
    }
    return Array.from(seen.entries());
  }, [data]);

  const handleSaveGoal = async () => {
    if (!accessToken) return;
    const clamped = Math.max(1, Math.min(50, Math.round(goalDraft)));
    setEditingGoal(false);
    try {
      await updateLearningPreferencesApi(accessToken, {
        weeklyGoal: clamped,
        timezone: getBrowserTimeZone(),
      });
      await loadDashboard();
    } catch {
      // ignore transient error
    }
  };

  const handleRemoveBookmark = async (algorithmId: string) => {
    if (!accessToken) return;
    toggleBookmark(algorithmId);
    setData((prev) =>
      prev ? { ...prev, bookmarks: prev.bookmarks.filter((b) => b.algorithmId !== algorithmId) } : prev
    );
    try {
      await removeBookmarkApi(accessToken, algorithmId);
    } catch {
      await loadDashboard();
    }
  };

  const handleUpdateRevisionConfidence = async (
    algorithmId: string,
    confidence: RevisionConfidence,
    notes: string
  ) => {
    if (!accessToken) return;
    updateRevisionConfidence(algorithmId, confidence);
    try {
      await upsertRevisionApi(accessToken, {
        algorithmId,
        confidence,
        notes,
        markReviewed: true,
      });
      await loadDashboard();
    } catch {
      await loadDashboard();
    }
  };

  const handleRemoveRevision = async (algorithmId: string) => {
    if (!accessToken) return;
    removeFromRevision(algorithmId);
    setData((prev) =>
      prev
        ? {
            ...prev,
            revisionQueue: prev.revisionQueue.filter((r) => r.algorithmId !== algorithmId),
          }
        : prev
    );
    try {
      await removeRevisionApi(accessToken, algorithmId);
    } catch {
      await loadDashboard();
    }
  };

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-7 sm:px-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <Card className="space-y-3 p-6">
          <p className="text-sm font-medium text-accent-rose">
            {error ?? 'Unable to load learning dashboard.'}
          </p>
          <Button size="sm" onClick={() => void loadDashboard()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  const stats = data.stats;
  const solvedPct = formatCompletionPct(stats.solvedCount, stats.totalPublished);
  const solvedWidth =
    stats.totalPublished > 0
      ? Math.min(100, (stats.solvedCount / stats.totalPublished) * 100)
      : 0;
  const weeklyWidth =
    stats.weeklyGoal > 0 ? Math.min(100, (stats.weeklyCompleted / stats.weeklyGoal) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-text-primary">My Learning</h1>
          <p className="mt-0.5 text-xs text-text-secondary">
            Synced with your account ({authUser?.email}) · {verStats.fullyVerified} fully verified /{' '}
            {verStats.partiallySupported} partially supported ({verStats.totalCatalog} catalog).
          </p>
        </div>

        <Button variant="ghost" size="sm" onClick={() => void loadDashboard()} disabled={loading}>
          <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
          Refresh
        </Button>
      </div>

      {/* Compact 5-KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-3.5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Problems Solved</span>
            <CheckCircle2 className="h-4 w-4 text-accent-emerald" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-text-primary">
            {stats.solvedCount}{' '}
            <span className="text-xs font-normal text-text-muted">
              / {stats.totalPublished} ({solvedPct})
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg-tertiary">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${solvedWidth}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-text-muted">
            {stats.acceptedCount} accepted · {stats.manuallyCompletedCount} manual
          </p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Attempted</span>
            <TrendingUp className="h-4 w-4 text-accent-blue" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-text-primary">
            {stats.attemptedCount}
          </p>
          <p className="mt-1.5 text-[11px] text-text-muted">
            {stats.viewedCount} viewed · {stats.revisedCount} revised
          </p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Current Streak</span>
            <Flame className="h-4 w-4 text-accent-amber" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-text-primary">
            {stats.currentStreak} {stats.currentStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1.5 text-[11px] text-text-muted">{stats.activeDays} total active days</p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Longest Streak</span>
            <Flame className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          <p className="mt-1 font-mono text-xl font-bold text-text-primary">
            {stats.longestStreak} {stats.longestStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1.5 text-[11px] text-text-muted">
            {stats.dueRevisionCount} due for revision
          </p>
        </Card>

        <Card className="p-3.5">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span>Weekly Goal</span>
            <Target className="h-4 w-4 text-[var(--accent-primary)]" />
          </div>
          {editingGoal ? (
            <div className="mt-1.5 flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={50}
                value={goalDraft}
                onChange={(e) => setGoalDraft(Number(e.target.value))}
                aria-label="Weekly activity goal"
                className="h-7 w-16 rounded border border-border-subtle bg-bg-primary px-2 font-mono text-xs text-text-primary"
              />
              <Button size="sm" className="h-7 px-2 text-xs" onClick={() => void handleSaveGoal()}>
                Save
              </Button>
            </div>
          ) : (
            <div className="mt-1 flex items-baseline justify-between gap-2">
              <p className="font-mono text-xl font-bold text-text-primary">
                {stats.weeklyCompleted}{' '}
                <span className="text-xs font-normal text-text-muted">/ {stats.weeklyGoal}</span>
              </p>
              <button
                type="button"
                onClick={() => setEditingGoal(true)}
                className="text-[11px] font-medium text-[var(--accent-primary)] hover:underline"
              >
                Edit
              </button>
            </div>
          )}
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-bg-tertiary">
            <div
              className="h-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${weeklyWidth}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-text-muted">Meaningful actions this week</p>
        </Card>
      </div>

      {/* GitHub-Inspired Activity Heatmap */}
      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-text-primary">Learning Activity</h2>
        </div>
        <ActivityHeatmap activity={data!.activityHeatmap} timezone={data!.timezone} />
      </Card>

      {/* Topic Completion + Continue Learning / Recent Submissions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-4 sm:p-5 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-primary">
              Topic Completion ({stats.totalPublished} Published)
            </h2>
            <Link to="/library" className="text-xs font-medium text-[var(--accent-primary)] hover:underline">
              Open Practice Sheet →
            </Link>
          </div>
          <div className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {data!.topicCompletion.map((topic) => {
              const pctLabel = formatCompletionPct(topic.solved, topic.total);
              const barPct = topic.total > 0 ? Math.min(100, (topic.solved / topic.total) * 100) : 0;
              return (
                <div key={topic.topicId} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-medium text-text-primary">{topic.label}</span>
                    <span className="ml-2 shrink-0 font-mono text-[11px] text-text-muted">
                      {topic.solved}/{topic.total} ({pctLabel})
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-tertiary">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-5 lg:col-span-5">
          {/* Continue Learning or Start Your Learning Journey */}
          {continueAlgo ? (
            <Card className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="blue">Continue Learning</Badge>
                <Badge variant={difficultyVariant(continueAlgo.difficulty)}>
                  {continueAlgo.difficulty}
                </Badge>
              </div>
              <h2 className="mt-2.5 text-base font-bold text-text-primary">{continueAlgo.title}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                {continueAlgo.shortDescription}
              </p>
              <div className="mt-4">
                <Link to={`/workspace/${continueAlgo.id}`}>
                  <Button className="w-full" size="sm">
                    Resume in Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <Badge variant="emerald">Start Your Learning Journey</Badge>
                <Badge variant={difficultyVariant(starterAlgo.difficulty)}>
                  {starterAlgo.difficulty}
                </Badge>
              </div>
              <h2 className="mt-2.5 text-base font-bold text-text-primary">{starterAlgo.title}</h2>
              <p className="mt-1 line-clamp-2 text-xs text-text-secondary">
                {starterAlgo.shortDescription}
              </p>
              <div className="mt-4">
                <Link to={`/workspace/${starterAlgo.id}`}>
                  <Button className="w-full" size="sm">
                    Start First Problem
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </Card>
          )}

          {/* Recent Submissions */}
          <Card className="p-4 sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-[var(--accent-primary)]" />
              <h2 className="text-sm font-semibold text-text-primary">Recent Submissions</h2>
            </div>
            {data!.recentSubmissions.length === 0 ? (
              <p className="text-xs text-text-muted">
                No code submissions yet. Submit a solution in Practice to track verdicts here.
              </p>
            ) : (
              <ul className="divide-y divide-border-subtle">
                {data!.recentSubmissions.slice(0, 6).map((sub, idx) => (
                  <li
                    key={sub._id ?? `${sub.algorithmId}-${idx}`}
                    className="flex items-center justify-between gap-2 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/workspace/${sub.algorithmId}`}
                        className="block truncate font-medium text-text-primary hover:text-[var(--accent-primary)]"
                      >
                        {sub.title}
                      </Link>
                      <span className="font-mono text-[10px] text-text-muted">
                        {sub.language} · {sub.passedCount}/{sub.totalCount} passed ·{' '}
                        {formatShortDate(sub.createdAt)}
                      </span>
                    </div>
                    <Badge variant={sub.verdict === 'Accepted' ? 'emerald' : 'default'}>
                      {sub.verdict}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Revision Queue (with filters) + Bookmarks */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-4 sm:p-5 lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-accent-emerald" />
              <h2 className="text-sm font-semibold text-text-primary">
                Revision Queue ({filteredRevision.length})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <select
                aria-label="Filter revision by topic"
                value={revTopicFilter}
                onChange={(e) => setRevTopicFilter(e.target.value)}
                className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-xs text-text-primary"
              >
                <option value="all">All Topics</option>
                {revisionTopics.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter revision by difficulty"
                value={revDiffFilter}
                onChange={(e) =>
                  setRevDiffFilter(e.target.value as 'all' | 'Easy' | 'Medium' | 'Hard')
                }
                className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-xs text-text-primary"
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                aria-label="Filter revision by status"
                value={revStatusFilter}
                onChange={(e) =>
                  setRevStatusFilter(e.target.value as 'all' | 'due' | 'upcoming' | 'reviewed')
                }
                className="h-7 rounded border border-border-subtle bg-bg-secondary px-2 text-xs text-text-primary"
              >
                <option value="all">All Statuses</option>
                <option value="due">Due Now</option>
                <option value="upcoming">Upcoming</option>
                <option value="reviewed">Reviewed</option>
              </select>
            </div>
          </div>

          {filteredRevision.length === 0 ? (
            <p className="py-4 text-xs text-text-muted">
              {data!.revisionQueue.length === 0
                ? 'No problems in your revision queue yet. Add problems from the DSA Sheet or Stage 6 (Revision).'
                : 'No revision items match the selected filters.'}
            </p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {filteredRevision.map((item) => (
                <li
                  key={item.algorithmId}
                  className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/workspace/${item.algorithmId}`}
                        className="truncate text-sm font-medium text-text-primary hover:text-[var(--accent-primary)]"
                      >
                        {item.title}
                      </Link>
                      <Badge variant={difficultyVariant(item.difficulty)}>{item.difficulty}</Badge>
                      <Badge variant={item.isDue ? 'amber' : 'default'}>
                        {item.isDue ? 'Due now' : `Due ${formatShortDate(item.dueDate)}`}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-text-muted">
                      {item.topicLabel}
                      {item.notes ? ` · "${item.notes}"` : ''}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <select
                      aria-label={`Confidence for ${item.title}`}
                      value={item.confidence}
                      onChange={(e) =>
                        void handleUpdateRevisionConfidence(
                          item.algorithmId,
                          e.target.value as RevisionConfidence,
                          item.notes
                        )
                      }
                      className="h-7 rounded border border-border-subtle bg-bg-secondary px-1.5 text-[11px] text-text-primary"
                    >
                      <option value="low">Low (1d)</option>
                      <option value="medium">Med (3d)</option>
                      <option value="high">High (7d)</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => void handleRemoveRevision(item.algorithmId)}
                      aria-label={`Remove ${item.title} from revision`}
                      className="rounded p-1 text-text-muted hover:text-accent-rose"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Bookmarked Problems */}
        <Card className="p-4 sm:p-5 lg:col-span-4">
          <div className="mb-3 flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-accent-violet" />
            <h2 className="text-sm font-semibold text-text-primary">
              Bookmarked ({data!.bookmarks.length})
            </h2>
          </div>
          {data!.bookmarks.length === 0 ? (
            <p className="text-xs text-text-muted">
              Bookmark problems from the Practice Sheet or Workspace.
            </p>
          ) : (
            <ul className="divide-y divide-border-subtle">
              {data!.bookmarks.slice(0, 8).map((b) => (
                <li key={b.algorithmId} className="flex items-center justify-between gap-2 py-2 text-xs">
                  <div className="min-w-0">
                    <Link
                      to={`/workspace/${b.algorithmId}`}
                      className="block truncate font-medium text-text-primary hover:text-[var(--accent-primary)]"
                    >
                      {b.title}
                    </Link>
                    <span className="text-[10px] text-text-muted">{b.topicLabel}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemoveBookmark(b.algorithmId)}
                    aria-label={`Remove ${b.title} bookmark`}
                    className="shrink-0 text-text-muted hover:text-accent-rose"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
