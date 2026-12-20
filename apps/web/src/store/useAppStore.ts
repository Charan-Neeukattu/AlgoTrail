import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DashboardResponse } from '@/services/learningApi';

export type RevisionConfidence = 'low' | 'medium' | 'high';

export interface RevisionItem {
  algoId: string;
  confidence: RevisionConfidence;
  addedAt: string;
  lastReviewedAt?: string;
}

export interface VisitRecord {
  algoId: string;
  visitedAt: string;
}

export type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated';

export interface AuthUserProfile {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  learningGoals?: string;
  createdAt?: string;
}

interface AppState {
  theme: 'dark' | 'light';
  highContrast: boolean;
  completedIds: string[];
  visualizedIds: string[];
  bookmarkedIds: string[];
  revisionList: RevisionItem[];
  recentVisits: VisitRecord[];
  activityDates: string[];
  codeDrafts: Record<string, string>;
  personalNotes: Record<string, string>;
  submissionStatus: Record<string, string>;
  submissionHistory: Array<{
    id: string;
    algoId: string;
    language: string;
    verdict: string;
    passedCount: number;
    totalCount: number;
    timestamp: string;
  }>;
  authStatus: AuthStatus;
  authUser: AuthUserProfile | null;
  accessToken: string | null;

  toggleTheme: () => void;
  toggleHighContrast: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setAuthStatus: (status: AuthStatus) => void;
  setAuth: (user: AuthUserProfile, accessToken: string) => void;
  updateAuthUser: (patch: Partial<AuthUserProfile>) => void;
  hydrateFromDashboard: (dashboard: DashboardResponse) => void;
  clearAuth: () => void;
  recordVisit: (algoId: string) => void;
  markVisualized: (algoId: string) => void;
  toggleCompleted: (algoId: string) => void;
  toggleBookmark: (algoId: string) => void;
  addToRevision: (algoId: string) => void;
  removeFromRevision: (algoId: string) => void;
  updateRevisionConfidence: (algoId: string, confidence: RevisionConfidence) => void;
  saveCodeDraft: (algoId: string, language: string, code: string) => void;
  clearCodeDraft: (algoId: string, language: string) => void;
  setPersonalNote: (algoId: string, note: string) => void;
  setSubmissionStatus: (algoId: string, status: string) => void;
  addSubmissionRecord: (record: {
    algoId: string;
    language: string;
    verdict: string;
    passedCount: number;
    totalCount: number;
  }) => void;
  resetProgress: () => void;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function appendActivityDate(dates: string[]): string[] {
  const today = todayIsoDate();
  return dates.includes(today) ? dates : [...dates, today].sort();
}

export function calculateStreak(activityDates: string[]): number {
  if (activityDates.length === 0) return 0;
  const set = new Set(activityDates);
  const today = new Date();
  let cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const todayStr = cursor.toISOString().slice(0, 10);

  // Allow streak to start from today or yesterday if today has no activity yet
  if (!set.has(todayStr)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let streak = 0;
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'light',
      highContrast: false,
      completedIds: [],
      visualizedIds: [],
      bookmarkedIds: [],
      revisionList: [],
      recentVisits: [],
      activityDates: [],
      codeDrafts: {},
      personalNotes: {},
      submissionStatus: {},
      submissionHistory: [],
      authStatus: 'checking',
      authUser: null,
      accessToken: null,

      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),

      toggleHighContrast: () =>
        set((state) => ({ highContrast: !state.highContrast })),

      setTheme: (theme) => set({ theme }),

      setAuthStatus: (authStatus) => set({ authStatus }),

      setAuth: (authUser, accessToken) =>
        set((state) => {
          const isDifferentUser = Boolean(state.authUser && state.authUser.id !== authUser.id);
          if (isDifferentUser) {
            return {
              authUser,
              accessToken,
              authStatus: 'authenticated',
              completedIds: [],
              visualizedIds: [],
              bookmarkedIds: [],
              revisionList: [],
              recentVisits: [],
              activityDates: [],
              codeDrafts: {},
              personalNotes: {},
              submissionStatus: {},
              submissionHistory: [],
            };
          }
          return { authUser, accessToken, authStatus: 'authenticated' };
        }),

      hydrateFromDashboard: (dashboard) =>
        set(() => {
          const completedIds = dashboard.progressRecords
            .filter((p) => ['solved', 'accepted', 'manually_completed'].includes(p.status))
            .map((p) => p.algorithmId);
          const visualizedIds = dashboard.progressRecords
            .filter((p) => p.status === 'visualized' || Boolean(p.acceptedAt))
            .map((p) => p.algorithmId);
          const bookmarkedIds = dashboard.bookmarks.map((b) => b.algorithmId);
          const revisionList = dashboard.revisionQueue.map((r) => ({
            algoId: r.algorithmId,
            confidence: r.confidence,
            addedAt: r.dueDate,
            lastReviewedAt: r.lastReviewedAt,
          }));
          const recentVisits = dashboard.recentlyStudied.map((r) => ({
            algoId: r.algorithmId,
            visitedAt: r.lastStudiedAt,
          }));
          const activityDates = dashboard.activityHeatmap.map((a) => a.date);
          const personalNotes: Record<string, string> = {};
          for (const b of dashboard.bookmarks) {
            if (b.notes) personalNotes[b.algorithmId] = b.notes;
          }
          for (const r of dashboard.revisionQueue) {
            if (r.notes) personalNotes[r.algorithmId] = r.notes;
          }
          const submissionStatus: Record<string, string> = {};
          for (const s of dashboard.recentSubmissions) {
            if (!submissionStatus[s.algorithmId]) {
              submissionStatus[s.algorithmId] = s.verdict;
            }
          }
          const submissionHistory = dashboard.recentSubmissions.map((s, idx) => ({
            id: s._id ?? `sub-${idx}`,
            algoId: s.algorithmId,
            language: s.language,
            verdict: s.verdict,
            passedCount: s.passedCount,
            totalCount: s.totalCount,
            timestamp: s.createdAt,
          }));
          return {
            completedIds,
            visualizedIds,
            bookmarkedIds,
            revisionList,
            recentVisits,
            activityDates,
            personalNotes,
            submissionStatus,
            submissionHistory,
          };
        }),

      updateAuthUser: (patch) =>
        set((state) => ({
          authUser: state.authUser ? { ...state.authUser, ...patch } : null,
        })),

      clearAuth: () =>
        set({
          authStatus: 'unauthenticated',
          authUser: null,
          accessToken: null,
          completedIds: [],
          visualizedIds: [],
          bookmarkedIds: [],
          revisionList: [],
          recentVisits: [],
          activityDates: [],
          codeDrafts: {},
          personalNotes: {},
          submissionStatus: {},
          submissionHistory: [],
        }),

      recordVisit: (algoId) =>
        set((state) => {
          const filtered = state.recentVisits.filter((v) => v.algoId !== algoId);
          const nextVisits = [{ algoId, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 10);
          return {
            recentVisits: nextVisits,
            activityDates: appendActivityDate(state.activityDates),
          };
        }),

      markVisualized: (algoId) =>
        set((state) => ({
          visualizedIds: state.visualizedIds.includes(algoId)
            ? state.visualizedIds
            : [...state.visualizedIds, algoId],
          activityDates: appendActivityDate(state.activityDates),
        })),

      toggleCompleted: (algoId) =>
        set((state) => {
          const exists = state.completedIds.includes(algoId);
          return {
            completedIds: exists
              ? state.completedIds.filter((id) => id !== algoId)
              : [...state.completedIds, algoId],
            activityDates: appendActivityDate(state.activityDates),
          };
        }),

      toggleBookmark: (algoId) =>
        set((state) => {
          const exists = state.bookmarkedIds.includes(algoId);
          return {
            bookmarkedIds: exists
              ? state.bookmarkedIds.filter((id) => id !== algoId)
              : [...state.bookmarkedIds, algoId],
          };
        }),

      addToRevision: (algoId) =>
        set((state) => {
          if (state.revisionList.some((r) => r.algoId === algoId)) return state;
          return {
            revisionList: [
              ...state.revisionList,
              { algoId, confidence: 'low', addedAt: new Date().toISOString() },
            ],
          };
        }),

      removeFromRevision: (algoId) =>
        set((state) => ({
          revisionList: state.revisionList.filter((r) => r.algoId !== algoId),
        })),

      updateRevisionConfidence: (algoId, confidence) =>
        set((state) => ({
          revisionList: state.revisionList.map((r) =>
            r.algoId === algoId ? { ...r, confidence, lastReviewedAt: new Date().toISOString() } : r
          ),
          activityDates: appendActivityDate(state.activityDates),
        })),

      saveCodeDraft: (algoId, language, code) =>
        set((state) => ({
          codeDrafts: { ...state.codeDrafts, [`${algoId}:${language}`]: code },
        })),

      clearCodeDraft: (algoId, language) =>
        set((state) => {
          const next = { ...state.codeDrafts };
          delete next[`${algoId}:${language}`];
          return { codeDrafts: next };
        }),

      setPersonalNote: (algoId, note) =>
        set((state) => {
          const next = { ...(state.personalNotes ?? {}) };
          if (note.trim() === '') delete next[algoId];
          else next[algoId] = note;
          return { personalNotes: next };
        }),

      setSubmissionStatus: (algoId, status) =>
        set((state) => ({
          submissionStatus: { ...(state.submissionStatus ?? {}), [algoId]: status },
        })),

      addSubmissionRecord: (record) =>
        set((state) => ({
          submissionHistory: [
            {
              ...record,
              id: `sub-${Date.now()}`,
              timestamp: new Date().toISOString(),
            },
            ...(state.submissionHistory ?? []),
          ].slice(0, 30),
          submissionStatus: {
            ...(state.submissionStatus ?? {}),
            [record.algoId]: record.verdict,
          },
          activityDates: appendActivityDate(state.activityDates),
        })),

      resetProgress: () =>
        set({
          completedIds: [],
          visualizedIds: [],
          bookmarkedIds: [],
          revisionList: [],
          recentVisits: [],
          activityDates: [],
        }),
    }),
    {
      name: 'algotrail-storage-v1',
      partialize: (state) => ({
        theme: state.theme,
        highContrast: state.highContrast,
      }),
    }
  )
);
