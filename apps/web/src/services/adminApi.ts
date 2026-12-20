import { API_BASE } from '@/config/api';
import { ApiRequestError } from './executeApi';

async function adminFetch<T>(
  path: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/admin${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError(`Cannot reach backend at ${API_BASE}.`, 0, 'API_UNREACHABLE');
  }
  const data = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
  if (!res.ok) {
    throw new ApiRequestError(data.message ?? `Request failed (${res.status})`, res.status, data.code);
  }
  return data as T;
}

export interface AdminOverviewResponse {
  range: { preset: 'today' | '7d' | '30d' | 'custom'; start: string; end: string };
  metrics: {
    totalUsers: number;
    newRegistrationsToday: number;
    newRegistrationsInRange: number;
    dau: number;
    wau: number;
    mau: number;
    recentlyActiveUsers: number;
    presenceThresholdMinutes: number;
    totalSubmissions: number;
    acceptedSubmissions: number;
    acceptanceRate: number;
    totalPublishedProblems: number;
    totalCatalogProblems: number;
    problemsCompleted: number;
    aiTutorUsage: number;
    codeExecutionUsage: number;
  };
  activityTrend: Array<{
    date: string;
    total: number;
    submissions: number;
    aiTutor: number;
    completions: number;
  }>;
}

export interface AdminRecentActivityResponse {
  presenceThresholdMinutes: number;
  recentlyActiveUsers: Array<{
    userId: string;
    name: string;
    email: string;
    role: string;
    currentPath: string;
    currentAlgorithmId: string | null;
    lastSeenAt: string;
  }>;
  recentEvents: Array<{
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    algorithmId: string;
    problemTitle: string;
    eventType: string;
    stage: string | null;
    metadata: Record<string, unknown> | null;
    occurredAt: string;
  }>;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  status: 'active' | 'suspended';
  suspendedAt: string | null;
  suspendedReason: string | null;
  lastActiveAt: string;
  createdAt: string;
  problemsSolved: number;
  submissionCount: number;
}

export interface AdminUsersResponse {
  items: AdminUserRow[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminUserDetailResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: 'student' | 'admin';
    status: 'active' | 'suspended';
    suspendedAt: string | null;
    suspendedReason: string | null;
    lastActiveAt: string;
    learningGoals: string;
    createdAt: string;
  };
  stats: {
    solvedCount: number;
    attemptedCount: number;
    revisedCount: number;
    totalSubmissions: number;
  };
  recentSubmissions: Array<{
    _id: string;
    algorithmId: string;
    title: string;
    language: string;
    verdict: string;
    passedCount: number;
    totalCount: number;
    createdAt: string;
  }>;
}

export interface AdminProblemAnalytic {
  algorithmId: string;
  title: string;
  topic: string;
  topicLabel: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  published: boolean;
  catalogStatus: string;
  uniqueUsersOpened: number;
  attempts: number;
  submissions: number;
  acceptedSubmissions: number;
  acceptanceRate: number | null;
  completionRate: number | null;
  avgAttemptsBeforeAcceptance: number | null;
  visualizationUsage: number;
}

export interface AdminProblemAnalyticsResponse {
  items: AdminProblemAnalytic[];
  mostPracticed: AdminProblemAnalytic[];
  lowAcceptance: AdminProblemAnalytic[];
  topicAnalytics: Array<{
    topicId: string;
    label: string;
    problemCount: number;
    publishedCount: number;
    uniqueOpens: number;
    submissions: number;
    acceptedSubmissions: number;
    acceptanceRate: number | null;
  }>;
}

export interface AdminSubmissionsResponse {
  items: Array<{
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    algorithmId: string;
    problemTitle: string;
    language: string;
    verdict: string;
    runtimeMs: number | null;
    memoryKb: number | null;
    passedCount: number;
    totalCount: number;
    createdAt: string;
  }>;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminProblemsResponse {
  items: Array<{
    algorithmId: string;
    title: string;
    originalTitle: string;
    shortDescription: string;
    problemStatement: string;
    topic: string;
    topicLabel: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    catalogStatus: string;
    published: boolean;
    hasOverride: boolean;
    updatedByEmail: string | null;
    updatedAt: string | null;
  }>;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdminSystemHealthResponse {
  checkedAt: string;
  services: Array<{
    id: string;
    name: string;
    status: 'operational' | 'degraded' | 'unavailable' | 'not_configured';
    latencyMs: number | null;
    detail: string;
  }>;
  usage: {
    executionRequestsToday: number;
    aiRequestsToday: number;
    totalExecutionEvents: number;
    totalAiTutorEvents: number;
  };
  recentErrors: Array<{
    id: string;
    service: string;
    message: string;
    code?: string;
    timestamp: string;
  }>;
}

export interface AdminAuditLogsResponse {
  items: Array<{
    id: string;
    actorEmail: string;
    action: string;
    targetType: string;
    targetId: string;
    details: string;
    createdAt: string;
  }>;
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function getAdminOverviewApi(
  token: string,
  params: { range: 'today' | '7d' | '30d' | 'custom'; from?: string; to?: string }
) {
  const qs = new URLSearchParams({ range: params.range });
  if (params.from) qs.set('from', params.from);
  if (params.to) qs.set('to', params.to);
  return adminFetch<AdminOverviewResponse>(`/overview?${qs.toString()}`, token);
}

export function getAdminRecentActivityApi(token: string) {
  return adminFetch<AdminRecentActivityResponse>('/activity/recent', token);
}

export function getAdminUsersApi(
  token: string,
  params: { search?: string; status?: string; page?: number; limit?: number }
) {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.status) qs.set('status', params.status);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  return adminFetch<AdminUsersResponse>(`/users?${qs.toString()}`, token);
}

export function getAdminUserDetailApi(token: string, userId: string) {
  return adminFetch<AdminUserDetailResponse>(`/users/${encodeURIComponent(userId)}`, token);
}

export function updateAdminUserStatusApi(
  token: string,
  userId: string,
  payload: { status: 'active' | 'suspended'; reason?: string }
) {
  return adminFetch(`/users/${encodeURIComponent(userId)}/status`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getAdminProblemAnalyticsApi(
  token: string,
  params: { topic?: string; difficulty?: string; search?: string } = {}
) {
  const qs = new URLSearchParams();
  if (params.topic) qs.set('topic', params.topic);
  if (params.difficulty) qs.set('difficulty', params.difficulty);
  if (params.search) qs.set('search', params.search);
  return adminFetch<AdminProblemAnalyticsResponse>(`/analytics/problems?${qs.toString()}`, token);
}

export function getAdminSubmissionsApi(
  token: string,
  params: {
    language?: string;
    verdict?: string;
    algorithmId?: string;
    from?: string;
    to?: string;
    page?: number;
    limit?: number;
  }
) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  });
  return adminFetch<AdminSubmissionsResponse>(`/submissions?${qs.toString()}`, token);
}

export function getAdminProblemsApi(
  token: string,
  params: { search?: string; topic?: string; status?: string; page?: number; limit?: number }
) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  });
  return adminFetch<AdminProblemsResponse>(`/problems?${qs.toString()}`, token);
}

export function updateAdminProblemApi(
  token: string,
  algorithmId: string,
  payload: {
    publishedOverride?: boolean;
    titleOverride?: string;
    shortDescriptionOverride?: string;
    problemStatementOverride?: string;
  }
) {
  return adminFetch(`/problems/${encodeURIComponent(algorithmId)}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function getAdminSystemHealthApi(token: string) {
  return adminFetch<AdminSystemHealthResponse>('/system-health', token);
}

export function getAdminAuditLogsApi(
  token: string,
  params: { action?: string; page?: number; limit?: number }
) {
  const qs = new URLSearchParams();
  if (params.action) qs.set('action', params.action);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  return adminFetch<AdminAuditLogsResponse>(`/audit-logs?${qs.toString()}`, token);
}
