import * as jobService from '../services/jobService.js';
import * as interviewService from '../services/interviewService.js';
import * as codingService from '../services/codingService.js';
import * as aptitudeService from '../services/aptitudeService.js';
import * as skillRoadmapService from '../services/skillRoadmapService.js';
import * as applicationService from '../services/applicationService.js';
import * as chatService from '../services/chatService.js';
import * as notificationService from '../services/notificationService.js';
import * as adminService from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

// Jobs
export const listJobs = asyncHandler(async (req, res) => {
  const result = await jobService.listJobs(req.user, req.query);
  return sendSuccess(res, { items: result.items, external: result.external, providerStatus: result.providerStatus }, result.meta);
});

export const getJob = asyncHandler(async (req, res) => {
  const job = await jobService.getJobById(req.user, req.params.id);
  return sendSuccess(res, { job });
});

// Interviews
export const getInterviewMeta = asyncHandler(async (_req, res) => {
  const meta = await interviewService.getInterviewMetadata();
  return sendSuccess(res, meta);
});

export const listInterviewBank = asyncHandler(async (req, res) => {
  const result = await interviewService.listInterviewBankQuestions(req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const createInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.createInterviewSession(req.user._id, req.body);
  return sendSuccess(res, { interview }, undefined, 201);
});

export const listInterviews = asyncHandler(async (req, res) => {
  const result = await interviewService.listInterviews(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const getInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.getInterviewById(req.user._id, req.params.id);
  return sendSuccess(res, { interview });
});

export const saveInterviewDraft = asyncHandler(async (req, res) => {
  const interview = await interviewService.saveInterviewDraft(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { interview });
});

export const submitInterviewAnswer = asyncHandler(async (req, res) => {
  const interview = await interviewService.submitInterviewAnswer(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { interview });
});

export const pauseInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.togglePauseInterview(req.user._id, req.params.id, req.body.action);
  return sendSuccess(res, { interview });
});

export const completeInterview = asyncHandler(async (req, res) => {
  const interview = await interviewService.completeInterviewSession(req.user._id, req.params.id);
  return sendSuccess(res, { interview });
});

// Coding
export const getCodingMeta = asyncHandler(async (req, res) => {
  const data = await codingService.getCodingMetadata(req.user._id);
  return sendSuccess(res, data);
});

export const listCodingQuestions = asyncHandler(async (req, res) => {
  const result = await codingService.listCodingQuestions(req.user._id, req.query);
  return sendSuccess(
    res,
    { items: result.items, stats: result.stats, providerStatus: result.providerStatus },
    result.meta
  );
});

export const getRandomCoding = asyncHandler(async (req, res) => {
  const data = await codingService.getRandomCodingQuestion(req.user._id, req.query);
  return sendSuccess(res, data);
});

export const getCodingQuestion = asyncHandler(async (req, res) => {
  const data = await codingService.getCodingQuestion(req.user._id, req.params.idOrSlug);
  return sendSuccess(res, data);
});

export const toggleBookmark = asyncHandler(async (req, res) => {
  const data = await codingService.toggleCodingBookmark(req.user._id, req.params.id);
  return sendSuccess(res, data);
});

export const toggleCodingRevision = asyncHandler(async (req, res) => {
  const data = await codingService.toggleCodingRevision(req.user._id, req.params.id);
  return sendSuccess(res, data);
});

export const saveCodingNote = asyncHandler(async (req, res) => {
  const data = await codingService.saveCodingNote(req.user._id, req.params.id, req.body.note);
  return sendSuccess(res, data);
});

export const submitCoding = asyncHandler(async (req, res) => {
  const data = await codingService.submitCodingSolution(req.user._id, req.body);
  return sendSuccess(res, data, undefined, data.executed ? 201 : 200);
});

export const listCodingSubmissions = asyncHandler(async (req, res) => {
  const result = await codingService.listUserSubmissions(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

// Aptitude
export const getAptitudeMeta = asyncHandler(async (_req, res) => {
  const data = await aptitudeService.getAptitudeMetadata();
  return sendSuccess(res, data);
});

export const getAptitudeAvailableCount = asyncHandler(async (req, res) => {
  const data = await aptitudeService.countAvailableQuestions(req.query);
  return sendSuccess(res, data);
});

export const listAptitudeQuestions = asyncHandler(async (req, res) => {
  const result = await aptitudeService.listAptitudeQuestions(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const generateQuiz = asyncHandler(async (req, res) => {
  const data = await aptitudeService.generateAptitudeQuiz(req.user._id, req.body);
  return sendSuccess(res, data, undefined, 201);
});

export const saveQuizProgress = asyncHandler(async (req, res) => {
  const quiz = await aptitudeService.saveQuizProgress(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { quiz });
});

export const submitQuiz = asyncHandler(async (req, res) => {
  const data = await aptitudeService.submitAptitudeQuiz(req.user._id, req.params.id, req.body);
  return sendSuccess(res, data);
});

export const retryIncorrectQuiz = asyncHandler(async (req, res) => {
  const data = await aptitudeService.retryIncorrectFromQuiz(req.user._id, req.params.id);
  return sendSuccess(res, data, undefined, 201);
});

export const toggleAptitudeBookmark = asyncHandler(async (req, res) => {
  const data = await aptitudeService.toggleAptitudeBookmark(req.user._id, req.params.id);
  return sendSuccess(res, data);
});

export const listAptitudeResults = asyncHandler(async (req, res) => {
  const result = await aptitudeService.listAptitudeResults(req.user._id, req.query);
  return sendSuccess(
    res,
    {
      items: result.items,
      topicPerformance: result.topicPerformance,
      weakTopics: result.weakTopics,
      strongTopics: result.strongTopics,
      recommendedNextTopics: result.recommendedNextTopics,
      improvementOverTime: result.improvementOverTime
    },
    result.meta
  );
});

// Skill Gap & Roadmap
export const createSkillAssessment = asyncHandler(async (req, res) => {
  const assessment = await skillRoadmapService.createSkillAssessment(req.user, req.body);
  return sendSuccess(res, { assessment }, undefined, 201);
});

export const listSkillAssessments = asyncHandler(async (req, res) => {
  const result = await skillRoadmapService.listSkillAssessments(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const createRoadmap = asyncHandler(async (req, res) => {
  const roadmap = await skillRoadmapService.generateOrRegenerateRoadmap(req.user, req.body);
  return sendSuccess(res, { roadmap }, undefined, 201);
});

export const listRoadmaps = asyncHandler(async (req, res) => {
  const result = await skillRoadmapService.listRoadmaps(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const toggleRoadmapTask = asyncHandler(async (req, res) => {
  const roadmap = await skillRoadmapService.toggleRoadmapTask(
    req.user._id,
    req.params.id,
    req.params.taskId,
    req.body.completed
  );
  return sendSuccess(res, { roadmap });
});

// Applications
export const listApplications = asyncHandler(async (req, res) => {
  const result = await applicationService.listApplications(req.user._id, req.query);
  return sendSuccess(res, { items: result.items, stats: result.stats }, result.meta);
});

export const createApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.createApplication(req.user._id, req.body);
  return sendSuccess(res, { application }, undefined, 201);
});

export const updateApplication = asyncHandler(async (req, res) => {
  const application = await applicationService.updateApplication(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { application });
});

export const deleteApplication = asyncHandler(async (req, res) => {
  const result = await applicationService.deleteApplication(req.user._id, req.params.id);
  return sendSuccess(res, result);
});

// Chat
export const listChats = asyncHandler(async (req, res) => {
  const result = await chatService.listChatSessions(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const createChat = asyncHandler(async (req, res) => {
  const session = await chatService.createChatSession(req.user._id, req.body);
  return sendSuccess(res, { session }, undefined, 201);
});

export const getChat = asyncHandler(async (req, res) => {
  const session = await chatService.getChatSession(req.user._id, req.params.id);
  return sendSuccess(res, { session });
});

export const renameChat = asyncHandler(async (req, res) => {
  const session = await chatService.renameChatSession(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { session });
});

export const deleteChat = asyncHandler(async (req, res) => {
  const result = await chatService.deleteChatSession(req.user._id, req.params.id);
  return sendSuccess(res, result);
});

export const sendChatMessage = asyncHandler(async (req, res) => {
  const data = await chatService.sendChatMessage(req.user, req.params.id, req.body);
  return sendSuccess(res, data);
});

export const regenerateChat = asyncHandler(async (req, res) => {
  const data = await chatService.regenerateLastResponse(req.user, req.params.id);
  return sendSuccess(res, data);
});

// Notifications
export const listNotifications = asyncHandler(async (req, res) => {
  const result = await notificationService.listNotifications(req.user._id, req.query);
  return sendSuccess(
    res,
    { items: result.items, unreadCount: result.unreadCount, smtpConfigured: result.smtpConfigured },
    result.meta
  );
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markNotificationRead(req.user._id, req.params.id);
  return sendSuccess(res, { notification });
});

export const markAllRead = asyncHandler(async (req, res) => {
  const data = await notificationService.markAllNotificationsRead(req.user._id);
  return sendSuccess(res, data);
});

export const syncReminders = asyncHandler(async (req, res) => {
  const data = await notificationService.syncUserReminders(req.user._id);
  return sendSuccess(res, data);
});

// Resources & Reports
export const listResources = asyncHandler(async (req, res) => {
  const result = await adminService.listResources(req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const submitReport = asyncHandler(async (req, res) => {
  const report = await adminService.createReportByUser(req.user._id, req.body);
  return sendSuccess(res, { report }, undefined, 201);
});
