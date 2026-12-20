import { API_BASE } from '@/config/api';
import { ApiRequestError } from './executeApi';

export function getBrowserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export interface DashboardActivityDay {
  date: string;
  count: number;
  problem_completed: number;
  solution_submitted: number;
  stage_completed: number;
  revision_completed: number;
}

export interface DashboardTopicCompletion {
  topicId: string;
  label: string;
  solved: number;
  attempted: number;
  total: number;
}

export interface DashboardRevisionItem {
  algorithmId: string;
  title: string;
  topic: string;
  topicLabel: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  confidence: 'low' | 'medium' | 'high';
  notes: string;
  lastReviewedAt?: string;
  dueDate: string;
  isDue: boolean;
}

export interface DashboardBookmarkItem {
  algorithmId: string;
  title: string;
  topic: string;
  topicLabel: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  notes: string;
}

export interface DashboardSubmissionItem {
  _id?: string;
  algorithmId: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  language: string;
  verdict: string;
  passedCount: number;
  totalCount: number;
  runtimeMs: number | null;
  createdAt: string;
}

export interface DashboardRecentStudy {
  algorithmId: string;
  title: string;
  topicLabel: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  status: string;
  lastStudiedAt: string;
}

export interface DashboardProgressRecord {
  algorithmId: string;
  status: 'viewed' | 'attempted' | 'visualized' | 'manually_completed' | 'accepted' | 'solved';
  viewedAt?: string;
  attemptedAt?: string;
  manuallyCompletedAt?: string;
  acceptedAt?: string;
  revisedAt?: string;
  lastStudiedAt: string;
}

export interface DashboardResponse {
  timezone: string;
  stats: {
    viewedCount: number;
    attemptedCount: number;
    solvedCount: number;
    acceptedCount: number;
    manuallyCompletedCount: number;
    revisedCount: number;
    totalCatalog: number;
    totalPublished: number;
    streak: number;
    currentStreak: number;
    longestStreak: number;
    activeDays: number;
    weeklyGoal: number;
    weeklyCompleted: number;
    totalLearningMinutes: number;
    bookmarksCount: number;
    revisionCount: number;
    dueRevisionCount: number;
  };
  activityHeatmap: DashboardActivityDay[];
  topicCompletion: DashboardTopicCompletion[];
  recommendedNext: Array<{
    id: string;
    title: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    topicLabel: string;
  }>;
  progressRecords: DashboardProgressRecord[];
  recentlyStudied: DashboardRecentStudy[];
  bookmarks: DashboardBookmarkItem[];
  revisionQueue: DashboardRevisionItem[];
  recentSubmissions: DashboardSubmissionItem[];
}

async function learningFetch<T>(
  path: string,
  accessToken: string,
  options: RequestInit = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        ...(options.headers ?? {}),
      },
    });
  } catch {
    throw new ApiRequestError(
      `Cannot reach backend at ${API_BASE}.`,
      0,
      'API_UNREACHABLE'
    );
  }
  const data = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
  if (!res.ok) {
    throw new ApiRequestError(data.message ?? `Request failed (${res.status})`, res.status, data.code);
  }
  return data as T;
}

export function fetchDashboardApi(accessToken: string, timezone = getBrowserTimeZone()) {
  const params = new URLSearchParams({ tz: timezone });
  return learningFetch<DashboardResponse>(`/learning/dashboard?${params.toString()}`, accessToken, {
    method: 'GET',
  });
}

export function syncProgressApi(
  accessToken: string,
  payload: {
    algorithmId: string;
    status: 'viewed' | 'attempted' | 'visualized' | 'manually_completed' | 'accepted' | 'solved';
    lastApproach?: string;
    timeSpentSec?: number;
    unmarkComplete?: boolean;
    timezone?: string;
  }
) {
  return learningFetch('/learning/progress', accessToken, {
    method: 'POST',
    body: JSON.stringify({ timezone: getBrowserTimeZone(), ...payload }),
  });
}

export function syncActivityApi(
  accessToken: string,
  payload: {
    algorithmId: string;
    eventType: 'problem_completed' | 'stage_completed' | 'revision_completed';
    stage?: string;
    timezone?: string;
  }
) {
  return learningFetch('/learning/activity', accessToken, {
    method: 'POST',
    body: JSON.stringify({ timezone: getBrowserTimeZone(), ...payload }),
  });
}

export function addBookmarkApi(accessToken: string, algorithmId: string, notes = '') {
  return learningFetch('/learning/bookmarks', accessToken, {
    method: 'POST',
    body: JSON.stringify({ algorithmId, notes }),
  });
}

export function removeBookmarkApi(accessToken: string, algorithmId: string) {
  return learningFetch(`/learning/bookmarks/${encodeURIComponent(algorithmId)}`, accessToken, {
    method: 'DELETE',
  });
}

export function upsertRevisionApi(
  accessToken: string,
  payload: {
    algorithmId: string;
    confidence: 'low' | 'medium' | 'high';
    notes?: string;
    markReviewed?: boolean;
    timezone?: string;
  }
) {
  return learningFetch('/learning/revision', accessToken, {
    method: 'POST',
    body: JSON.stringify({ timezone: getBrowserTimeZone(), ...payload }),
  });
}

export function removeRevisionApi(accessToken: string, algorithmId: string) {
  return learningFetch(`/learning/revision/${encodeURIComponent(algorithmId)}`, accessToken, {
    method: 'DELETE',
  });
}

export function updateLearningPreferencesApi(
  accessToken: string,
  payload: { weeklyGoal?: number; timezone?: string }
) {
  return learningFetch('/learning/preferences', accessToken, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function sendHeartbeatApi(
  accessToken: string,
  payload: { path: string; algorithmId?: string }
) {
  return learningFetch('/learning/heartbeat', accessToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
