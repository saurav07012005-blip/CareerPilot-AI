import * as resumeAnalysisService from '../services/resumeAnalysisService.js';
import * as pdfReportService from '../services/pdfReportService.js';
import * as resumeBuilderService from '../services/resumeBuilderService.js';
import * as jobMatchService from '../services/jobMatchService.js';
import { extractJobDescriptionFile } from '../services/resumeExtractorService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { Errors } from '../utils/AppError.js';

// Resumes
export const uploadResume = asyncHandler(async (req, res) => {
  const resume = await resumeAnalysisService.createResumeFromUpload(req.user._id, req.file, {
    title: req.body?.title,
    targetRole: req.body?.targetRole
  });
  return sendSuccess(res, { resume }, undefined, 201);
});

export const listResumes = asyncHandler(async (req, res) => {
  const result = await resumeAnalysisService.listUserResumes(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const getResume = asyncHandler(async (req, res) => {
  const resume = await resumeAnalysisService.getUserResumeById(req.user._id, req.params.id);
  return sendSuccess(res, { resume });
});

export const updateResume = asyncHandler(async (req, res) => {
  const resume = await resumeAnalysisService.updateUserResume(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { resume });
});

export const deleteResume = asyncHandler(async (req, res) => {
  const result = await resumeAnalysisService.deleteUserResume(req.user._id, req.params.id);
  return sendSuccess(res, result);
});

// Resume Analyses
export const analyzeResume = asyncHandler(async (req, res) => {
  const analysis = await resumeAnalysisService.analyzeUserResume(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { analysis }, undefined, 201);
});

export const listAnalyses = asyncHandler(async (req, res) => {
  const result = await resumeAnalysisService.listAnalyses(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const getAnalysis = asyncHandler(async (req, res) => {
  const analysis = await resumeAnalysisService.getAnalysisById(req.user._id, req.params.id);
  return sendSuccess(res, { analysis });
});

export const updateRecommendation = asyncHandler(async (req, res) => {
  const analysis = await resumeAnalysisService.updateRecommendationState(
    req.user._id,
    req.params.id,
    req.params.recId,
    req.body
  );
  return sendSuccess(res, { analysis });
});

export const deleteAnalysis = asyncHandler(async (req, res) => {
  const result = await resumeAnalysisService.deleteAnalysisById(req.user._id, req.params.id);
  return sendSuccess(res, result);
});

export const compareAnalyses = asyncHandler(async (req, res) => {
  const { firstId, secondId } = req.query;
  if (!firstId || !secondId) {
    throw Errors.badRequest('Both firstId and secondId query parameters are required');
  }
  const comparison = await resumeAnalysisService.compareAnalyses(req.user._id, firstId, secondId);
  return sendSuccess(res, comparison);
});

export const exportAnalysisReport = asyncHandler(async (req, res) => {
  const analysis = await resumeAnalysisService.getAnalysisById(req.user._id, req.params.id);
  const pdfBuffer = await pdfReportService.generateAnalysisReportPdf(analysis);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="careerpilot-analysis-${analysis._id}.pdf"`);
  return res.send(pdfBuffer);
});

// Resume Builder Versions
export const listVersions = asyncHandler(async (req, res) => {
  const result = await resumeBuilderService.listResumeVersions(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const createVersion = asyncHandler(async (req, res) => {
  const version = await resumeBuilderService.createResumeVersion(req.user._id, req.body);
  return sendSuccess(res, { version }, undefined, 201);
});

export const getVersion = asyncHandler(async (req, res) => {
  const version = await resumeBuilderService.getResumeVersion(req.user._id, req.params.id);
  return sendSuccess(res, { version });
});

export const updateVersion = asyncHandler(async (req, res) => {
  const version = await resumeBuilderService.updateResumeVersion(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { version });
});

export const duplicateVersion = asyncHandler(async (req, res) => {
  const version = await resumeBuilderService.duplicateResumeVersion(req.user._id, req.params.id);
  return sendSuccess(res, { version }, undefined, 201);
});

export const deleteVersion = asyncHandler(async (req, res) => {
  const result = await resumeBuilderService.deleteResumeVersion(req.user._id, req.params.id);
  return sendSuccess(res, result);
});

export const improveBuilderBullet = asyncHandler(async (req, res) => {
  const result = await resumeBuilderService.improveBulletWithAI(req.body);
  return sendSuccess(res, result);
});

export const exportVersionPdf = asyncHandler(async (req, res) => {
  const version = await resumeBuilderService.getResumeVersion(req.user._id, req.params.id);
  const pdfBuffer = await pdfReportService.generateResumeVersionPdf(version);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${version.title.replace(/[^a-z0-9-_]/gi, '_')}.pdf"`);
  return res.send(pdfBuffer);
});

// Job Matching
export const createJobMatch = asyncHandler(async (req, res) => {
  let jobDescription = req.body.jobDescription;
  let sourceType = 'paste';
  if (req.file) {
    jobDescription = await extractJobDescriptionFile(req.file);
    sourceType = 'upload';
  }
  const match = await jobMatchService.createJobMatch(req.user._id, {
    ...req.body,
    jobDescription,
    sourceType
  });
  return sendSuccess(res, { match }, undefined, 201);
});

export const listJobMatches = asyncHandler(async (req, res) => {
  const result = await jobMatchService.listJobMatches(req.user._id, req.query);
  return sendSuccess(res, result.items, result.meta);
});

export const getJobMatch = asyncHandler(async (req, res) => {
  const match = await jobMatchService.getJobMatchById(req.user._id, req.params.id);
  return sendSuccess(res, { match });
});

export const optimizeJobMatchSection = asyncHandler(async (req, res) => {
  const match = await jobMatchService.optimizeSectionForMatch(req.user._id, req.params.id, req.body);
  return sendSuccess(res, { match });
});

export const reviewJobMatchSection = asyncHandler(async (req, res) => {
  const match = await jobMatchService.reviewOptimizedSection(
    req.user._id,
    req.params.id,
    req.params.sectionId,
    req.body
  );
  return sendSuccess(res, { match });
});
