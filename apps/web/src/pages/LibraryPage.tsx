import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Clock,
  Eye,
  NotebookPen,
  Play,
  RotateCcw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  CURRICULUM_TOPICS,
  getCurriculumRoadmap,
  getCurriculumStats,
  type CurriculumProblemEntry,
  type CurriculumTopicId,
  type Difficulty,
} from '@algovision/engine';
import { BRAND } from '@/config/brand';
import { useAppStore } from '@/store/useAppStore';
import {
  addBookmarkApi,
  removeBookmarkApi,
  removeRevisionApi,
  syncProgressApi,
  upsertRevisionApi,
} from '@/services/learningApi';
import { Badge, difficultyVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { cn } from '@/lib/cn';

type AvailabilityFilter = 'all' | 'published' | 'planned' | 'completed' | 'not-started';

export function LibraryPage() {
  const {
    completedIds,
    visualizedIds,
    bookmarkedIds,
    revisionList,
    recentVisits,
    personalNotes,
    submissionStatus,
    accessToken,
    toggleCompleted,
    toggleBookmark,
    addToRevision,
    removeFromRevision,
    setPersonalNote,
  } = useAppStore();

  const stats = useMemo(() => getCurriculumStats(), []);
  const roadmap = useMemo(() => getCurriculumRoadmap(), []);

  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<CurriculumTopicId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const t of CURRICULUM_TOPICS) {
      initial[t.id] = t.id === 'basics-math-hashing';
    }
    return initial;
  });
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const { continueTarget, isResume } = useMemo(() => {
    const allPublished = roadmap.flatMap((g) => g.problems).filter((p) => p.status === 'published');
    const lastId = recentVisits[0]?.algoId;
    if (lastId) {
      const found = allPublished.find((p) => p.id === lastId);
      if (found) return { continueTarget: found, isResume: true };
    }
    const firstEasy =
      allPublished.find((p) => !completedIds.includes(p.id) && p.difficulty === 'Easy') ??
      allPublished.find((p) => !completedIds.includes(p.id)) ??
      allPublished[0] ??
      null;
    return { continueTarget: firstEasy, isResume: false };
  }, [roadmap, recentVisits, completedIds]);

  const completedPublishedCount = useMemo(() => {
    const publishedSet = new Set(
      roadmap.flatMap((g) => g.problems).filter((p) => p.status === 'published').map((p) => p.id)
    );
    return completedIds.filter((id) => publishedSet.has(id)).length;
  }, [roadmap, completedIds]);

  const overallPercent =
    stats.publishedProblems > 0
      ? Math.round((completedPublishedCount / stats.publishedProblems) * 100)
      : 0;

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return roadmap
      .filter((group) => topicFilter === 'all' || group.meta.id === topicFilter)
      .map((group) => {
        const problems = group.problems.filter((p) => {
          if (
            q &&
            !p.title.toLowerCase().includes(q) &&
            !p.shortDescription.toLowerCase().includes(q) &&
            !p.subtopic.toLowerCase().includes(q)
          ) {
            return false;
          }
          if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
          const isDone = completedIds.includes(p.id);
          if (availabilityFilter === 'published' && p.status !== 'published') return false;
          if (availabilityFilter === 'planned' && p.status !== 'planned') return false;
          if (availabilityFilter === 'completed' && !isDone) return false;
          if (availabilityFilter === 'not-started' && (isDone || p.status !== 'published')) return false;
          return true;
        });
        return { ...group, problems };
      })
      .filter((group) => group.problems.length > 0);
  }, [roadmap, query, topicFilter, difficultyFilter, availabilityFilter, completedIds]);

  const toggleTopic = (id: string) => {
    setExpandedTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    for (const g of filteredGroups) next[g.meta.id] = true;
    setExpandedTopics(next);
  };

  const collapseAll = () => {
    const next: Record<string, boolean> = {};
    for (const g of filteredGroups) next[g.meta.id] = false;
    setExpandedTopics(next);
  };

  const handleOpenNote = (entry: CurriculumProblemEntry) => {
    if (openNoteId === entry.id) {
      setOpenNoteId(null);
      return;
    }
    setOpenNoteId(entry.id);
    setNoteDraft(personalNotes?.[entry.id] ?? '');
  };

  const handleSaveNote = (id: string) => {
    setPersonalNote(id, noteDraft);
    setOpenNoteId(null);
  };

  const hasActiveFilter =
    query.trim() !== '' ||
    topicFilter !== 'all' ||
    difficultyFilter !== 'all' ||
    availabilityFilter !== 'all';

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      {/* Header & Continue Learning */}
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-5 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
            {BRAND.name} Practice Sheet · {stats.totalTopics} Topics
          </p>
          <h1 className="mt-1.5 text-[30px] font-bold leading-tight tracking-tight text-text-primary sm:text-[34px]">
            Structured DSA Learning Roadmap
          </h1>
          <p className="mt-1.5 text-[14px] text-text-secondary">
            {stats.totalProblems} curated interview problems across {stats.totalTopics} topics —{' '}
            <span className="font-medium text-text-primary">
              {stats.fullyVerified} fully verified
            </span>
            {`, ${stats.partiallySupported} partially supported`}
            {stats.underDevelopment > 0 ? `, ${stats.underDevelopment} under development.` : '.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {continueTarget && (
            <Link to={`/workspace/${continueTarget.id}`}>
              <Button size="sm" className="gap-1.5">
                <Play className="h-3.5 w-3.5" />
                {isResume ? `Continue: ${continueTarget.title}` : `Start: ${continueTarget.title}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Overall Sheet Progress Summary */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Sheet Completion (Published Interactive Problems)
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-text-primary">
                {completedPublishedCount}
              </span>
              <span className="text-sm text-text-secondary">
                / {stats.publishedProblems} published ({overallPercent}%)
              </span>
            </div>
          </div>

          <div className="flex-1 sm:max-w-md">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-bg-tertiary">
              <div
                className="h-full rounded-full bg-gradient-to-r from-accent-blue to-accent-cyan transition-all duration-300"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
            <div className="mt-1.5 flex justify-between text-xs text-text-muted">
              <span>{bookmarkedIds.length} bookmarked</span>
              <span>{revisionList.length} in revision queue</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Sticky Search, Filters & Expand/Collapse Controls */}
      <div className="sticky top-14 z-30 flex min-w-0 max-w-full flex-col gap-3 overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary/95 p-3 backdrop-blur-md sm:p-4">
        <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative min-w-0 lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              id="library-search"
              name="library-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search problem title, subtopic, or concept..."
              aria-label="Search curriculum problems"
              className="w-full min-w-0 rounded-lg border border-border-subtle bg-bg-primary py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <select
            id="library-topic-filter"
            name="library-topic-filter"
            value={topicFilter}
            onChange={(e) => setTopicFilter(e.target.value as CurriculumTopicId | 'all')}
            aria-label="Filter by topic"
            className="w-full min-w-0 rounded-lg border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="all">All 17 Topics</option>
            {CURRICULUM_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {String(t.order).padStart(2, '0')}. {t.title}
              </option>
            ))}
          </select>

          <select
            id="library-difficulty-filter"
            name="library-difficulty-filter"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
            aria-label="Filter by difficulty"
            className="w-full min-w-0 rounded-lg border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="all">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            id="library-status-filter"
            name="library-status-filter"
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value as AvailabilityFilter)}
            aria-label="Filter by availability"
            className="w-full min-w-0 rounded-lg border border-border-subtle bg-bg-primary px-3 py-2 text-sm text-text-primary focus:border-[var(--accent-primary)] focus:outline-none"
          >
            <option value="all">All ({stats.totalProblems})</option>
            <option value="published">Published Interactive ({stats.publishedProblems})</option>
            <option value="planned">Planned ({stats.plannedProblems})</option>
            <option value="completed">Completed ({completedPublishedCount})</option>
            <option value="not-started">Published Not Started</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
          <span className="text-text-muted">
            Showing{' '}
            <strong className="text-text-primary">
              {filteredGroups.reduce((acc, g) => acc + g.problems.length, 0)}
            </strong>{' '}
            problems across <strong className="text-text-primary">{filteredGroups.length}</strong> topics
          </span>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={expandAll} className="h-7 px-2.5 text-xs">
              <ChevronsUpDown className="mr-1 h-3.5 w-3.5" />
              Expand All
            </Button>
            <Button variant="ghost" size="sm" onClick={collapseAll} className="h-7 px-2.5 text-xs">
              <ChevronsDownUp className="mr-1 h-3.5 w-3.5" />
              Collapse All
            </Button>
          </div>
        </div>
      </div>

      {/* Expandable A2Z Topic Accordion */}
      {filteredGroups.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching problems"
          description="Try clearing your search query or switching the availability/topic filters."
          action={
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setQuery('');
                setTopicFilter('all');
                setDifficultyFilter('all');
                setAvailabilityFilter('all');
              }}
            >
              Reset Filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredGroups.map((group) => {
            const isOpen = hasActiveFilter ? true : Boolean(expandedTopics[group.meta.id]);
            const topicDone = group.problems.filter(
              (p) => p.status === 'published' && completedIds.includes(p.id)
            ).length;
            const topicPublished = group.publishedCount;
            const pct = topicPublished > 0 ? Math.round((topicDone / topicPublished) * 100) : 0;

            // Group problems by subtopic while preserving curriculum order
            const subtopicMap = new Map<string, CurriculumProblemEntry[]>();
            for (const p of group.problems) {
              const arr = subtopicMap.get(p.subtopic) ?? [];
              arr.push(p);
              subtopicMap.set(p.subtopic, arr);
            }

            return (
              <section
                key={group.meta.id}
                className="overflow-hidden rounded-xl border border-border-subtle bg-bg-secondary"
              >
                {/* Topic Header Row */}
                <button
                  type="button"
                  onClick={() => toggleTopic(group.meta.id)}
                  aria-expanded={isOpen}
                  className="flex w-full flex-col gap-3 px-4 py-3.5 text-left transition-colors hover:bg-bg-tertiary/60 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 text-text-muted">
                      {isOpen ? (
                        <ChevronDown className="h-4 w-4" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[var(--accent-primary)]">
                          Step {String(group.meta.order).padStart(2, '0')}
                        </span>
                        <h2 className="text-[19px] font-semibold tracking-tight text-text-primary">
                          {group.meta.title}
                        </h2>
                      </div>
                      <p className="mt-1 text-[13px] text-text-muted">{group.meta.description}</p>
                      {group.meta.prerequisites.length > 0 && (
                        <p className="mt-1 text-xs text-text-muted">
                          Prerequisites: {group.meta.prerequisites.join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pl-7 sm:pl-0">
                    <div className="text-right">
                      <div className="font-mono text-xs font-medium text-text-primary">
                        {topicDone} / {topicPublished} solved
                      </div>
                      <div className="text-[11px] text-text-muted">
                        {group.totalCount} total ({topicPublished} live · {group.plannedCount} planned)
                      </div>
                    </div>
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-bg-tertiary">
                      <div
                        className="h-full rounded-full bg-accent-cyan transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>

                {/* Expanded Subtopic Groups & Problem Rows */}
                {isOpen && (
                  <div className="border-t border-border-subtle bg-bg-secondary">
                    {Array.from(subtopicMap.entries()).map(([subtopic, rows]) => (
                      <div key={subtopic} className="border-b border-border-subtle last:border-b-0">
                        <div className="flex items-center justify-between border-b border-border-subtle bg-bg-tertiary/60 px-4 py-2.5">
                          <h3 className="text-[16px] font-semibold text-text-primary sm:text-[17px]">
                            {subtopic}
                          </h3>
                          <span className="font-mono text-xs text-text-muted">
                            {rows.filter((r) => r.status === 'published').length}/{rows.length} ready
                          </span>
                        </div>

                        <div className="divide-y divide-border-subtle">
                          {rows.map((entry) => {
                            const isPublished = entry.status === 'published';
                            const isCompleted = completedIds.includes(entry.id);
                            const isVisualized = visualizedIds.includes(entry.id);
                            const isBookmarked = bookmarkedIds.includes(entry.id);
                            const inRevision = revisionList.some((r) => r.algoId === entry.id);
                            const note = personalNotes?.[entry.id];
                            const subStatus = submissionStatus?.[entry.id];

                            return (
                              <div key={entry.id} className="px-4 py-2.5 transition-colors hover:bg-bg-secondary/60">
                                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                                  {/* Left: Checkbox + Title + Badges */}
                                  <div className="flex min-w-0 flex-1 items-start gap-3">
                                    <button
                                      type="button"
                                      disabled={!isPublished}
                                      onClick={() => {
                                        toggleCompleted(entry.id);
                                        if (accessToken) {
                                          void syncProgressApi(accessToken, {
                                            algorithmId: entry.id,
                                            status: 'manually_completed',
                                            unmarkComplete: isCompleted,
                                          }).catch(() => {});
                                        }
                                      }}
                                      aria-label={`Mark ${entry.title} as completed`}
                                      className={cn(
                                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
                                        !isPublished && 'cursor-not-allowed border-border-subtle/50 opacity-40',
                                        isPublished && isCompleted && 'border-emerald-500 bg-emerald-500/20 text-emerald-400',
                                        isPublished && !isCompleted && 'border-border-subtle hover:border-accent-blue'
                                      )}
                                    >
                                      {isCompleted && <Check className="h-3.5 w-3.5" />}
                                    </button>

                                    <div className="min-w-0 flex-1">
                                      <div className="flex flex-wrap items-center gap-2">
                                        {isPublished ? (
                                          <Link
                                            to={`/workspace/${entry.id}`}
                                            className="truncate text-[15px] font-medium text-text-primary hover:text-[var(--accent-primary)] sm:text-[16px]"
                                          >
                                            {entry.title}
                                          </Link>
                                        ) : (
                                          <span className="truncate text-[15px] font-medium text-text-secondary sm:text-[16px]">
                                            {entry.title}
                                          </span>
                                        )}

                                        <Badge variant={difficultyVariant(entry.difficulty)}>
                                          {entry.difficulty}
                                        </Badge>

                                        {!isPublished && (
                                          <Badge variant="default" className="gap-1 opacity-75">
                                            <Clock className="h-3 w-3" />
                                            Planned
                                          </Badge>
                                        )}

                                        {(subStatus || isCompleted || isVisualized) && (
                                          <Badge variant={subStatus === 'Accepted' || isCompleted ? 'emerald' : 'default'}>
                                            {subStatus ?? (isCompleted ? 'Solved' : 'Visualized')}
                                          </Badge>
                                        )}
                                      </div>

                                      <p className="mt-0.5 truncate text-[13px] text-text-muted">
                                        {entry.shortDescription}
                                      </p>
                                    </div>
                                  </div>

                                  {/* Right: Actions */}
                                  <div className="flex flex-wrap items-center gap-1.5 pl-8 lg:pl-0">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        toggleBookmark(entry.id);
                                        if (accessToken) {
                                          void (isBookmarked
                                            ? removeBookmarkApi(accessToken, entry.id)
                                            : addBookmarkApi(accessToken, entry.id)
                                          ).catch(() => {});
                                        }
                                      }}
                                      aria-label={`Bookmark ${entry.title}`}
                                      title="Bookmark problem"
                                      className={cn(
                                        'rounded-md border border-border-subtle p-1.5 text-xs transition-colors',
                                        isBookmarked
                                          ? 'border-accent-blue/50 bg-accent-blue/15 text-accent-cyan'
                                          : 'text-text-muted hover:text-text-primary'
                                      )}
                                    >
                                      <Bookmark className="h-3.5 w-3.5" fill={isBookmarked ? 'currentColor' : 'none'} />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (inRevision) {
                                          removeFromRevision(entry.id);
                                          if (accessToken) void removeRevisionApi(accessToken, entry.id).catch(() => {});
                                        } else {
                                          addToRevision(entry.id);
                                          if (accessToken) {
                                            void upsertRevisionApi(accessToken, {
                                              algorithmId: entry.id,
                                              confidence: 'low',
                                            }).catch(() => {});
                                          }
                                        }
                                      }}
                                      aria-label={`Toggle revision for ${entry.title}`}
                                      title={inRevision ? 'Remove from revision list' : 'Add to revision list'}
                                      className={cn(
                                        'rounded-md border border-border-subtle p-1.5 text-xs transition-colors',
                                        inRevision
                                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                                          : 'text-text-muted hover:text-text-primary'
                                      )}
                                    >
                                      <RotateCcw className="h-3.5 w-3.5" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleOpenNote(entry)}
                                      aria-label={`Notes for ${entry.title}`}
                                      title="Personal notes"
                                      className={cn(
                                        'rounded-md border border-border-subtle p-1.5 text-xs transition-colors',
                                        note
                                          ? 'border-accent-violet/50 bg-accent-violet/15 text-accent-violet'
                                          : 'text-text-muted hover:text-text-primary'
                                      )}
                                    >
                                      <NotebookPen className="h-3.5 w-3.5" />
                                    </button>

                                    {isPublished ? (
                                      <Link to={`/workspace/${entry.id}`}>
                                        <Button size="sm" variant="secondary" className="h-7 px-2.5 text-xs">
                                          Practice
                                          <ArrowRight className="ml-1 h-3 w-3" />
                                        </Button>
                                      </Link>
                                    ) : (
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        disabled
                                        className="h-7 cursor-not-allowed px-2.5 text-xs opacity-60"
                                      >
                                        Coming Soon
                                      </Button>
                                    )}
                                  </div>
                                </div>

                                {/* Inline Personal Notes Editor */}
                                {openNoteId === entry.id && (
                                  <div className="mt-2.5 ml-8 rounded-lg border border-border-subtle bg-bg-secondary p-3">
                                    <label
                                      htmlFor={`note-${entry.id}`}
                                      className="mb-1.5 block text-xs font-medium text-text-secondary"
                                    >
                                      Personal Notes — {entry.title}
                                    </label>
                                    <textarea
                                      id={`note-${entry.id}`}
                                      rows={2}
                                      value={noteDraft}
                                      onChange={(e) => setNoteDraft(e.target.value)}
                                      placeholder="Write key invariants, edge cases, or mistakes to remember..."
                                      className="w-full rounded-md border border-border-subtle bg-bg-primary p-2 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-blue focus:outline-none"
                                    />
                                    <div className="mt-2 flex justify-end gap-2">
                                      <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => setOpenNoteId(null)}
                                        className="h-7 px-2.5 text-xs"
                                      >
                                        Cancel
                                      </Button>
                                      <Button
                                        size="sm"
                                        onClick={() => handleSaveNote(entry.id)}
                                        className="h-7 px-3 text-xs"
                                      >
                                        Save Note
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
