import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { ALGORITHM_CATALOG, TOPIC_METADATA, getAlgorithmById } from '@algovision/engine';
import type { AppEnv } from '../config/env';
import { isDatabaseConnected } from '../config/db';
import {
  ActivityEventModel,
  AdminAuditLogModel,
  ProblemOverrideModel,
  SubmissionModel,
  UsageLimitModel,
  UserModel,
  UserPresenceModel,
  UserProgressModel,
} from '../models';
import { createAuthMiddleware, type AuthenticatedRequest, type JwtSecrets } from '../middleware/auth';
import type { AiTutorProvider } from '../services/aiTutorProvider';
import type { ExecutionProvider } from '../services/executionProvider';
import { getApiUptimeSeconds, getRecentServiceErrors } from '../utils/serviceTelemetry';

const PRESENCE_THRESHOLD_MS = 5 * 60 * 1000;

const statusUpdateSchema = z.object({
  status: z.enum(['active', 'suspended']),
  reason: z.string().trim().max(300).optional(),
});

const problemUpdateSchema = z.object({
  publishedOverride: z.boolean().optional(),
  titleOverride: z.string().trim().min(2).max(160).optional(),
  shortDescriptionOverride: z.string().trim().min(5).max(500).optional(),
  problemStatementOverride: z.string().trim().min(10).max(4000).optional(),
});

function parseDateRange(query: Record<string, unknown>): {
  range: 'today' | '7d' | '30d' | 'custom';
  start: Date;
  end: Date;
} {
  const rawRange = typeof query.range === 'string' ? query.range : '7d';
  const now = new Date();
  const end = new Date(now);

  if (rawRange === 'today') {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    return { range: 'today', start, end };
  }
  if (rawRange === '30d') {
    const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return { range: '30d', start, end };
  }
  if (
    rawRange === 'custom' &&
    typeof query.from === 'string' &&
    typeof query.to === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(query.from) &&
    /^\d{4}-\d{2}-\d{2}$/.test(query.to)
  ) {
    const start = new Date(`${query.from}T00:00:00.000Z`);
    const customEnd = new Date(`${query.to}T23:59:59.999Z`);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(customEnd.getTime()) && start <= customEnd) {
      return { range: 'custom', start, end: customEnd };
    }
  }
  const start = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  return { range: '7d', start, end };
}

export function createAdminRouter(options: {
  secrets: JwtSecrets;
  env?: AppEnv;
  executionProvider: ExecutionProvider;
  aiTutorProvider?: AiTutorProvider;
}) {
  const router = Router();
  const { requireAuth, requireAdmin } = createAuthMiddleware(options.secrets);

  router.use(requireAuth, requireAdmin);

  // 1. Admin Overview Metrics (with date range filtering)
  router.get('/overview', async (req: AuthenticatedRequest, res) => {
    const { range, start, end } = parseDateRange(req.query as Record<string, unknown>);
    const now = new Date();
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const presenceCutoff = new Date(now.getTime() - PRESENCE_THRESHOLD_MS);

    const [
      totalUsers,
      newRegistrationsToday,
      newRegistrationsInRange,
      dauIds,
      wauIds,
      mauIds,
      recentlyActiveCount,
      submissionStats,
      problemsCompletedCount,
      eventCountsInRange,
      activityTrendRaw,
      overrides,
    ] = await Promise.all([
      UserModel.countDocuments({}),
      UserModel.countDocuments({ createdAt: { $gte: todayStart } }),
      UserModel.countDocuments({ createdAt: { $gte: start, $lte: end } }),
      ActivityEventModel.distinct('userId', { occurredAt: { $gte: todayStart } }),
      ActivityEventModel.distinct('userId', { occurredAt: { $gte: weekAgo } }),
      ActivityEventModel.distinct('userId', { occurredAt: { $gte: monthAgo } }),
      UserPresenceModel.countDocuments({ lastSeenAt: { $gte: presenceCutoff } }),
      SubmissionModel.aggregate<{ _id: string | null; total: number; accepted: number }>([
        { $match: { createdAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            accepted: { $sum: { $cond: [{ $eq: ['$verdict', 'Accepted'] }, 1, 0] } },
          },
        },
      ]),
      UserProgressModel.countDocuments({
        status: { $in: ['solved', 'accepted', 'manually_completed'] },
      }),
      ActivityEventModel.aggregate<{ _id: string; count: number }>([
        { $match: { occurredAt: { $gte: start, $lte: end } } },
        { $group: { _id: '$eventType', count: { $sum: 1 } } },
      ]),
      ActivityEventModel.aggregate<{
        _id: { date: string; eventType: string };
        count: number;
      }>([
        { $match: { occurredAt: { $gte: start, $lte: end } } },
        {
          $group: {
            _id: {
              date: { $dateToString: { format: '%Y-%m-%d', date: '$occurredAt' } },
              eventType: '$eventType',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.date': 1 } },
      ]),
      ProblemOverrideModel.find({}).lean(),
    ]);

    const overrideMap = new Map(overrides.map((o) => [o.algorithmId, o]));
    const totalPublishedProblems = ALGORITHM_CATALOG.filter((a) => {
      const ov = overrideMap.get(a.id);
      if (ov && typeof ov.publishedOverride === 'boolean') return ov.publishedOverride;
      return a.catalogStatus === 'Production ready';
    }).length;

    const subRow = submissionStats[0] ?? { total: 0, accepted: 0 };
    const acceptanceRate =
      subRow.total > 0 ? Number(((subRow.accepted / subRow.total) * 100).toFixed(1)) : 0;

    const eventMap = new Map(eventCountsInRange.map((e) => [e._id, e.count]));
    const aiTutorUsage = eventMap.get('ai_tutor_request') ?? 0;
    const codeExecutionUsage =
      (eventMap.get('code_executed') ?? 0) + (eventMap.get('solution_submitted') ?? 0);

    const trendByDate = new Map<
      string,
      { date: string; total: number; submissions: number; aiTutor: number; completions: number }
    >();
    for (const row of activityTrendRaw) {
      const d = row._id.date;
      if (!trendByDate.has(d)) {
        trendByDate.set(d, { date: d, total: 0, submissions: 0, aiTutor: 0, completions: 0 });
      }
      const entry = trendByDate.get(d)!;
      entry.total += row.count;
      if (row._id.eventType === 'solution_submitted') entry.submissions += row.count;
      if (row._id.eventType === 'ai_tutor_request') entry.aiTutor += row.count;
      if (row._id.eventType === 'problem_completed') entry.completions += row.count;
    }

    res.json({
      range: {
        preset: range,
        start: start.toISOString(),
        end: end.toISOString(),
      },
      metrics: {
        totalUsers,
        newRegistrationsToday,
        newRegistrationsInRange,
        dau: dauIds.length,
        wau: wauIds.length,
        mau: mauIds.length,
        recentlyActiveUsers: recentlyActiveCount,
        presenceThresholdMinutes: 5,
        totalSubmissions: subRow.total,
        acceptedSubmissions: subRow.accepted,
        acceptanceRate,
        totalPublishedProblems,
        totalCatalogProblems: ALGORITHM_CATALOG.length,
        problemsCompleted: problemsCompletedCount,
        aiTutorUsage,
        codeExecutionUsage,
      },
      activityTrend: Array.from(trendByDate.values()),
    });
  });

  // 2. Near-Real-Time Activity Feed & Recently Active Users (5-minute threshold)
  router.get('/activity/recent', async (_req, res) => {
    const presenceCutoff = new Date(Date.now() - PRESENCE_THRESHOLD_MS);
    const [events, activePresences] = await Promise.all([
      ActivityEventModel.find({})
        .sort({ occurredAt: -1 })
        .limit(25)
        .populate('userId', 'name email role status')
        .lean(),
      UserPresenceModel.find({ lastSeenAt: { $gte: presenceCutoff } })
        .sort({ lastSeenAt: -1 })
        .limit(25)
        .populate('userId', 'name email role status')
        .lean(),
    ]);

    res.json({
      presenceThresholdMinutes: 5,
      recentlyActiveUsers: activePresences.map((p) => {
        const u = p.userId as unknown as {
          _id?: mongoose.Types.ObjectId;
          name?: string;
          email?: string;
          role?: string;
        } | null;
        return {
          userId: u?._id ? String(u._id) : '',
          name: u?.name ?? 'Unknown',
          email: u?.email ?? '',
          role: u?.role ?? 'student',
          currentPath: p.currentPath ?? '/',
          currentAlgorithmId: p.currentAlgorithmId ?? null,
          lastSeenAt: p.lastSeenAt,
        };
      }),
      recentEvents: events.map((ev) => {
        const u = ev.userId as unknown as {
          _id?: mongoose.Types.ObjectId;
          name?: string;
          email?: string;
        } | null;
        const algo = getAlgorithmById(ev.algorithmId);
        return {
          id: String(ev._id),
          userId: u?._id ? String(u._id) : '',
          userName: u?.name ?? 'Unknown',
          userEmail: u?.email ?? '',
          algorithmId: ev.algorithmId,
          problemTitle: algo?.title ?? ev.algorithmId,
          eventType: ev.eventType,
          stage: ev.stage ?? null,
          metadata: ev.metadata ?? null,
          occurredAt: ev.occurredAt,
        };
      }),
    });
  });

  // 3. User Management (searchable, paginated, safe projections)
  router.get('/users', async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 15)));
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status : '';

    const match: Record<string, unknown> = {};
    if (status === 'active' || status === 'suspended') {
      match.status = status;
    }
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      match.$or = [
        { name: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      UserModel.aggregate([
        { $match: match },
        { $sort: { createdAt: -1 } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $lookup: {
            from: 'userprogresses',
            let: { uid: '$_id' },
            pipeline: [
              {
                $match: {
                  $expr: { $eq: ['$userId', '$$uid'] },
                  status: { $in: ['solved', 'accepted', 'manually_completed'] },
                },
              },
              { $count: 'count' },
            ],
            as: 'solvedAgg',
          },
        },
        {
          $lookup: {
            from: 'submissions',
            let: { uid: '$_id' },
            pipeline: [
              { $match: { $expr: { $eq: ['$userId', '$$uid'] } } },
              { $count: 'count' },
            ],
            as: 'subAgg',
          },
        },
        {
          $project: {
            _id: 1,
            name: 1,
            email: 1,
            role: 1,
            status: { $ifNull: ['$status', 'active'] },
            suspendedAt: 1,
            suspendedReason: 1,
            lastActiveAt: 1,
            createdAt: 1,
            problemsSolved: { $ifNull: [{ $arrayElemAt: ['$solvedAgg.count', 0] }, 0] },
            submissionCount: { $ifNull: [{ $arrayElemAt: ['$subAgg.count', 0] }, 0] },
          },
        },
      ]),
      UserModel.countDocuments(match),
    ]);

    res.json({
      items: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        suspendedAt: u.suspendedAt ?? null,
        suspendedReason: u.suspendedReason ?? null,
        lastActiveAt: u.lastActiveAt ?? u.createdAt,
        createdAt: u.createdAt,
        problemsSolved: u.problemsSolved,
        submissionCount: u.submissionCount,
      })),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  });

  // Detailed user learning stats (no passwords/tokens/private AI chats)
  router.get('/users/:id', async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ code: 'INVALID_ID', message: 'Invalid user ID.' });
      return;
    }
    const user = await UserModel.findById(id)
      .select('name email role status suspendedAt suspendedReason lastActiveAt learningGoals createdAt')
      .lean();
    if (!user) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'User not found.' });
      return;
    }

    const [progress, recentSubmissions] = await Promise.all([
      UserProgressModel.find({ userId: id }).sort({ lastStudiedAt: -1 }).lean(),
      SubmissionModel.find({ userId: id })
        .select('algorithmId language verdict runtimeMs memoryKb passedCount totalCount createdAt')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const solvedCount = progress.filter((p) =>
      ['solved', 'accepted', 'manually_completed'].includes(p.status)
    ).length;

    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status ?? 'active',
        suspendedAt: user.suspendedAt ?? null,
        suspendedReason: user.suspendedReason ?? null,
        lastActiveAt: user.lastActiveAt ?? user.createdAt,
        learningGoals: user.learningGoals ?? '',
        createdAt: user.createdAt,
      },
      stats: {
        solvedCount,
        attemptedCount: progress.length,
        revisedCount: progress.filter((p) => Boolean(p.revisedAt)).length,
        totalSubmissions: await SubmissionModel.countDocuments({ userId: id }),
      },
      recentSubmissions: recentSubmissions.map((s) => ({
        ...s,
        title: getAlgorithmById(s.algorithmId)?.title ?? s.algorithmId,
      })),
    });
  });

  // Suspend / Reactivate User with Audit Logging
  router.patch('/users/:id/status', async (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({ code: 'INVALID_ID', message: 'Invalid user ID.' });
      return;
    }
    if (req.userId === id) {
      res.status(400).json({
        code: 'SELF_MODIFICATION_BLOCKED',
        message: 'Administrators cannot suspend or reactivate their own account.',
      });
      return;
    }

    const parsed = statusUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid status payload.' });
      return;
    }

    const target = await UserModel.findById(id);
    if (!target) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'User not found.' });
      return;
    }

    target.status = parsed.data.status;
    if (parsed.data.status === 'suspended') {
      target.suspendedAt = new Date();
      target.suspendedReason = parsed.data.reason ?? 'Suspended by administrator';
      target.refreshTokenHashes = [];
    } else {
      target.suspendedAt = undefined;
      target.suspendedReason = undefined;
    }
    await target.save();

    await AdminAuditLogModel.create({
      actorId: req.userId!,
      actorEmail: req.userEmail ?? 'admin',
      action: parsed.data.status === 'suspended' ? 'suspend_user' : 'reactivate_user',
      targetType: 'user',
      targetId: String(target._id),
      details: `${parsed.data.status === 'suspended' ? 'Suspended' : 'Reactivated'} ${target.email}${parsed.data.reason ? `: ${parsed.data.reason}` : ''}`,
    });

    res.json({
      user: {
        id: String(target._id),
        status: target.status,
        suspendedAt: target.suspendedAt ?? null,
        suspendedReason: target.suspendedReason ?? null,
      },
    });
  });

  // 4. Problem & Topic Analytics
  router.get('/analytics/problems', async (req, res) => {
    const topicFilter = typeof req.query.topic === 'string' ? req.query.topic : '';
    const diffFilter = typeof req.query.difficulty === 'string' ? req.query.difficulty : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';

    const [progressAgg, subAgg, vizAgg, overrides] = await Promise.all([
      UserProgressModel.aggregate<{
        _id: string;
        uniqueUsersOpened: number;
        totalAttempts: number;
        completedUsers: number;
        acceptedUsers: number;
        avgAttemptsAccepted: number | null;
      }>([
        {
          $group: {
            _id: '$algorithmId',
            uniqueUsersOpened: { $sum: 1 },
            totalAttempts: { $sum: '$attemptsCount' },
            completedUsers: {
              $sum: {
                $cond: [
                  { $in: ['$status', ['solved', 'accepted', 'manually_completed']] },
                  1,
                  0,
                ],
              },
            },
            acceptedUsers: {
              $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] },
            },
            avgAttemptsAccepted: {
              $avg: {
                $cond: [{ $eq: ['$status', 'accepted'] }, '$attemptsCount', null],
              },
            },
          },
        },
      ]),
      SubmissionModel.aggregate<{
        _id: string;
        submissions: number;
        acceptedSubmissions: number;
      }>([
        {
          $group: {
            _id: '$algorithmId',
            submissions: { $sum: 1 },
            acceptedSubmissions: {
              $sum: { $cond: [{ $eq: ['$verdict', 'Accepted'] }, 1, 0] },
            },
          },
        },
      ]),
      ActivityEventModel.aggregate<{ _id: string; count: number }>([
        {
          $match: {
            eventType: { $in: ['visualization_completed', 'stage_completed'] },
            $or: [{ eventType: 'visualization_completed' }, { stage: 'dry-run' }],
          },
        },
        { $group: { _id: '$algorithmId', count: { $sum: 1 } } },
      ]),
      ProblemOverrideModel.find({}).lean(),
    ]);

    const progMap = new Map(progressAgg.map((p) => [p._id, p]));
    const subMap = new Map(subAgg.map((s) => [s._id, s]));
    const vizMap = new Map(vizAgg.map((v) => [v._id, v.count]));
    const ovMap = new Map(overrides.map((o) => [o.algorithmId, o]));

    const rows = ALGORITHM_CATALOG.filter((a) => {
      if (topicFilter && a.topic !== topicFilter) return false;
      if (diffFilter && a.difficulty !== diffFilter) return false;
      if (search && !a.title.toLowerCase().includes(search) && !a.id.includes(search)) return false;
      return true;
    }).map((a) => {
      const p = progMap.get(a.id);
      const s = subMap.get(a.id);
      const ov = ovMap.get(a.id);
      const published =
        ov && typeof ov.publishedOverride === 'boolean'
          ? ov.publishedOverride
          : a.catalogStatus === 'Production ready';
      const submissions = s?.submissions ?? 0;
      const acceptedSubmissions = s?.acceptedSubmissions ?? 0;
      const uniqueUsersOpened = p?.uniqueUsersOpened ?? 0;
      const completedUsers = p?.completedUsers ?? 0;

      return {
        algorithmId: a.id,
        title: ov?.titleOverride ?? a.title,
        topic: a.topic,
        topicLabel: a.topicLabel,
        difficulty: a.difficulty,
        published,
        catalogStatus: a.catalogStatus,
        uniqueUsersOpened,
        attempts: p?.totalAttempts ?? 0,
        submissions,
        acceptedSubmissions,
        acceptanceRate:
          submissions > 0 ? Number(((acceptedSubmissions / submissions) * 100).toFixed(1)) : null,
        completionRate:
          uniqueUsersOpened > 0
            ? Number(((completedUsers / uniqueUsersOpened) * 100).toFixed(1))
            : null,
        avgAttemptsBeforeAcceptance:
          p?.avgAttemptsAccepted != null ? Number(p.avgAttemptsAccepted.toFixed(1)) : null,
        visualizationUsage: vizMap.get(a.id) ?? 0,
      };
    });

    const activeRows = rows.filter((r) => r.uniqueUsersOpened > 0 || r.submissions > 0);
    const mostPracticed = [...activeRows]
      .sort((a, b) => b.submissions + b.uniqueUsersOpened - (a.submissions + a.uniqueUsersOpened))
      .slice(0, 8);
    const lowAcceptance = [...activeRows]
      .filter((r) => r.submissions >= 1 && (r.acceptanceRate ?? 100) < 50)
      .sort((a, b) => (a.acceptanceRate ?? 0) - (b.acceptanceRate ?? 0))
      .slice(0, 8);

    const topicAnalytics = TOPIC_METADATA.map((t) => {
      const topicRows = rows.filter((r) => r.topic === t.id);
      const submissions = topicRows.reduce((acc, r) => acc + r.submissions, 0);
      const accepted = topicRows.reduce((acc, r) => acc + r.acceptedSubmissions, 0);
      const opened = topicRows.reduce((acc, r) => acc + r.uniqueUsersOpened, 0);
      return {
        topicId: t.id,
        label: t.label,
        problemCount: topicRows.length,
        publishedCount: topicRows.filter((r) => r.published).length,
        uniqueOpens: opened,
        submissions,
        acceptedSubmissions: accepted,
        acceptanceRate: submissions > 0 ? Number(((accepted / submissions) * 100).toFixed(1)) : null,
      };
    });

    res.json({
      items: activeRows.length > 0 ? [...activeRows, ...rows.filter((r) => !activeRows.includes(r))].slice(0, 100) : rows.slice(0, 100),
      mostPracticed,
      lowAcceptance,
      topicAnalytics,
    });
  });

  // 5. Submission Monitoring (paginated & filtered)
  router.get('/submissions', async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));
    const filter: Record<string, unknown> = {};

    if (typeof req.query.language === 'string' && req.query.language) {
      filter.language = req.query.language;
    }
    if (typeof req.query.verdict === 'string' && req.query.verdict) {
      filter.verdict = req.query.verdict;
    }
    if (typeof req.query.algorithmId === 'string' && req.query.algorithmId) {
      filter.algorithmId = req.query.algorithmId;
    }
    if (typeof req.query.from === 'string' || typeof req.query.to === 'string') {
      const createdAt: Record<string, Date> = {};
      if (typeof req.query.from === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.from)) {
        createdAt.$gte = new Date(`${req.query.from}T00:00:00.000Z`);
      }
      if (typeof req.query.to === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query.to)) {
        createdAt.$lte = new Date(`${req.query.to}T23:59:59.999Z`);
      }
      if (Object.keys(createdAt).length > 0) filter.createdAt = createdAt;
    }

    const [items, total] = await Promise.all([
      SubmissionModel.find(filter)
        .select('userId algorithmId language verdict runtimeMs memoryKb passedCount totalCount createdAt')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'name email')
        .lean(),
      SubmissionModel.countDocuments(filter),
    ]);

    res.json({
      items: items.map((s) => {
        const u = s.userId as unknown as { _id?: mongoose.Types.ObjectId; name?: string; email?: string } | null;
        return {
          id: String(s._id),
          userId: u?._id ? String(u._id) : '',
          userName: u?.name ?? 'Unknown',
          userEmail: u?.email ?? '',
          algorithmId: s.algorithmId,
          problemTitle: getAlgorithmById(s.algorithmId)?.title ?? s.algorithmId,
          language: s.language,
          verdict: s.verdict,
          runtimeMs: s.runtimeMs,
          memoryKb: s.memoryKb,
          passedCount: s.passedCount,
          totalCount: s.totalCount,
          createdAt: (s as unknown as { createdAt?: Date }).createdAt,
        };
      }),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  });

  // 6. Problem Content Management
  router.get('/problems', async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 25)));
    const search = typeof req.query.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const topic = typeof req.query.topic === 'string' ? req.query.topic : '';
    const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';

    const overrides = await ProblemOverrideModel.find({}).lean();
    const ovMap = new Map(overrides.map((o) => [o.algorithmId, o]));

    const filtered = ALGORITHM_CATALOG.map((a) => {
      const ov = ovMap.get(a.id);
      const published =
        ov && typeof ov.publishedOverride === 'boolean'
          ? ov.publishedOverride
          : a.catalogStatus === 'Production ready';
      return {
        algorithmId: a.id,
        title: ov?.titleOverride ?? a.title,
        originalTitle: a.title,
        shortDescription: ov?.shortDescriptionOverride ?? a.shortDescription,
        problemStatement: ov?.problemStatementOverride ?? a.problemStatement,
        topic: a.topic,
        topicLabel: a.topicLabel,
        difficulty: a.difficulty,
        catalogStatus: a.catalogStatus,
        published,
        hasOverride: Boolean(ov),
        updatedByEmail: ov?.updatedByEmail ?? null,
        updatedAt: ov?.updatedAt ?? null,
      };
    }).filter((item) => {
      if (topic && item.topic !== topic) return false;
      if (statusFilter === 'published' && !item.published) return false;
      if (statusFilter === 'unpublished' && item.published) return false;
      if (
        search &&
        !item.title.toLowerCase().includes(search) &&
        !item.algorithmId.toLowerCase().includes(search)
      ) {
        return false;
      }
      return true;
    });

    const total = filtered.length;
    const paged = filtered.slice((page - 1) * limit, page * limit);

    res.json({
      items: paged,
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  });

  router.patch('/problems/:algorithmId', async (req: AuthenticatedRequest, res) => {
    const algorithmId = String(req.params.algorithmId ?? '');
    const algo = getAlgorithmById(algorithmId);
    if (!algo) {
      res.status(404).json({ code: 'NOT_FOUND', message: 'Problem not found in catalog.' });
      return;
    }

    const parsed = problemUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ code: 'VALIDATION_ERROR', message: 'Invalid problem update payload.' });
      return;
    }

    const updated = await ProblemOverrideModel.findOneAndUpdate(
      { algorithmId },
      {
        $set: {
          ...parsed.data,
          updatedByEmail: req.userEmail ?? 'admin',
        },
      },
      { upsert: true, new: true }
    );

    const action =
      parsed.data.publishedOverride === false
        ? 'unpublish_problem'
        : parsed.data.publishedOverride === true
          ? 'publish_problem'
          : 'edit_problem_content';

    await AdminAuditLogModel.create({
      actorId: req.userId!,
      actorEmail: req.userEmail ?? 'admin',
      action,
      targetType: 'problem',
      targetId: algorithmId,
      details: `${action} on "${algo.title}" (${Object.keys(parsed.data).join(', ')})`,
    });

    res.json({ override: updated });
  });

  // 7. System Health & Telemetry
  router.get('/system-health', async (_req, res) => {
    const dbStart = Date.now();
    let dbState: 'operational' | 'unavailable' = 'unavailable';
    let dbLatencyMs: number | null = null;
    if (isDatabaseConnected()) {
      try {
        await mongoose.connection.db?.admin().ping();
        dbState = 'operational';
        dbLatencyMs = Date.now() - dbStart;
      } catch {
        dbState = 'unavailable';
      }
    }

    let execState: 'operational' | 'degraded' | 'unavailable' | 'not_configured' =
      options.executionProvider.isConfigured() ? 'operational' : 'not_configured';
    let execLatencyMs: number | null = null;
    if (options.executionProvider.isConfigured()) {
      const execStart = Date.now();
      try {
        if (options.executionProvider.name === 'onlinecompiler' && options.env?.ONLINECOMPILER_API_URL) {
          const ping = await fetch(`${options.env.ONLINECOMPILER_API_URL.replace(/\/+$/, '')}/api/compilers/`, {
            signal: AbortSignal.timeout(4000),
          });
          execLatencyMs = Date.now() - execStart;
          execState = ping.ok ? 'operational' : 'degraded';
        } else if (options.env?.JUDGE0_API_URL) {
          const headers: Record<string, string> = {};
          if (options.env.JUDGE0_API_KEY) {
            headers['X-RapidAPI-Key'] = options.env.JUDGE0_API_KEY;
            headers['X-RapidAPI-Host'] = options.env.JUDGE0_API_HOST;
          }
          const ping = await fetch(`${options.env.JUDGE0_API_URL.replace(/\/+$/, '')}/languages`, {
            headers,
            signal: AbortSignal.timeout(4000),
          });
          execLatencyMs = Date.now() - execStart;
          execState = ping.ok ? 'operational' : 'degraded';
        }
      } catch {
        execState = 'degraded';
      }
    }

    const aiConfigured = options.aiTutorProvider?.isConfigured() ?? false;
    const todayIso = new Date().toISOString().slice(0, 10);
    const [usageToday, totalExecEvents, totalAiEvents] = await Promise.all([
      UsageLimitModel.aggregate<{ _id: null; ai: number; exec: number }>([
        { $match: { windowDate: todayIso } },
        { $group: { _id: null, ai: { $sum: '$aiRequests' }, exec: { $sum: '$execRequests' } } },
      ]),
      ActivityEventModel.countDocuments({
        eventType: { $in: ['code_executed', 'solution_submitted'] },
      }),
      ActivityEventModel.countDocuments({ eventType: 'ai_tutor_request' }),
    ]);

    const todayUsage = usageToday[0] ?? { ai: 0, exec: 0 };
    const execQuota = options.executionProvider.getQuotaStatus
      ? await options.executionProvider.getQuotaStatus().catch(() => null)
      : null;

    res.json({
      checkedAt: new Date().toISOString(),
      services: [
        {
          id: 'api',
          name: 'Backend API',
          status: 'operational',
          latencyMs: 0,
          detail: `Uptime ${getApiUptimeSeconds()}s`,
        },
        {
          id: 'database',
          name: 'MongoDB Atlas',
          status: dbState,
          latencyMs: dbLatencyMs,
          detail: dbState === 'operational' ? 'Connected and responding to ping' : 'Not connected',
        },
        {
          id: 'execution',
          name: `Code Execution (${options.executionProvider.name})`,
          status: execState,
          latencyMs: execLatencyMs,
          detail:
            execState === 'not_configured'
              ? 'Execution credentials not configured'
              : execQuota
                ? `Quota ${execQuota.used.toLocaleString()}/${execQuota.quota.toLocaleString()} (${execQuota.monthUtc}) · ${execQuota.activeConcurrent}/${execQuota.maxConcurrent} concurrent`
                : execState === 'operational'
                  ? 'Provider reachable'
                  : 'Provider unreachable or degraded',
        },
        {
          id: 'aiTutor',
          name: `AI Tutor (${options.aiTutorProvider?.name ?? 'none'})`,
          status: aiConfigured ? 'operational' : 'not_configured',
          latencyMs: null,
          detail: aiConfigured
            ? 'API key configured (provider does not expose live quota endpoint)'
            : 'AI provider API key not configured',
        },
      ],
      usage: {
        executionRequestsToday: todayUsage.exec,
        aiRequestsToday: todayUsage.ai,
        totalExecutionEvents: totalExecEvents,
        totalAiTutorEvents: totalAiEvents,
        executionQuota: execQuota,
      },
      recentErrors: getRecentServiceErrors(),
    });
  });

  // 8. Admin Audit Logs
  router.get('/audit-logs', async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit ?? 20)));
    const filter: Record<string, unknown> = {};
    if (typeof req.query.action === 'string' && req.query.action) {
      filter.action = req.query.action;
    }

    const [items, total] = await Promise.all([
      AdminAuditLogModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AdminAuditLogModel.countDocuments(filter),
    ]);

    res.json({
      items: items.map((log) => ({
        id: String(log._id),
        actorEmail: log.actorEmail,
        action: log.action,
        targetType: log.targetType,
        targetId: log.targetId,
        details: log.details,
        createdAt: log.createdAt,
      })),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  });

  return router;
}
