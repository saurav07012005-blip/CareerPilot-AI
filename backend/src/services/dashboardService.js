import { Resume } from '../models/Resume.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { ResumeVersion } from '../models/ResumeVersion.js';
import { Interview } from '../models/Interview.js';
import { CodingSubmission } from '../models/CodingSubmission.js';
import { QuizResult } from '../models/QuizResult.js';
import { LearningRoadmap } from '../models/LearningRoadmap.js';
import { Application, APPLICATION_STATUSES } from '../models/Application.js';
import { Notification } from '../models/Notification.js';
import { computeProfileCompletion } from './userService.js';

export async function getStudentDashboard(user) {
  const userId = user._id;
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const [
    resumesCount,
    versionsCount,
    recentAnalyses,
    completedInterviews,
    acceptedSubmissions,
    allSubmissionsCount,
    completedQuizzes,
    roadmaps,
    applications,
    unreadNotifications
  ] = await Promise.all([
    Resume.countDocuments({ userId, status: 'active' }),
    ResumeVersion.countDocuments({ userId }),
    ResumeAnalysis.find({ userId }).sort({ createdAt: -1 }).limit(10).lean(),
    Interview.find({ userId, status: 'completed' }).sort({ completedAt: -1 }).limit(10).lean(),
    CodingSubmission.find({ userId, status: 'accepted' }).select('questionId submittedAt').lean(),
    CodingSubmission.countDocuments({ userId }),
    QuizResult.find({ userId, status: 'completed' }).sort({ completedAt: -1 }).limit(10).lean(),
    LearningRoadmap.find({ userId }).sort({ updatedAt: -1 }).limit(3).lean(),
    Application.find({ userId }).sort({ updatedAt: -1 }).lean(),
    Notification.countDocuments({ userId, readAt: null })
  ]);

  const profileCompletion = computeProfileCompletion(user);
  const latestAnalysis = recentAnalyses[0] || null;

  const avgInterviewScore =
    completedInterviews.length > 0
      ? Math.round(completedInterviews.reduce((s, i) => s + (i.totalScore || 0), 0) / completedInterviews.length)
      : null;

  const solvedQuestionIds = new Set(acceptedSubmissions.map((s) => String(s.questionId)));

  const avgQuizAccuracy =
    completedQuizzes.length > 0
      ? Math.round(completedQuizzes.reduce((s, q) => s + (q.accuracy || 0), 0) / completedQuizzes.length)
      : null;

  const activeRoadmap = roadmaps[0] || null;

  // Application counts & upcoming interview/deadline reminders from real saved records
  const applicationStatusCounts = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
  for (const app of applications) {
    if (applicationStatusCounts[app.status] !== undefined) {
      applicationStatusCounts[app.status] += 1;
    }
  }

  const upcomingEvents = applications
    .filter((a) => (a.interviewDate && new Date(a.interviewDate) >= now && new Date(a.interviewDate) <= nextWeek) || (a.deadlineDate && new Date(a.deadlineDate) >= now && new Date(a.deadlineDate) <= nextWeek))
    .slice(0, 6)
    .map((a) => ({
      id: a._id,
      company: a.company,
      role: a.role,
      status: a.status,
      interviewDate: a.interviewDate,
      deadlineDate: a.deadlineDate
    }));

  // Charts strictly derived from persisted user records (empty arrays when no data)
  const resumeScoreHistory = [...recentAnalyses]
    .reverse()
    .map((a) => ({
      date: new Date(a.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: a.score,
      deterministicScore: a.deterministicScore
    }));

  const interviewScoreHistory = [...completedInterviews]
    .reverse()
    .map((i) => ({
      date: new Date(i.completedAt || i.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: i.totalScore,
      role: i.configuration?.role || 'Interview'
    }));

  const applicationFunnel = APPLICATION_STATUSES.map((status) => ({
    status,
    count: applicationStatusCounts[status] || 0
  }));

  // Recent activity timeline built from actual persisted items
  const recentActivity = [
    ...recentAnalyses.slice(0, 3).map((a) => ({
      type: 'resume_analysis',
      title: `Resume analyzed (${a.score}/100 estimated)`,
      timestamp: a.createdAt
    })),
    ...completedInterviews.slice(0, 3).map((i) => ({
      type: 'interview',
      title: `Completed ${i.configuration?.interviewType || ''} mock interview (${i.totalScore}/100)`,
      timestamp: i.completedAt || i.createdAt
    })),
    ...completedQuizzes.slice(0, 3).map((q) => ({
      type: 'aptitude',
      title: `Completed ${q.category} quiz (${q.accuracy}% accuracy)`,
      timestamp: q.completedAt || q.createdAt
    })),
    ...applications.slice(0, 3).map((app) => ({
      type: 'application',
      title: `${app.company} — ${app.role} (${app.status})`,
      timestamp: app.updatedAt
    }))
  ]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, 8);

  // Setup checklist and derived recommendations
  const setupChecklist = [
    { key: 'profile', label: 'Complete student profile', done: profileCompletion.percentage === 100, path: '/app/settings' },
    { key: 'resume', label: 'Upload or build your first resume', done: resumesCount > 0 || versionsCount > 0, path: '/app/resumes/analyzer' },
    { key: 'analysis', label: 'Run an ATS & AI resume analysis', done: recentAnalyses.length > 0, path: '/app/resumes/analyzer' },
    { key: 'roadmap', label: 'Create a skill gap & learning roadmap', done: roadmaps.length > 0, path: '/app/skills' },
    { key: 'application', label: 'Track your first job application', done: applications.length > 0, path: '/app/applications' }
  ];

  const recommendations = [];
  if (resumesCount === 0 && versionsCount === 0) {
    recommendations.push({ title: 'Upload or build a resume', description: 'Get your deterministic ATS compatibility breakdown and Gemini review.', path: '/app/resumes/analyzer' });
  } else if (latestAnalysis && latestAnalysis.score < 70) {
    recommendations.push({ title: 'Improve your estimated ATS score', description: `Latest score is ${latestAnalysis.score}/100. Review missing sections and keywords.`, path: '/app/resumes/history' });
  }
  if (completedInterviews.length === 0) {
    recommendations.push({ title: 'Try a timed mock interview', description: 'Practice technical or HR questions tailored to your preferred role.', path: '/app/interviews' });
  }
  if (roadmaps.length === 0) {
    recommendations.push({ title: 'Generate a personalized learning roadmap', description: 'Compare your current skills against your target role.', path: '/app/skills' });
  }

  return {
    greeting: `Welcome back, ${user.name.split(' ')[0]}`,
    profileCompletion,
    summary: {
      latestResumeScore: latestAnalysis ? latestAnalysis.score : null,
      analysesCount: recentAnalyses.length,
      resumesCount,
      resumeVersionsCount: versionsCount,
      completedInterviewsCount: completedInterviews.length,
      averageInterviewScore: avgInterviewScore,
      codingSolvedCount: solvedQuestionIds.size,
      codingSubmissionsCount: allSubmissionsCount,
      completedQuizzesCount: completedQuizzes.length,
      averageQuizAccuracy: avgQuizAccuracy,
      roadmapCompletionPercentage: activeRoadmap?.completion?.percentage ?? null,
      totalApplicationsCount: applications.length,
      unreadNotificationsCount: unreadNotifications
    },
    setupChecklist,
    upcomingEvents,
    recentActivity,
    recommendations,
    charts: {
      resumeScoreHistory,
      interviewScoreHistory,
      applicationFunnel
    }
  };
}
