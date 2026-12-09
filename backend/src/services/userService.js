import fs from 'node:fs/promises';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Resume } from '../models/Resume.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { ResumeVersion } from '../models/ResumeVersion.js';
import { JobMatch } from '../models/JobMatch.js';
import { Interview } from '../models/Interview.js';
import { CodingSubmission } from '../models/CodingSubmission.js';
import { QuizResult } from '../models/QuizResult.js';
import { SkillAssessment } from '../models/SkillAssessment.js';
import { LearningRoadmap } from '../models/LearningRoadmap.js';
import { Application } from '../models/Application.js';
import { ChatSession } from '../models/ChatSession.js';
import { Notification } from '../models/Notification.js';
import { UserPracticeProgress } from '../models/UserPracticeProgress.js';
import { Errors } from '../utils/AppError.js';

export function computeProfileCompletion(user) {
  const checks = [
    { key: 'name', label: 'Full Name', done: Boolean(user.name) },
    { key: 'college', label: 'College / University', done: Boolean(user.college) },
    { key: 'degree', label: 'Degree', done: Boolean(user.degree) },
    { key: 'branch', label: 'Branch / Stream', done: Boolean(user.branch) },
    { key: 'graduationYear', label: 'Graduation Year', done: Boolean(user.graduationYear) },
    { key: 'cgpa', label: 'Current CGPA', done: user.cgpa !== null && user.cgpa !== undefined },
    { key: 'preferredRole', label: 'Preferred Job Role', done: Boolean(user.preferredRole) },
    { key: 'skills', label: 'Technical Skills', done: Array.isArray(user.skills) && user.skills.length > 0 }
  ];
  const completedCount = checks.filter((c) => c.done).length;
  return {
    percentage: Math.round((completedCount / checks.length) * 100),
    completedCount,
    totalCount: checks.length,
    missingFields: checks.filter((c) => !c.done).map((c) => c.label)
  };
}

export async function getUserProfile(userId) {
  const user = await User.findById(userId);
  if (!user) throw Errors.notFound('User not found');
  return {
    ...user.toSafeProfile(),
    profileCompletion: computeProfileCompletion(user)
  };
}

export async function updateUserProfile(userId, updates) {
  const user = await User.findById(userId);
  if (!user) throw Errors.notFound('User not found');

  const allowedFields = [
    'name',
    'college',
    'degree',
    'branch',
    'graduationYear',
    'cgpa',
    'preferredRole',
    'skills',
    'location',
    'portfolioUrl',
    'githubUrl',
    'linkedinUrl',
    'photo'
  ];

  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      user[field] = updates[field];
    }
  }

  if (updates.preferences) {
    if (updates.preferences.emailNotifications !== undefined) {
      user.preferences.emailNotifications = updates.preferences.emailNotifications;
    }
    if (updates.preferences.reducedMotion !== undefined) {
      user.preferences.reducedMotion = updates.preferences.reducedMotion;
    }
    if (updates.preferences.aiConsentGiven !== undefined) {
      user.preferences.aiConsentGiven = updates.preferences.aiConsentGiven;
      user.preferences.aiConsentAt = updates.preferences.aiConsentGiven ? new Date() : null;
    }
  }

  await user.save();
  return {
    ...user.toSafeProfile(),
    profileCompletion: computeProfileCompletion(user)
  };
}

export async function changeUserPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash +refreshTokens');
  if (!user) throw Errors.notFound('User not found');

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) {
    throw Errors.badRequest('Current password is incorrect');
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  user.refreshTokens = [];
  await user.save();
  return { message: 'Password updated successfully' };
}

export async function exportUserData(userId) {
  const user = await User.findById(userId);
  if (!user) throw Errors.notFound('User not found');

  const [resumes, analyses, versions, matches, interviews, submissions, quizzes, assessments, roadmaps, applications, chats, notifications] =
    await Promise.all([
      Resume.find({ userId }).lean(),
      ResumeAnalysis.find({ userId }).lean(),
      ResumeVersion.find({ userId }).lean(),
      JobMatch.find({ userId }).lean(),
      Interview.find({ userId }).lean(),
      CodingSubmission.find({ userId }).lean(),
      QuizResult.find({ userId }).lean(),
      SkillAssessment.find({ userId }).lean(),
      LearningRoadmap.find({ userId }).lean(),
      Application.find({ userId }).lean(),
      ChatSession.find({ userId }).lean(),
      Notification.find({ userId }).lean()
    ]);

  return {
    exportedAt: new Date().toISOString(),
    profile: user.toSafeProfile(),
    resumes,
    analyses,
    resumeVersions: versions,
    jobMatches: matches,
    interviews,
    codingSubmissions: submissions,
    aptitudeQuizzes: quizzes,
    skillAssessments: assessments,
    learningRoadmaps: roadmaps,
    applications,
    chatSessions: chats,
    notifications
  };
}

export async function deleteUserAccount(userId, { confirmEmail, password }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw Errors.notFound('User not found');

  if (confirmEmail.toLowerCase().trim() !== user.email) {
    throw Errors.badRequest('Confirmation email does not match your account email');
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    throw Errors.badRequest('Incorrect password');
  }

  // Delete uploaded resume files from disk securely
  const userResumes = await Resume.find({ userId }).lean();
  for (const r of userResumes) {
    if (r.fileMeta?.storedName) {
      const targetPath = path.join(env.uploadDir, path.basename(r.fileMeta.storedName));
      await fs.unlink(targetPath).catch(() => {});
    }
  }

  await Promise.all([
    Resume.deleteMany({ userId }),
    ResumeAnalysis.deleteMany({ userId }),
    ResumeVersion.deleteMany({ userId }),
    JobMatch.deleteMany({ userId }),
    Interview.deleteMany({ userId }),
    CodingSubmission.deleteMany({ userId }),
    QuizResult.deleteMany({ userId }),
    SkillAssessment.deleteMany({ userId }),
    LearningRoadmap.deleteMany({ userId }),
    Application.deleteMany({ userId }),
    ChatSession.deleteMany({ userId }),
    Notification.deleteMany({ userId }),
    UserPracticeProgress.deleteMany({ userId }),
    User.deleteOne({ _id: userId })
  ]);

  return { deleted: true, message: 'Account and all associated personal data have been permanently deleted.' };
}
