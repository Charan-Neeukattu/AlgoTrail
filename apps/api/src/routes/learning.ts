import { Router } from 'express';
import { z } from 'zod';
import { ALGORITHM_CATALOG, SUPPORTED_LANGUAGE_IDS, TOPIC_METADATA, getAlgorithmById } from '@algovision/engine';
import {
  ActivityEventModel,
  BookmarkModel,
  CodeDraftModel,
  LearningSessionModel,
  ProblemOverrideModel,
  RevisionItemModel,
  SubmissionModel,
  UserModel,
  UserPreferenceModel,
  UserPresenceModel,
  UserProgressModel,
  type ProgressStatus,
} from '../models';
import { createAuthMiddleware, type AuthenticatedRequest, type JwtSecrets } from '../middleware/auth';
import {
  computeRevisionDueDate,
  computeStreaks,
  formatDateInTimeZone,
  getWeekStartIsoDate,
  isValidTimeZone,
  resolveTimeZone,
} from '../utils/activityUtils';

const progressSchema = z.object({
  algorithmId: z.string().min(1),
  status: z.enum(['viewed', 'attempted', 'visualized', 'manually_completed', 'accepted', 'solved']),
  lastApproach: z.string().optional(),
  timeSpentSec: z.number().int().min(0).max(3600).default(0),
  unmarkComplete: z.boolean().optional(),
  timezone: z.string().max(80).optional(),
});

const activitySchema = z.object({
  algorithmId: z.string().min(1),
  eventType: z.enum(['problem_completed', 'stage_completed', 'revision_completed']),
  stage: z.string().max(40).optional(),
  timezone: z.string().max(80).optional(),
});

const bookmarkSchema = z.object({
  algorithmId: z.string().min(1),
  notes: z.string().max(2000).default(''),
});

const revisionSchema = z.object({
  algorithmId: z.string().min(1),
  confidence: z.enum(['low', 'medium', 'high']).default('low'),
  notes: z.string().max(2000).default(''),
  markReviewed: z.boolean().optional(),
  timezone: z.string().max(80).optional(),
});

const draftSchema = z.object({
  algorithmId: z.string().min(1),
  language: z.enum(
    SUPPORTED_LANGUAGE_IDS as [
      'cpp',
      'python',
      'java',
      'c',
      'javascript',
      'typescript',
      'go',
      'rust',
      'csharp',
    ]
  ),
  code: z.string().max(32_768),
});

const prefSchema = z.object({
  theme: z.enum(['dark', 'light']).optional(),
  preferredLanguage: z
    .enum(
      SUPPORTED_LANGUAGE_IDS as [
        'cpp',
        'python',
        'java',
        'c',
        'javascript',
        'typescript',
        'go',
        'rust',
        'csharp',
      ]
    )
    .optional(),
  tutorMode: z.string().max(40).optional(),
  timezone: z.string().max(80).refine((v) => isValidTimeZone(v), 'Invalid timezone').optional(),
  weeklyGoal: z.number().int().min(1).max(50).optional(),
});

const SOLVED_STATUSES = new Set<string>(['solved', 'accepted', 'manually_completed']);

const STATUS_RANK: Record<ProgressStatus, number> = {
  viewed: 1,
  attempted: 2,
  visualized: 2,
  manually_completed: 3,
  solved: 3,
  accepted: 4,
};

function getRoadmapTrack(difficulty: 'Easy' | 'Medium' | 'Hard', topic: string) {
  if (difficulty === 'Easy') return 'Beginner';
  if (topic === 'dynamic-programming' || topic === 'graphs' || difficulty === 'Hard') {
    return difficulty === 'Hard' ? 'Interview Prep' : 'Advanced';
  }
  return 'Intermediate';
}

export function createLearningRouter(secrets: JwtSecrets) {
  const router = Router();
  const { requireAuth } = createAuthMiddleware(secrets);

  router.use(requireAuth);

  // Personalized Dashboard + Structured Roadmap + Next Recommendation
  router.get('/dashboard', async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const sinceYear = new Date(Date.now() - 370 * 24 * 60 * 60 * 1000);
    const [progress, bookmarks, revision, sessions, activityEvents, submissions, prefs] =
      await Promise.all([
        UserProgressModel.find({ userId }).sort({ lastStudiedAt: -1 }).lean(),
        BookmarkModel.find({ userId }).sort({ createdAt: -1 }).lean(),
        RevisionItemModel.find({ userId }).sort({ dueDate: 1, updatedAt: -1 }).lean(),
        LearningSessionModel.find({ userId }).lean(),
        ActivityEventModel.find({ userId, occurredAt: { $gte: sinceYear } })
          .sort({ occurredAt: -1 })
          .lean(),
        SubmissionModel.find({ userId }).sort({ createdAt: -1 }).limit(12).lean(),
        UserPreferenceModel.findOne({ userId }).lean(),
      ]);

    const queryTz = typeof req.query.tz === 'string' ? req.query.tz : undefined;
    const timezone = resolveTimeZone(queryTz ?? prefs?.timezone ?? 'UTC');
    const todayInTz = formatDateInTimeZone(new Date(), timezone);
    const weekStartInTz = getWeekStartIsoDate(todayInTz);

    const publishedCatalog = ALGORITHM_CATALOG.filter(
      (a) => a.catalogStatus === 'Production ready'
    );
    const publishedIds = new Set(publishedCatalog.map((a) => a.id));

    const solvedSet = new Set(
      progress
        .filter((p) => SOLVED_STATUSES.has(p.status) && publishedIds.has(p.algorithmId))
        .map((p) => p.algorithmId)
    );
    const acceptedSet = new Set(
      progress
        .filter(
          (p) =>
            (p.status === 'accepted' || Boolean(p.acceptedAt)) &&
            publishedIds.has(p.algorithmId)
        )
        .map((p) => p.algorithmId)
    );
    const manuallyCompletedSet = new Set(
      progress
        .filter(
          (p) =>
            (p.status === 'manually_completed' || Boolean(p.manuallyCompletedAt)) &&
            publishedIds.has(p.algorithmId)
        )
        .map((p) => p.algorithmId)
    );
    const attemptedSet = new Set(
      progress
        .filter(
          (p) =>
            (p.status !== 'viewed' || Boolean(p.attemptedAt) || Boolean(p.acceptedAt)) &&
            publishedIds.has(p.algorithmId)
        )
        .map((p) => p.algorithmId)
    );
    const viewedSet = new Set(
      progress.filter((p) => publishedIds.has(p.algorithmId)).map((p) => p.algorithmId)
    );
    const revisedSet = new Set(
      progress
        .filter((p) => Boolean(p.revisedAt) && publishedIds.has(p.algorithmId))
        .map((p) => p.algorithmId)
    );

    const activityByDate: Record<
      string,
      {
        count: number;
        problem_completed: number;
        solution_submitted: number;
        stage_completed: number;
        revision_completed: number;
      }
    > = {};

    const ensureDay = (dateStr: string) => {
      if (!activityByDate[dateStr]) {
        activityByDate[dateStr] = {
          count: 0,
          problem_completed: 0,
          solution_submitted: 0,
          stage_completed: 0,
          revision_completed: 0,
        };
      }
      return activityByDate[dateStr]!;
    };

    for (const ev of activityEvents) {
      if (
        ev.eventType !== 'problem_completed' &&
        ev.eventType !== 'solution_submitted' &&
        ev.eventType !== 'stage_completed' &&
        ev.eventType !== 'revision_completed'
      ) {
        continue;
      }
      const dateStr = formatDateInTimeZone(new Date(ev.occurredAt), timezone);
      const bucket = ensureDay(dateStr);
      bucket.count += 1;
      bucket[ev.eventType] += 1;
    }

    // Backward-compatible merge for legacy LearningSessionModel entries without ActivityEvents
    for (const s of sessions) {
      if (!activityByDate[s.activityDate]) {
        const bucket = ensureDay(s.activityDate);
        bucket.count = 1;
      }
    }

    const activeDates = Object.keys(activityByDate).sort();
    const { currentStreak, longestStreak } = computeStreaks(activeDates, todayInTz);

    let weeklyCompleted = 0;
    for (const [dateStr, bucket] of Object.entries(activityByDate)) {
      if (dateStr >= weekStartInTz && dateStr <= todayInTz) {
        weeklyCompleted += bucket.count;
      }
    }
    const weeklyGoal = prefs?.weeklyGoal ?? 5;

    const totalLearningSec = progress.reduce((acc, p) => acc + (p.timeSpentSec ?? 0), 0);

    const topicCompletion = TOPIC_METADATA.map((t) => {
      const items = publishedCatalog.filter((a) => a.topic === t.id);
      const solved = items.filter((a) => solvedSet.has(a.id)).length;
      const attempted = items.filter((a) => attemptedSet.has(a.id)).length;
      return { topicId: t.id, label: t.label, solved, attempted, total: items.length };
    });

    const tracks = ['Beginner', 'Intermediate', 'Advanced', 'Interview Prep'] as const;
    const roadmap = tracks.map((track) => {
      const items = publishedCatalog.filter(
        (a) => getRoadmapTrack(a.difficulty, a.topic) === track
      );
      const solved = items.filter((a) => solvedSet.has(a.id)).length;
      return {
        track,
        solved,
        total: items.length,
        problems: items
          .slice(0, 6)
          .map((a) => ({ id: a.id, title: a.title, difficulty: a.difficulty })),
      };
    });

    const diffRank = { Easy: 1, Medium: 2, Hard: 3 };
    const candidates = publishedCatalog
      .filter((a) => !solvedSet.has(a.id))
      .sort((a, b) => {
        const aPrereqsMet = a.prerequisites.every((p) =>
          publishedCatalog.some((x) => x.title === p && solvedSet.has(x.id))
        );
        const bPrereqsMet = b.prerequisites.every((p) =>
          publishedCatalog.some((x) => x.title === p && solvedSet.has(x.id))
        );
        if (aPrereqsMet !== bPrereqsMet) return aPrereqsMet ? -1 : 1;
        return diffRank[a.difficulty] - diffRank[b.difficulty];
      });

    const nowMs = Date.now();
    const enrichedRevision = revision
      .map((r) => {
        const algo = getAlgorithmById(r.algorithmId);
        if (!algo) return null;
        const dueDate = r.dueDate ? new Date(r.dueDate) : computeRevisionDueDate(r.confidence, r.lastReviewedAt);
        return {
          ...r,
          title: algo.title,
          topic: algo.topic,
          topicLabel: algo.topicLabel,
          difficulty: algo.difficulty,
          dueDate: dueDate.toISOString(),
          isDue: dueDate.getTime() <= nowMs,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const enrichedBookmarks = bookmarks
      .map((b) => {
        const algo = getAlgorithmById(b.algorithmId);
        if (!algo) return null;
        return {
          ...b,
          title: algo.title,
          topic: algo.topic,
          topicLabel: algo.topicLabel,
          difficulty: algo.difficulty,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    const enrichedSubmissions = submissions.map((s) => {
      const algo = getAlgorithmById(s.algorithmId);
      return {
        ...s,
        title: algo?.title ?? s.algorithmId,
        difficulty: algo?.difficulty ?? 'Medium',
      };
    });

    const enrichedRecent = progress.slice(0, 6).map((p) => {
      const algo = getAlgorithmById(p.algorithmId);
      return {
        ...p,
        title: algo?.title ?? p.algorithmId,
        topicLabel: algo?.topicLabel ?? '',
        difficulty: algo?.difficulty ?? 'Medium',
      };
    });

    res.json({
      timezone,
      stats: {
        viewedCount: viewedSet.size,
        attemptedCount: attemptedSet.size,
        solvedCount: solvedSet.size,
        acceptedCount: acceptedSet.size,
        manuallyCompletedCount: manuallyCompletedSet.size,
        revisedCount: revisedSet.size,
        totalCatalog: publishedCatalog.length,
        totalPublished: publishedCatalog.length,
        streak: currentStreak,
        currentStreak,
        longestStreak,
        activeDays: activeDates.length,
        weeklyGoal,
        weeklyCompleted,
        totalLearningMinutes: Math.round(totalLearningSec / 60),
        bookmarksCount: bookmarks.length,
        revisionCount: revision.length,
        dueRevisionCount: enrichedRevision.filter((r) => r.isDue).length,
      },
      activityHeatmap: Object.entries(activityByDate)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, data]) => ({ date, ...data })),
      topicCompletion,
      roadmap,
      recommendedNext: candidates.slice(0, 4).map((a) => ({
        id: a.id,
        title: a.title,
        difficulty: a.difficulty,
        topicLabel: a.topicLabel,
      })),
      progressRecords: progress.map((p) => ({
        algorithmId: p.algorithmId,
        status: p.status,
        viewedAt: p.viewedAt,
        attemptedAt: p.attemptedAt,
        manuallyCompletedAt: p.manuallyCompletedAt,
        acceptedAt: p.acceptedAt,
        revisedAt: p.revisedAt,
        lastStudiedAt: p.lastStudiedAt,
      })),
      recentlyStudied: enrichedRecent,
      bookmarks: enrichedBookmarks,
      revisionQueue: enrichedRevision,
      recentSubmissions: enrichedSubmissions,
    });
  });

  router.post('/progress', async (req: AuthenticatedRequest, res) => {
    const parsed = progressSchema.safeParse(req.body);
    if (!parsed.success || !getAlgorithmById(parsed.data.algorithmId)) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid progress payload.' });
      return;
    }

    const userId = req.userId!;
    const { algorithmId, status, lastApproach, timeSpentSec, unmarkComplete, timezone } =
      parsed.data;
    const now = new Date();

    const existing = await UserProgressModel.findOne({ userId, algorithmId });

    let nextStatus: ProgressStatus = status;
    if (unmarkComplete) {
      nextStatus = existing?.acceptedAt
        ? 'accepted'
        : existing?.attemptedAt
          ? 'attempted'
          : 'viewed';
    } else if (existing) {
      const existingRank = STATUS_RANK[existing.status as ProgressStatus] ?? 0;
      const incomingRank = STATUS_RANK[status] ?? 0;
      nextStatus = existingRank > incomingRank ? (existing.status as ProgressStatus) : status;
    }

    const setFields: Record<string, unknown> = {
      status: nextStatus,
      lastStudiedAt: now,
    };
    if (lastApproach) setFields.lastApproach = lastApproach;
    if (status === 'viewed' && !existing?.viewedAt) setFields.viewedAt = now;
    if (status === 'attempted' && !existing?.attemptedAt) setFields.attemptedAt = now;
    if ((status === 'manually_completed' || status === 'solved') && !unmarkComplete) {
      setFields.manuallyCompletedAt = now;
    }
    if (unmarkComplete) {
      setFields.manuallyCompletedAt = null;
    }
    if (status === 'accepted') {
      setFields.acceptedAt = now;
      if (!existing?.attemptedAt) setFields.attemptedAt = now;
    }

    const updated = await UserProgressModel.findOneAndUpdate(
      { userId, algorithmId },
      {
        $set: setFields,
        $inc: {
          timeSpentSec,
          attemptsCount: status === 'viewed' ? 0 : 1,
        },
      },
      { upsert: true, new: true }
    );

    if (!unmarkComplete && SOLVED_STATUSES.has(status)) {
      const prefs = await UserPreferenceModel.findOne({ userId }).lean();
      const tz = resolveTimeZone(timezone ?? prefs?.timezone ?? 'UTC');
      const dateStr = formatDateInTimeZone(now, tz);
      await ActivityEventModel.findOneAndUpdate(
        { userId, dedupeKey: `complete:${algorithmId}:${dateStr}` },
        {
          $setOnInsert: {
            userId,
            algorithmId,
            eventType: 'problem_completed',
            dedupeKey: `complete:${algorithmId}:${dateStr}`,
            occurredAt: now,
          },
        },
        { upsert: true }
      );
      await LearningSessionModel.create({
        userId,
        algorithmId,
        activityDate: dateStr,
        durationSec: timeSpentSec,
      });
    } else if (!unmarkComplete && (status === 'viewed' || status === 'visualized')) {
      const prefs = await UserPreferenceModel.findOne({ userId }).lean();
      const tz = resolveTimeZone(timezone ?? prefs?.timezone ?? 'UTC');
      const dateStr = formatDateInTimeZone(now, tz);
      const eventType = status === 'viewed' ? 'problem_opened' : 'visualization_completed';
      const dedupeKey = `${eventType}:${algorithmId}:${dateStr}`;
      await ActivityEventModel.findOneAndUpdate(
        { userId, dedupeKey },
        {
          $setOnInsert: {
            userId,
            algorithmId,
            eventType,
            dedupeKey,
            occurredAt: now,
          },
        },
        { upsert: true }
      );
    }

    res.json({ progress: updated });
  });

  // Throttled presence heartbeat (updates lastSeenAt & User.lastActiveAt)
  router.post('/heartbeat', async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const currentPath =
      typeof req.body?.path === 'string' ? req.body.path.slice(0, 200) : '/';
    const currentAlgorithmId =
      typeof req.body?.algorithmId === 'string' ? req.body.algorithmId.slice(0, 100) : undefined;
    const now = new Date();

    await Promise.all([
      UserPresenceModel.findOneAndUpdate(
        { userId },
        { $set: { lastSeenAt: now, currentPath, currentAlgorithmId } },
        { upsert: true }
      ),
      UserModel.findByIdAndUpdate(userId, { $set: { lastActiveAt: now } }),
    ]);

    res.json({ ok: true, lastSeenAt: now.toISOString() });
  });

  // Active problem overrides (publication status & educational copy overrides)
  router.get('/problem-overrides', async (_req, res) => {
    const overrides = await ProblemOverrideModel.find({}).lean();
    res.json({ overrides });
  });

  // Deduplicated meaningful activity endpoint (stage_completed, revision_completed, problem_completed)
  router.post('/activity', async (req: AuthenticatedRequest, res) => {
    const parsed = activitySchema.safeParse(req.body);
    if (!parsed.success || !getAlgorithmById(parsed.data.algorithmId)) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid activity payload.' });
      return;
    }

    const userId = req.userId!;
    const { algorithmId, eventType, stage, timezone } = parsed.data;
    const now = new Date();
    const prefs = await UserPreferenceModel.findOne({ userId }).lean();
    const tz = resolveTimeZone(timezone ?? prefs?.timezone ?? 'UTC');
    const dateStr = formatDateInTimeZone(now, tz);

    const dedupeKey =
      eventType === 'stage_completed'
        ? `stage:${algorithmId}:${stage ?? 'default'}:${dateStr}`
        : eventType === 'revision_completed'
          ? `revision:${algorithmId}:${dateStr}`
          : `complete:${algorithmId}:${dateStr}`;

    const event = await ActivityEventModel.findOneAndUpdate(
      { userId, dedupeKey },
      {
        $setOnInsert: {
          userId,
          algorithmId,
          eventType,
          stage,
          dedupeKey,
          occurredAt: now,
        },
      },
      { upsert: true, new: true }
    );

    if (eventType === 'revision_completed') {
      await UserProgressModel.findOneAndUpdate(
        { userId, algorithmId },
        { $set: { revisedAt: now, lastStudiedAt: now } },
        { upsert: true }
      );
    }

    res.status(201).json({ event });
  });

  // Paginated & filtered submissions
  router.get('/submissions', async (req: AuthenticatedRequest, res) => {
    const userId = req.userId!;
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 10)));
    const filter: Record<string, unknown> = { userId };
    if (typeof req.query.algorithmId === 'string' && req.query.algorithmId) {
      filter.algorithmId = req.query.algorithmId;
    }
    if (typeof req.query.verdict === 'string' && req.query.verdict) {
      filter.verdict = req.query.verdict;
    }

    const [items, total] = await Promise.all([
      SubmissionModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      SubmissionModel.countDocuments(filter),
    ]);

    res.json({ items, page, limit, total, totalPages: Math.ceil(total / limit) });
  });

  // Saved code drafts
  router.get('/drafts/:algorithmId/:language', async (req: AuthenticatedRequest, res) => {
    const draft = await CodeDraftModel.findOne({
      userId: req.userId!,
      algorithmId: String(req.params.algorithmId ?? ''),
      language: String(req.params.language ?? '') as never,
    }).lean();
    res.json({ draft: draft ?? null });
  });

  router.put('/drafts', async (req: AuthenticatedRequest, res) => {
    const parsed = draftSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid draft payload.' });
      return;
    }
    const draft = await CodeDraftModel.findOneAndUpdate(
      { userId: req.userId!, algorithmId: parsed.data.algorithmId, language: parsed.data.language },
      { $set: { code: parsed.data.code } },
      { upsert: true, new: true }
    );
    res.json({ draft });
  });

  // Bookmarks
  router.get('/bookmarks', async (req: AuthenticatedRequest, res) => {
    const bookmarks = await BookmarkModel.find({ userId: req.userId! }).sort({ createdAt: -1 }).lean();
    res.json({ bookmarks });
  });

  router.post('/bookmarks', async (req: AuthenticatedRequest, res) => {
    const parsed = bookmarkSchema.safeParse(req.body);
    if (!parsed.success || !getAlgorithmById(parsed.data.algorithmId)) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid bookmark payload.' });
      return;
    }
    const bookmark = await BookmarkModel.findOneAndUpdate(
      { userId: req.userId!, algorithmId: parsed.data.algorithmId },
      { $set: { notes: parsed.data.notes } },
      { upsert: true, new: true }
    );
    res.status(201).json({ bookmark });
  });

  router.delete('/bookmarks/:algorithmId', async (req: AuthenticatedRequest, res) => {
    const deleted = await BookmarkModel.findOneAndDelete({
      userId: req.userId!,
      algorithmId: req.params.algorithmId,
    });
    if (!deleted) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Bookmark not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Revision system
  router.get('/revision', async (req: AuthenticatedRequest, res) => {
    const items = await RevisionItemModel.find({ userId: req.userId! }).lean();
    const confRank = { low: 1, medium: 2, high: 3 };
    const recommended = [...items].sort((a, b) => {
      if (confRank[a.confidence as keyof typeof confRank] !== confRank[b.confidence as keyof typeof confRank]) {
        return confRank[a.confidence as keyof typeof confRank] - confRank[b.confidence as keyof typeof confRank];
      }
      return (a.lastReviewedAt?.getTime() ?? 0) - (b.lastReviewedAt?.getTime() ?? 0);
    });
    res.json({ items, recommended });
  });

  router.post('/revision', async (req: AuthenticatedRequest, res) => {
    const parsed = revisionSchema.safeParse(req.body);
    if (!parsed.success || !getAlgorithmById(parsed.data.algorithmId)) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid revision item.' });
      return;
    }
    const now = new Date();
    const dueDate = computeRevisionDueDate(parsed.data.confidence, now);
    const item = await RevisionItemModel.findOneAndUpdate(
      { userId: req.userId!, algorithmId: parsed.data.algorithmId },
      {
        $set: {
          confidence: parsed.data.confidence,
          notes: parsed.data.notes,
          lastReviewedAt: now,
          dueDate,
        },
      },
      { upsert: true, new: true }
    );

    if (parsed.data.markReviewed) {
      const prefs = await UserPreferenceModel.findOne({ userId: req.userId! }).lean();
      const tz = resolveTimeZone(parsed.data.timezone ?? prefs?.timezone ?? 'UTC');
      const dateStr = formatDateInTimeZone(now, tz);
      await Promise.all([
        ActivityEventModel.findOneAndUpdate(
          { userId: req.userId!, dedupeKey: `revision:${parsed.data.algorithmId}:${dateStr}` },
          {
            $setOnInsert: {
              userId: req.userId!,
              algorithmId: parsed.data.algorithmId,
              eventType: 'revision_completed',
              dedupeKey: `revision:${parsed.data.algorithmId}:${dateStr}`,
              occurredAt: now,
            },
          },
          { upsert: true }
        ),
        UserProgressModel.findOneAndUpdate(
          { userId: req.userId!, algorithmId: parsed.data.algorithmId },
          { $set: { revisedAt: now, lastStudiedAt: now } },
          { upsert: true }
        ),
      ]);
    }

    res.status(201).json({ item });
  });

  router.delete('/revision/:algorithmId', async (req: AuthenticatedRequest, res) => {
    const deleted = await RevisionItemModel.findOneAndDelete({
      userId: req.userId!,
      algorithmId: req.params.algorithmId,
    });
    if (!deleted) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Revision item not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Preferences
  router.get('/preferences', async (req: AuthenticatedRequest, res) => {
    const prefs = await UserPreferenceModel.findOne({ userId: req.userId! }).lean();
    res.json({ preferences: prefs ?? { theme: 'dark', preferredLanguage: 'cpp', tutorMode: 'beginner' } });
  });

  router.put('/preferences', async (req: AuthenticatedRequest, res) => {
    const parsed = prefSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid preferences.' });
      return;
    }
    const prefs = await UserPreferenceModel.findOneAndUpdate(
      { userId: req.userId! },
      { $set: parsed.data },
      { upsert: true, new: true }
    );
    res.json({ preferences: prefs });
  });

  return router;
}
