import mongoose, { Schema, type Types } from 'mongoose';
import { SUPPORTED_LANGUAGE_IDS, type SupportedLanguageId } from '@algovision/engine';

// 1. Users
export interface IUser {
  email: string;
  name: string;
  passwordHash?: string;
  googleId?: string;
  role: 'student' | 'admin';
  status: 'active' | 'suspended';
  emailVerified?: boolean;
  emailVerifiedAt?: Date;
  suspendedAt?: Date;
  suspendedReason?: string;
  lastActiveAt?: Date;
  learningGoals?: string;
  refreshTokenHashes?: string[];
  resetTokenHash?: string;
  resetTokenExpiresAt?: Date;
  createdAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    passwordHash: { type: String },
    googleId: { type: String, sparse: true, unique: true },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true },
    emailVerified: { type: Boolean, default: false, index: true },
    emailVerifiedAt: { type: Date },
    suspendedAt: { type: Date },
    suspendedReason: { type: String, maxlength: 300 },
    lastActiveAt: { type: Date, index: true },
    learningGoals: { type: String, default: '', maxlength: 500 },
    refreshTokenHashes: { type: [String], default: [] },
    resetTokenHash: { type: String },
    resetTokenExpiresAt: { type: Date },
  },
  { timestamps: true }
);

export const UserModel =
  (mongoose.models.User as mongoose.Model<IUser> | undefined) ??
  mongoose.model<IUser>('User', userSchema);

// 2. Problems
export interface IProblem {
  algorithmId: string;
  slug: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prerequisites: string[];
  roadmapTrack: 'Beginner' | 'Intermediate' | 'Advanced' | 'Interview Prep';
}

const problemSchema = new Schema<IProblem>(
  {
    algorithmId: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    topic: { type: String, required: true, index: true },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true, index: true },
    prerequisites: { type: [String], default: [] },
    roadmapTrack: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Interview Prep'],
      default: 'Beginner',
    },
  },
  { timestamps: true }
);

export const ProblemModel =
  (mongoose.models.Problem as mongoose.Model<IProblem> | undefined) ??
  mongoose.model<IProblem>('Problem', problemSchema);

// 3. Algorithm Metadata
export interface IAlgorithmMeta {
  algorithmId: string;
  visualizerKind: string;
  approachIds: string[];
  catalogStatus: string;
}

const algorithmMetaSchema = new Schema<IAlgorithmMeta>(
  {
    algorithmId: { type: String, required: true, unique: true },
    visualizerKind: { type: String, required: true },
    approachIds: { type: [String], default: [] },
    catalogStatus: { type: String, default: 'Production ready' },
  },
  { timestamps: true }
);

export const AlgorithmMetaModel =
  (mongoose.models.AlgorithmMeta as mongoose.Model<IAlgorithmMeta> | undefined) ??
  mongoose.model<IAlgorithmMeta>('AlgorithmMeta', algorithmMetaSchema);

// 4. User Progress
export type ProgressStatus =
  | 'viewed'
  | 'attempted'
  | 'visualized'
  | 'manually_completed'
  | 'accepted'
  | 'solved';

export interface IUserProgress {
  userId: Types.ObjectId;
  algorithmId: string;
  status: ProgressStatus;
  lastApproach?: string;
  timeSpentSec: number;
  attemptsCount: number;
  lastStudiedAt: Date;
  viewedAt?: Date;
  attemptedAt?: Date;
  manuallyCompletedAt?: Date;
  acceptedAt?: Date;
  revisedAt?: Date;
}

const userProgressSchema = new Schema<IUserProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    status: {
      type: String,
      enum: ['viewed', 'attempted', 'visualized', 'manually_completed', 'accepted', 'solved'],
      default: 'viewed',
    },
    lastApproach: { type: String },
    timeSpentSec: { type: Number, default: 0, min: 0 },
    attemptsCount: { type: Number, default: 1, min: 1 },
    lastStudiedAt: { type: Date, default: Date.now },
    viewedAt: { type: Date },
    attemptedAt: { type: Date },
    manuallyCompletedAt: { type: Date },
    acceptedAt: { type: Date },
    revisedAt: { type: Date },
  },
  { timestamps: true }
);
userProgressSchema.index({ userId: 1, algorithmId: 1 }, { unique: true });
userProgressSchema.index({ userId: 1, lastStudiedAt: -1 });

export const UserProgressModel =
  (mongoose.models.UserProgress as mongoose.Model<IUserProgress> | undefined) ??
  mongoose.model<IUserProgress>('UserProgress', userProgressSchema);

// 5. Bookmarks
export interface IBookmark {
  userId: Types.ObjectId;
  algorithmId: string;
  notes: string;
}

const bookmarkSchema = new Schema<IBookmark>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    notes: { type: String, default: '', maxlength: 2000 },
  },
  { timestamps: true }
);
bookmarkSchema.index({ userId: 1, algorithmId: 1 }, { unique: true });

export const BookmarkModel =
  (mongoose.models.Bookmark as mongoose.Model<IBookmark> | undefined) ??
  mongoose.model<IBookmark>('Bookmark', bookmarkSchema);

// 6. Code Submissions
export interface ISubmission {
  userId: Types.ObjectId;
  algorithmId: string;
  language: SupportedLanguageId;
  code: string;
  verdict: string;
  runtimeMs: number | null;
  memoryKb: number | null;
  passedCount: number;
  totalCount: number;
}

const submissionSchema = new Schema<ISubmission>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    language: { type: String, enum: [...SUPPORTED_LANGUAGE_IDS], required: true },
    code: { type: String, required: true },
    verdict: { type: String, required: true },
    runtimeMs: { type: Number, default: null },
    memoryKb: { type: Number, default: null },
    passedCount: { type: Number, default: 0 },
    totalCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);
submissionSchema.index({ userId: 1, createdAt: -1 });
submissionSchema.index({ userId: 1, algorithmId: 1, createdAt: -1 });

export const SubmissionModel =
  (mongoose.models.Submission as mongoose.Model<ISubmission> | undefined) ??
  mongoose.model<ISubmission>('Submission', submissionSchema);

// 7. Saved Code Drafts
export interface ICodeDraft {
  userId: Types.ObjectId;
  algorithmId: string;
  language: SupportedLanguageId;
  code: string;
}

const codeDraftSchema = new Schema<ICodeDraft>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    language: { type: String, enum: [...SUPPORTED_LANGUAGE_IDS], required: true },
    code: { type: String, required: true },
  },
  { timestamps: true }
);
codeDraftSchema.index({ userId: 1, algorithmId: 1, language: 1 }, { unique: true });

export const CodeDraftModel =
  (mongoose.models.CodeDraft as mongoose.Model<ICodeDraft> | undefined) ??
  mongoose.model<ICodeDraft>('CodeDraft', codeDraftSchema);

// 8. Learning Sessions
export interface ILearningSession {
  userId: Types.ObjectId;
  algorithmId: string;
  activityDate: string; // YYYY-MM-DD
  durationSec: number;
}

const learningSessionSchema = new Schema<ILearningSession>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    activityDate: { type: String, required: true },
    durationSec: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);
learningSessionSchema.index({ userId: 1, activityDate: -1 });

export const LearningSessionModel =
  (mongoose.models.LearningSession as mongoose.Model<ILearningSession> | undefined) ??
  mongoose.model<ILearningSession>('LearningSession', learningSessionSchema);

// 9. Chat Conversations
export interface IChatConversation {
  userId: Types.ObjectId;
  algorithmId: string;
  tutorMode: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string; createdAt: Date }>;
}

const chatConversationSchema = new Schema<IChatConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    tutorMode: { type: String, default: 'beginner' },
    messages: [
      {
        role: { type: String, enum: ['user', 'assistant'], required: true },
        content: { type: String, required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);
chatConversationSchema.index({ userId: 1, algorithmId: 1, updatedAt: -1 });

export const ChatConversationModel =
  (mongoose.models.ChatConversation as mongoose.Model<IChatConversation> | undefined) ??
  mongoose.model<IChatConversation>('ChatConversation', chatConversationSchema);

// 10. Revision Lists
export interface IRevisionItem {
  userId: Types.ObjectId;
  algorithmId: string;
  confidence: 'low' | 'medium' | 'high';
  notes: string;
  lastReviewedAt?: Date;
  dueDate: Date;
}

const revisionItemSchema = new Schema<IRevisionItem>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    confidence: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    notes: { type: String, default: '', maxlength: 2000 },
    lastReviewedAt: { type: Date },
    dueDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
revisionItemSchema.index({ userId: 1, algorithmId: 1 }, { unique: true });

export const RevisionItemModel =
  (mongoose.models.RevisionItem as mongoose.Model<IRevisionItem> | undefined) ??
  mongoose.model<IRevisionItem>('RevisionItem', revisionItemSchema);

// 11. User Preferences
export interface IUserPreference {
  userId: Types.ObjectId;
  theme: 'dark' | 'light';
  preferredLanguage: SupportedLanguageId;
  tutorMode: string;
  timezone: string;
  weeklyGoal: number;
}

const userPreferenceSchema = new Schema<IUserPreference>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    theme: { type: String, enum: ['dark', 'light'], default: 'light' },
    preferredLanguage: { type: String, enum: [...SUPPORTED_LANGUAGE_IDS], default: 'cpp' },
    tutorMode: { type: String, default: 'beginner' },
    timezone: { type: String, default: 'UTC', maxlength: 80 },
    weeklyGoal: { type: Number, default: 5, min: 1, max: 50 },
  },
  { timestamps: true }
);

export const UserPreferenceModel =
  (mongoose.models.UserPreference as mongoose.Model<IUserPreference> | undefined) ??
  mongoose.model<IUserPreference>('UserPreference', userPreferenceSchema);

// 13. Deduplicated Activity Events (for Heatmap, Weekly Goal & Admin Analytics)
export type ActivityEventType =
  | 'user_registered'
  | 'user_login'
  | 'problem_opened'
  | 'stage_completed'
  | 'visualization_completed'
  | 'code_executed'
  | 'solution_submitted'
  | 'verdict_received'
  | 'problem_completed'
  | 'revision_completed'
  | 'ai_tutor_request';

export interface IActivityEvent {
  userId: Types.ObjectId;
  algorithmId: string;
  eventType: ActivityEventType;
  stage?: string;
  metadata?: Record<string, string | number | boolean>;
  dedupeKey: string;
  occurredAt: Date;
}

const activityEventSchema = new Schema<IActivityEvent>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    algorithmId: { type: String, required: true },
    eventType: {
      type: String,
      enum: [
        'user_registered',
        'user_login',
        'problem_opened',
        'stage_completed',
        'visualization_completed',
        'code_executed',
        'solution_submitted',
        'verdict_received',
        'problem_completed',
        'revision_completed',
        'ai_tutor_request',
      ],
      required: true,
    },
    stage: { type: String, maxlength: 40 },
    metadata: { type: Schema.Types.Mixed },
    dedupeKey: { type: String, required: true },
    occurredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
activityEventSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true });
activityEventSchema.index({ userId: 1, occurredAt: -1 });
activityEventSchema.index({ eventType: 1, occurredAt: -1 });
activityEventSchema.index({ algorithmId: 1, eventType: 1, occurredAt: -1 });

export const ActivityEventModel =
  (mongoose.models.ActivityEvent as mongoose.Model<IActivityEvent> | undefined) ??
  mongoose.model<IActivityEvent>('ActivityEvent', activityEventSchema);

// 14. Throttled User Presence (for Recently Active Users within 5-minute threshold)
export interface IUserPresence {
  userId: Types.ObjectId;
  lastSeenAt: Date;
  currentPath?: string;
  currentAlgorithmId?: string;
}

const userPresenceSchema = new Schema<IUserPresence>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    lastSeenAt: { type: Date, default: Date.now, index: true },
    currentPath: { type: String, maxlength: 200 },
    currentAlgorithmId: { type: String, maxlength: 100 },
  },
  { timestamps: true }
);

export const UserPresenceModel =
  (mongoose.models.UserPresence as mongoose.Model<IUserPresence> | undefined) ??
  mongoose.model<IUserPresence>('UserPresence', userPresenceSchema);

// 15. Admin Audit Logs
export type AdminAuditAction =
  | 'promote_admin'
  | 'suspend_user'
  | 'reactivate_user'
  | 'edit_problem_content'
  | 'unpublish_problem'
  | 'publish_problem';

export interface IAdminAuditLog {
  actorId: string;
  actorEmail: string;
  action: AdminAuditAction;
  targetType: 'user' | 'problem';
  targetId: string;
  details: string;
  createdAt?: Date;
}

const adminAuditLogSchema = new Schema<IAdminAuditLog>(
  {
    actorId: { type: String, required: true },
    actorEmail: { type: String, required: true },
    action: {
      type: String,
      enum: [
        'promote_admin',
        'suspend_user',
        'reactivate_user',
        'edit_problem_content',
        'unpublish_problem',
        'publish_problem',
      ],
      required: true,
    },
    targetType: { type: String, enum: ['user', 'problem'], required: true },
    targetId: { type: String, required: true },
    details: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
);
adminAuditLogSchema.index({ createdAt: -1 });
adminAuditLogSchema.index({ action: 1, createdAt: -1 });

export const AdminAuditLogModel =
  (mongoose.models.AdminAuditLog as mongoose.Model<IAdminAuditLog> | undefined) ??
  mongoose.model<IAdminAuditLog>('AdminAuditLog', adminAuditLogSchema);

// 16. Problem Content & Publication Overrides (preserves IDs and student progress)
export interface IProblemOverride {
  algorithmId: string;
  publishedOverride?: boolean;
  titleOverride?: string;
  shortDescriptionOverride?: string;
  problemStatementOverride?: string;
  updatedByEmail?: string;
  updatedAt?: Date;
}

const problemOverrideSchema = new Schema<IProblemOverride>(
  {
    algorithmId: { type: String, required: true, unique: true },
    publishedOverride: { type: Boolean },
    titleOverride: { type: String, maxlength: 160 },
    shortDescriptionOverride: { type: String, maxlength: 500 },
    problemStatementOverride: { type: String, maxlength: 4000 },
    updatedByEmail: { type: String, maxlength: 120 },
  },
  { timestamps: true }
);

export const ProblemOverrideModel =
  (mongoose.models.ProblemOverride as mongoose.Model<IProblemOverride> | undefined) ??
  mongoose.model<IProblemOverride>('ProblemOverride', problemOverrideSchema);

// 12. Usage Limits
export interface IUsageLimit {
  subjectKey: string;
  windowDate: string;
  aiRequests: number;
  execRequests: number;
}

const usageLimitSchema = new Schema<IUsageLimit>(
  {
    subjectKey: { type: String, required: true },
    windowDate: { type: String, required: true },
    aiRequests: { type: Number, default: 0 },
    execRequests: { type: Number, default: 0 },
  },
  { timestamps: true }
);
usageLimitSchema.index({ subjectKey: 1, windowDate: 1 }, { unique: true });

export const UsageLimitModel =
  (mongoose.models.UsageLimit as mongoose.Model<IUsageLimit> | undefined) ??
  mongoose.model<IUsageLimit>('UsageLimit', usageLimitSchema);

// 13. Email OTP Verification & Password Recovery
export type OtpPurpose = 'register' | 'login_verify' | 'password_reset';

export interface IEmailOtp {
  email: string;
  purpose: OtpPurpose;
  otpHash: string;
  expiresAt: Date;
  lastSentAt: Date;
  attempts: number;
  consumedAt?: Date;
  resetAuthTokenHash?: string;
  resetAuthExpiresAt?: Date;
  resetAuthConsumedAt?: Date;
  createdAt?: Date;
}

const emailOtpSchema = new Schema<IEmailOtp>(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    purpose: { type: String, enum: ['register', 'login_verify', 'password_reset'], required: true, index: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    lastSentAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    consumedAt: { type: Date },
    resetAuthTokenHash: { type: String },
    resetAuthExpiresAt: { type: Date },
    resetAuthConsumedAt: { type: Date },
  },
  { timestamps: true }
);
emailOtpSchema.index({ email: 1, purpose: 1, createdAt: -1 });
// TTL cleanup 24h after expiry
emailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 86400 });

export const EmailOtpModel =
  (mongoose.models.EmailOtp as mongoose.Model<IEmailOtp> | undefined) ??
  mongoose.model<IEmailOtp>('EmailOtp', emailOtpSchema);
