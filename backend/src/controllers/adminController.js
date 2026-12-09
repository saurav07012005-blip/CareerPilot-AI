import * as adminService from '../services/adminService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAnalytics = asyncHandler(async (_req, res) => {
  const data = await adminService.getAdminAnalytics();
  return sendSuccess(res, data);
});

export const listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsersForAdmin(req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { user });
});

// Jobs
export const createJob = asyncHandler(async (req, res) => {
  const job = await adminService.createJobByAdmin(req.user._id, req.body, req);
  return sendSuccess(res, { job }, undefined, 201);
});

export const updateJob = asyncHandler(async (req, res) => {
  const job = await adminService.updateJobByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { job });
});

export const deleteJob = asyncHandler(async (req, res) => {
  const job = await adminService.deleteOrArchiveJobByAdmin(req.user._id, req.params.id, req);
  return sendSuccess(res, { job });
});

// Interview Questions
export const createInterviewQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.createInterviewQuestionByAdmin(req.user._id, req.body, req);
  return sendSuccess(res, { question }, undefined, 201);
});

export const updateInterviewQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.updateInterviewQuestionByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { question });
});

export const archiveInterviewQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.archiveInterviewQuestionByAdmin(req.user._id, req.params.id, req);
  return sendSuccess(res, { question });
});

// Coding Questions
export const createCodingQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.createCodingQuestionByAdmin(req.user._id, req.body, req);
  return sendSuccess(res, { question }, undefined, 201);
});

export const updateCodingQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.updateCodingQuestionByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { question });
});

export const archiveCodingQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.archiveCodingQuestionByAdmin(req.user._id, req.params.id, req);
  return sendSuccess(res, { question });
});

// Aptitude Questions
export const createAptitudeQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.createAptitudeQuestionByAdmin(req.user._id, req.body, req);
  return sendSuccess(res, { question }, undefined, 201);
});

export const updateAptitudeQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.updateAptitudeQuestionByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { question });
});

export const archiveAptitudeQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.archiveAptitudeQuestionByAdmin(req.user._id, req.params.id, req);
  return sendSuccess(res, { question });
});

// Learning Resources
export const createResource = asyncHandler(async (req, res) => {
  const resource = await adminService.createResourceByAdmin(req.user._id, req.body, req);
  return sendSuccess(res, { resource }, undefined, 201);
});

export const updateResource = asyncHandler(async (req, res) => {
  const resource = await adminService.updateResourceByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { resource });
});

export const archiveResource = asyncHandler(async (req, res) => {
  const resource = await adminService.archiveResourceByAdmin(req.user._id, req.params.id, req);
  return sendSuccess(res, { resource });
});

// Moderation
export const listReports = asyncHandler(async (req, res) => {
  const result = await adminService.listReportsForAdmin(req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const reviewReport = asyncHandler(async (req, res) => {
  const report = await adminService.reviewReportByAdmin(req.user._id, req.params.id, req.body, req);
  return sendSuccess(res, { report });
});

// Integration Settings
export const getIntegrations = asyncHandler(async (_req, res) => {
  const data = await adminService.getIntegrationSettingsForAdmin();
  return sendSuccess(res, data);
});

export const updateIntegration = asyncHandler(async (req, res) => {
  const setting = await adminService.updateIntegrationSettingByAdmin(
    req.user._id,
    req.body.key,
    req.body.value,
    req
  );
  return sendSuccess(res, { setting });
});

// Audit Logs
export const listAuditLogs = asyncHandler(async (req, res) => {
  const result = await adminService.listAuditLogs(req.query);
  return sendSuccess(res, result.items, result.meta);
});
