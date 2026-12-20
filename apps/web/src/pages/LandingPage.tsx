import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Play,
  RotateCcw,
  Target,
} from 'lucide-react';
import {
  ALGORITHM_CATALOG,
  CURRICULUM_TOPICS,
  getAlgorithmById,
  getCurriculumRoadmap,
  getCurriculumStats,
} from '@algovision/engine';
import { BRAND } from '@/config/brand';
import { calculateStreak, useAppStore } from '@/store/useAppStore';
import { fetchDashboardApi, getBrowserTimeZone } from '@/services/learningApi';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge, difficultyVariant } from '@/components/ui/Badge';

const WEEKLY_GOAL_TARGET = 5;

export function LandingPage() {
  const {
    authUser,
    accessToken,
    completedIds,
    recentVisits,
    activityDates,
    revisionList,
    hydrateFromDashboard,
  } = useAppStore();

  useEffect(() => {
    document.title = `${BRAND.name} — ${BRAND.tagline}`;
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    void fetchDashboardApi(accessToken, getBrowserTimeZone())
      .then((dash) => {
        if (active) hydrateFromDashboard(dash);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [accessToken, hydrateFromDashboard]);

  const stats = useMemo(() => getCurriculumStats(), []);
  const roadmap = useMemo(() => getCurriculumRoadmap(), []);
  const streak = calculateStreak(activityDates);

  const firstName = authUser?.name.trim().split(/\s+/)[0] || 'Learner';

  const firstBeginnerProblem = useMemo(() => {
    for (const group of roadmap) {
      const easy = group.problems.find(
        (p) => p.status === 'published' && p.difficulty === 'Easy' && p.algorithm
      );
      if (easy?.algorithm) return easy.algorithm;
    }
    return ALGORITHM_CATALOG.find((a) => a.catalogStatus === 'Production ready') ?? ALGORITHM_CATALOG[0]!;
  }, [roadmap]);

  const continueTarget = useMemo(() => {
    const lastId = recentVisits[0]?.algoId;
    if (!lastId) return null;
    return getAlgorithmById(lastId) ?? null;
  }, [recentVisits]);

  const nextRecommended = useMemo(() => {
    for (const group of roadmap) {
      const next = group.problems.find(
        (p) =>
          p.status === 'published' &&
          !completedIds.includes(p.id) &&
          p.id !== continueTarget?.id &&
          (continueTarget ? true : p.id !== firstBeginnerProblem.id)
      );
      if (next?.algorithm) return next.algorithm;
    }
    return (
      ALGORITHM_CATALOG.find(
        (a) => a.id !== continueTarget?.id && a.id !== firstBeginnerProblem.id
      ) ?? firstBeginnerProblem
    );
  }, [roadmap, completedIds, continueTarget, firstBeginnerProblem]);

  const weeklyActivityCount = useMemo(() => {
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - 6);
    const cutoffStr = cutoff.toISOString().slice(0, 10);
    return activityDates.filter((d) => d >= cutoffStr).length;
  }, [activityDates]);

  const weeklyPct = Math.min(100, Math.round((weeklyActivityCount / WEEKLY_GOAL_TARGET) * 100));

  const recentItems = useMemo(
    () =>
      recentVisits
        .slice(0, 4)
        .map((v) => ({ ...v, algo: getAlgorithmById(v.algoId) }))
        .filter((v) => Boolean(v.algo)),
    [recentVisits]
  );

  const upcomingRevisions = useMemo(
    () =>
      revisionList
        .slice(0, 4)
        .map((r) => ({ ...r, algo: getAlgorithmById(r.algoId) }))
        .filter((r) => Boolean(r.algo)),
    [revisionList]
  );

  const topicShortcuts = useMemo(() => CURRICULUM_TOPICS.slice(0, 6), []);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Personalized Welcome + Weekly Goal */}
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
            {BRAND.name} · Student Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {authUser?.learningGoals?.trim()
              ? authUser.learningGoals
              : `${stats.fullyVerified} fully verified · ${stats.partiallySupported} partially supported across ${stats.totalTopics} topics (${stats.totalProblems} total).`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-border-subtle bg-bg-secondary px-3 py-2 text-xs">
            <Flame className="h-4 w-4 text-accent-amber" />
            <span className="font-semibold text-text-primary">{streak}</span>
            <span className="text-text-muted">day streak</span>
          </div>
          <Link to="/library">
            <Button size="sm">
              Open Practice Sheet
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Continue Learning (or Start Your Learning Journey) + Next Recommended + Weekly Goal */}
      <div className="grid gap-4 lg:grid-cols-12">
        {continueTarget ? (
          <Card className="flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                  Continue Learning
                </span>
                <Badge variant={difficultyVariant(continueTarget.difficulty)}>
                  {continueTarget.difficulty}
                </Badge>
              </div>
              <h2 className="mt-2 text-lg font-semibold text-text-primary">
                {continueTarget.title}
              </h2>
              <p className="mt-1 text-sm text-text-secondary line-clamp-2">
                {continueTarget.shortDescription}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
              <span className="text-xs text-text-muted">{continueTarget.topicLabel}</span>
              <Link to={`/workspace/${continueTarget.id}`}>
                <Button size="sm">
                  <Play className="h-3.5 w-3.5" />
                  Resume
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <Card className="flex flex-col justify-between p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                  Start Your Learning Journey
                </span>
                <Badge variant={difficultyVariant(firstBeginnerProblem.difficulty)}>
                  {firstBeginnerProblem.difficulty}
                </Badge>
              </div>
              <h2 className="mt-2 text-lg font-semibold text-text-primary">
                {firstBeginnerProblem.title}
              </h2>
              <p className="mt-1 text-sm text-text-secondary line-clamp-2">
                {firstBeginnerProblem.shortDescription}
              </p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
              <span className="text-xs text-text-muted">
                Recommended first step · {firstBeginnerProblem.topicLabel}
              </span>
              <Link to={`/workspace/${firstBeginnerProblem.id}`}>
                <Button size="sm">
                  <Play className="h-3.5 w-3.5" />
                  Start Learning
                </Button>
              </Link>
            </div>
          </Card>
        )}

        <Card className="flex flex-col justify-between p-5 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Next Recommended
              </span>
              <Badge variant={difficultyVariant(nextRecommended.difficulty)}>
                {nextRecommended.difficulty}
              </Badge>
            </div>
            <h2 className="mt-2 text-lg font-semibold text-text-primary">
              {nextRecommended.title}
            </h2>
            <p className="mt-1 text-sm text-text-secondary line-clamp-2">
              {nextRecommended.shortDescription}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
            <span className="text-xs text-text-muted">{nextRecommended.topicLabel}</span>
            <Link to={`/workspace/${nextRecommended.id}`}>
              <Button size="sm" variant="outline">
                <Compass className="h-3.5 w-3.5" />
                Start Problem
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="flex flex-col justify-between p-5 lg:col-span-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                Weekly Goal
              </span>
              <Target className="h-4 w-4 text-[var(--accent-primary)]" />
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="font-mono text-2xl font-bold text-text-primary">
                {weeklyActivityCount}
              </span>
              <span className="text-xs text-text-muted">/ {WEEKLY_GOAL_TARGET} active days</span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-bg-tertiary">
              <div
                className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                style={{ width: `${weeklyPct}%` }}
              />
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-xs text-text-muted">
            <span>{completedIds.length} solved total</span>
            <Link to="/dashboard" className="font-medium text-[var(--accent-primary)] hover:underline">
              My Learning →
            </Link>
          </div>
        </Card>
      </div>

      {/* Topic Shortcuts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-text-primary">Learning Topic Shortcuts</h2>
          <Link to="/library" className="text-xs font-medium text-[var(--accent-primary)] hover:underline">
            View all {stats.totalTopics} topics →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topicShortcuts.map((topic) => (
            <Link
              key={topic.id}
              to="/library"
              className="group flex items-start justify-between rounded-xl border border-border-subtle bg-bg-secondary p-4 transition-colors hover:border-border-strong hover:bg-bg-tertiary/40"
            >
              <div>
                <div className="font-mono text-[11px] text-text-muted">
                  Step {String(topic.order).padStart(2, '0')}
                </div>
                <div className="mt-0.5 text-sm font-semibold text-text-primary group-hover:text-[var(--accent-primary)]">
                  {topic.title}
                </div>
                <p className="mt-1 text-xs text-text-muted line-clamp-1">{topic.description}</p>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-text-muted group-hover:text-[var(--accent-primary)]" />
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Progress & Upcoming Revision */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
              <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
              Recent Progress
            </h2>
            <Link to="/dashboard" className="text-xs font-medium text-[var(--accent-primary)] hover:underline">
              Full history
            </Link>
          </div>
          {recentItems.length === 0 ? (
            <p className="py-6 text-center text-xs text-text-muted">
              Open any problem from Practice to start building your study history.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {recentItems.map((item) => (
                <Link
                  key={item.algoId}
                  to={`/workspace/${item.algoId}`}
                  className="flex items-center justify-between py-2.5 text-sm hover:text-[var(--accent-primary)]"
                >
                  <span className="flex items-center gap-2 font-medium text-text-primary">
                    {completedIds.includes(item.algoId) && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                    )}
                    {item.algo!.title}
                  </span>
                  <span className="text-xs text-text-muted">{item.algo!.topicLabel}</span>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
              <RotateCcw className="h-4 w-4 text-[var(--accent-primary)]" />
              Upcoming Revision
            </h2>
            <Link to="/dashboard" className="text-xs font-medium text-[var(--accent-primary)] hover:underline">
              Manage queue
            </Link>
          </div>
          {upcomingRevisions.length === 0 ? (
            <p className="py-6 text-center text-xs text-text-muted">
              Mark problems for revision in the DSA Sheet or Workspace to review them here.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {upcomingRevisions.map((item) => (
                <Link
                  key={item.algoId}
                  to={`/workspace/${item.algoId}`}
                  className="flex items-center justify-between py-2.5 text-sm hover:text-[var(--accent-primary)]"
                >
                  <span className="font-medium text-text-primary">{item.algo!.title}</span>
                  <Badge variant="default" className="capitalize">
                    {item.confidence} confidence
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
