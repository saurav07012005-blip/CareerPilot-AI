import { User } from '../models/User.js';
import { Resume } from '../models/Resume.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { Interview } from '../models/Interview.js';
import { InterviewQuestion } from '../models/InterviewQuestion.js';
import { CodingQuestion } from '../models/CodingQuestion.js';
import { CodingSubmission } from '../models/CodingSubmission.js';
import { AptitudeQuestion } from '../models/AptitudeQuestion.js';
import { QuizResult } from '../models/QuizResult.js';
import { Application } from '../models/Application.js';
import { Job } from '../models/Job.js';
import { LearningResource } from '../models/LearningResource.js';
import { ReportedContent } from '../models/ReportedContent.js';
import { PlatformSetting } from '../models/PlatformSetting.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { getAIProviderStatus } from '../providers/aiProvider.js';
import { getJudge0Status } from '../providers/judge0Provider.js';
import { getSmtpStatus } from '../providers/smtpProvider.js';
import { getJobApiStatus } from '../providers/jobApiProvider.js';
import { Errors } from '../utils/AppError.js';
import { buildPaginationMeta, parsePagination } from '../utils/pagination.js';
import { escapeRegex } from '../utils/sanitize.js';

export async function recordAdminAudit({ adminId, action, entityType, entityId = '', metadata = {}, req = null }) {
  return AdminAuditLog.create({
    adminId,
    action,
    entityType,
    entityId: String(entityId || ''),
    metadata,
    ipAddress: req?.ip || '',
    userAgent: String(req?.headers?.['user-agent'] || '').slice(0, 200)
  });
}

/**
 * Aggregated platform analytics only — strictly avoids exposing private resume text or chat transcripts.
 */
export async function getAdminAnalytics() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeStudents,
    recentActiveUsers,
    newRegistrations30d,
    totalResumes,
    totalAnalyses,
    totalInterviews,
    totalInterviewQuestions,
    totalCodingQuestions,
    totalCodingSubmissions,
    totalAptitudeQuestions,
    totalQuizzes,
    totalJobs,
    totalApplications,
    openReports
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ role: 'student', isActive: true }),
    User.countDocuments({ lastActiveAt: { $gte: sevenDaysAgo } }),
    User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
    Resume.countDocuments({}),
    ResumeAnalysis.countDocuments({}),
    Interview.countDocuments({ status: 'completed' }),
    InterviewQuestion.countDocuments({ isActive: true }),
    CodingQuestion.countDocuments({ status: 'active' }),
    CodingSubmission.countDocuments({}),
    AptitudeQuestion.countDocuments({ status: 'active' }),
    QuizResult.countDocuments({ status: 'completed' }),
    Job.countDocuments({ status: 'active' }),
    Application.countDocuments({}),
    ReportedContent.countDocuments({ status: { $in: ['open', 'reviewing'] } })
  ]);

  const dailyUsageAgg = await ResumeAnalysis.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        analyses: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  return {
    users: {
      totalUsers,
      activeStudents,
      recentActiveUsers7d: recentActiveUsers,
      newRegistrations30d
    },
    modules: {
      totalResumes,
      totalAnalyses,
      completedInterviews: totalInterviews,
      activeInterviewQuestions: totalInterviewQuestions,
      activeCodingQuestions: totalCodingQuestions,
      codingSubmissions: totalCodingSubmissions,
      activeAptitudeQuestions: totalAptitudeQuestions,
      completedQuizzes: totalQuizzes,
      activeJobs: totalJobs,
      trackedApplications: totalApplications
    },
    moderation: {
      openReports
    },
    trends: {
      dailyAnalyses7d: dailyUsageAgg.map((d) => ({ date: d._id, count: d.analyses }))
    },
    integrations: {
      ai: getAIProviderStatus(),
      judge0: getJudge0Status(),
      smtp: getSmtpStatus(),
      jobApi: getJobApiStatus()
    }
  };
}

export async function listUsersForAdmin(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.isActive !== undefined) filter.isActive = query.isActive === 'true';
  if (query.search) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { college: rx }];
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .select('name email role isActive college degree graduationYear preferredRole emailVerifiedAt lastActiveAt createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    User.countDocuments(filter)
  ]);

  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function updateUserByAdmin(adminId, targetUserId, updates, req) {
  if (String(adminId) === String(targetUserId) && updates.isActive === false) {
    throw Errors.badRequest('Administrators cannot deactivate their own account');
  }
  const user = await User.findById(targetUserId);
  if (!user) throw Errors.notFound('User not found');

  const changed = {};
  if (updates.isActive !== undefined) {
    user.isActive = updates.isActive;
    changed.isActive = updates.isActive;
  }
  if (updates.role !== undefined) {
    user.role = updates.role;
    changed.role = updates.role;
  }
  await user.save();

  await recordAdminAudit({
    adminId,
    action: 'UPDATE_USER',
    entityType: 'User',
    entityId: targetUserId,
    metadata: changed,
    req
  });

  return user.toSafeProfile();
}

// Jobs CRUD
export async function createJobByAdmin(adminId, payload, req) {
  const job = await Job.create({
    ...payload,
    createdBy: adminId,
    source: payload.source || 'admin-curated',
    isDemo: Boolean(payload.isDemo)
  });
  await recordAdminAudit({ adminId, action: 'CREATE_JOB', entityType: 'Job', entityId: job._id, metadata: { title: job.title, company: job.company }, req });
  return job.toObject();
}

export async function updateJobByAdmin(adminId, jobId, updates, req) {
  const job = await Job.findByIdAndUpdate(jobId, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!job) throw Errors.notFound('Job not found');
  await recordAdminAudit({ adminId, action: 'UPDATE_JOB', entityType: 'Job', entityId: jobId, metadata: Object.keys(updates), req });
  return job;
}

export async function deleteOrArchiveJobByAdmin(adminId, jobId, req) {
  const job = await Job.findByIdAndUpdate(jobId, { $set: { status: 'archived' } }, { new: true }).lean();
  if (!job) throw Errors.notFound('Job not found');
  await recordAdminAudit({ adminId, action: 'ARCHIVE_JOB', entityType: 'Job', entityId: jobId, metadata: { title: job.title }, req });
  return job;
}

// Interview Questions CRUD (expandable question bank)
export async function createInterviewQuestionByAdmin(adminId, payload, req) {
  const q = await InterviewQuestion.create(payload);
  await recordAdminAudit({ adminId, action: 'CREATE_INTERVIEW_QUESTION', entityType: 'InterviewQuestion', entityId: q._id, metadata: { category: q.category, difficulty: q.difficulty }, req });
  return q.toObject();
}

export async function updateInterviewQuestionByAdmin(adminId, id, updates, req) {
  const q = await InterviewQuestion.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!q) throw Errors.notFound('Interview question not found');
  await recordAdminAudit({ adminId, action: 'UPDATE_INTERVIEW_QUESTION', entityType: 'InterviewQuestion', entityId: id, metadata: Object.keys(updates), req });
  return q;
}

export async function archiveInterviewQuestionByAdmin(adminId, id, req) {
  const q = await InterviewQuestion.findByIdAndUpdate(id, { $set: { isActive: false } }, { new: true }).lean();
  if (!q) throw Errors.notFound('Interview question not found');
  await recordAdminAudit({ adminId, action: 'ARCHIVE_INTERVIEW_QUESTION', entityType: 'InterviewQuestion', entityId: id, req });
  return q;
}

// Coding Questions CRUD
export async function createCodingQuestionByAdmin(adminId, payload, req) {
  const q = await CodingQuestion.create(payload);
  await recordAdminAudit({ adminId, action: 'CREATE_CODING_QUESTION', entityType: 'CodingQuestion', entityId: q._id, metadata: { title: q.title }, req });
  return q.toObject();
}

export async function updateCodingQuestionByAdmin(adminId, id, updates, req) {
  const q = await CodingQuestion.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!q) throw Errors.notFound('Coding question not found');
  await recordAdminAudit({ adminId, action: 'UPDATE_CODING_QUESTION', entityType: 'CodingQuestion', entityId: id, metadata: Object.keys(updates), req });
  return q;
}

export async function archiveCodingQuestionByAdmin(adminId, id, req) {
  const q = await CodingQuestion.findByIdAndUpdate(id, { $set: { status: 'archived' } }, { new: true }).lean();
  if (!q) throw Errors.notFound('Coding question not found');
  await recordAdminAudit({ adminId, action: 'ARCHIVE_CODING_QUESTION', entityType: 'CodingQuestion', entityId: id, req });
  return q;
}

// Aptitude Questions CRUD
export async function createAptitudeQuestionByAdmin(adminId, payload, req) {
  const q = await AptitudeQuestion.create(payload);
  await recordAdminAudit({ adminId, action: 'CREATE_APTITUDE_QUESTION', entityType: 'AptitudeQuestion', entityId: q._id, metadata: { category: q.category, topic: q.topic }, req });
  return q.toObject();
}

export async function updateAptitudeQuestionByAdmin(adminId, id, updates, req) {
  const q = await AptitudeQuestion.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!q) throw Errors.notFound('Aptitude question not found');
  await recordAdminAudit({ adminId, action: 'UPDATE_APTITUDE_QUESTION', entityType: 'AptitudeQuestion', entityId: id, metadata: Object.keys(updates), req });
  return q;
}

export async function archiveAptitudeQuestionByAdmin(adminId, id, req) {
  const q = await AptitudeQuestion.findByIdAndUpdate(id, { $set: { status: 'archived' } }, { new: true }).lean();
  if (!q) throw Errors.notFound('Aptitude question not found');
  await recordAdminAudit({ adminId, action: 'ARCHIVE_APTITUDE_QUESTION', entityType: 'AptitudeQuestion', entityId: id, req });
  return q;
}

// Learning Resources CRUD
export async function listResources(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  else filter.status = 'active';
  if (query.category) filter.category = query.category;

  const [items, total] = await Promise.all([
    LearningResource.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    LearningResource.countDocuments(filter)
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function createResourceByAdmin(adminId, payload, req) {
  const r = await LearningResource.create({ ...payload, createdBy: adminId });
  await recordAdminAudit({ adminId, action: 'CREATE_RESOURCE', entityType: 'LearningResource', entityId: r._id, metadata: { title: r.title }, req });
  return r.toObject();
}

export async function updateResourceByAdmin(adminId, id, updates, req) {
  const r = await LearningResource.findByIdAndUpdate(id, { $set: updates }, { new: true, runValidators: true }).lean();
  if (!r) throw Errors.notFound('Learning resource not found');
  await recordAdminAudit({ adminId, action: 'UPDATE_RESOURCE', entityType: 'LearningResource', entityId: id, metadata: Object.keys(updates), req });
  return r;
}

export async function archiveResourceByAdmin(adminId, id, req) {
  const r = await LearningResource.findByIdAndUpdate(id, { $set: { status: 'archived' } }, { new: true }).lean();
  if (!r) throw Errors.notFound('Learning resource not found');
  await recordAdminAudit({ adminId, action: 'ARCHIVE_RESOURCE', entityType: 'LearningResource', entityId: id, req });
  return r;
}

// Reported Content & Moderation
export async function createReportByUser(userId, payload) {
  const report = await ReportedContent.create({ ...payload, reporterId: userId });
  return report.toObject();
}

export async function listReportsForAdmin(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;

  const [items, total] = await Promise.all([
    ReportedContent.find(filter).populate('reporterId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ReportedContent.countDocuments(filter)
  ]);
  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}

export async function reviewReportByAdmin(adminId, reportId, { status, resolutionNote }, req) {
  const report = await ReportedContent.findByIdAndUpdate(
    reportId,
    { $set: { status, resolutionNote: resolutionNote || '', reviewedBy: adminId, reviewedAt: new Date() } },
    { new: true }
  ).lean();
  if (!report) throw Errors.notFound('Reported item not found');
  await recordAdminAudit({ adminId, action: 'REVIEW_REPORT', entityType: 'ReportedContent', entityId: reportId, metadata: { status }, req });
  return report;
}

// Optional Integrations Settings (never exposes secrets)
export async function getIntegrationSettingsForAdmin() {
  const settings = await PlatformSetting.find({}).lean();
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  return {
    featureFlags: {
      enableAiFeatures: map.enableAiFeatures ?? true,
      enableJudge0Execution: map.enableJudge0Execution ?? true,
      enableExternalJobApi: map.enableExternalJobApi ?? false,
      enableSmtpEmails: map.enableSmtpEmails ?? true
    },
    providerReadiness: {
      gemini: getAIProviderStatus(),
      judge0: getJudge0Status(),
      smtp: getSmtpStatus(),
      jobApi: getJobApiStatus()
    }
  };
}

export async function updateIntegrationSettingByAdmin(adminId, key, value, req) {
  const allowedKeys = new Set([
    'enableAiFeatures',
    'enableJudge0Execution',
    'enableExternalJobApi',
    'enableSmtpEmails'
  ]);
  if (!allowedKeys.has(key)) {
    throw Errors.badRequest(`Unsupported platform setting key: ${key}`);
  }
  const setting = await PlatformSetting.findOneAndUpdate(
    { key },
    { $set: { value: Boolean(value), updatedBy: adminId } },
    { upsert: true, new: true }
  ).lean();

  await recordAdminAudit({ adminId, action: 'UPDATE_INTEGRATION_SETTING', entityType: 'PlatformSetting', entityId: key, metadata: { value: Boolean(value) }, req });
  return setting;
}

export async function listAuditLogs(query = {}) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.action) filter.action = query.action;
  if (query.entityType) filter.entityType = query.entityType;

  const [items, total] = await Promise.all([
    AdminAuditLog.find(filter)
      .populate('adminId', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AdminAuditLog.countDocuments(filter)
  ]);

  return { items, meta: buildPaginationMeta({ page, limit, total }) };
}
