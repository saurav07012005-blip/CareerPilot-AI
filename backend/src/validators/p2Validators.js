import { z } from 'zod';
import { APPLICATION_STATUSES } from '../models/Application.js';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
export const idParamSchema = z.object({ id: z.string().regex(objectIdRegex, 'Invalid ID') });

export const createInterviewSchema = z.object({
  role: z.string().trim().min(2).max(120),
  category: z.string().trim().max(80).optional().default('all'),
  companyCategory: z.enum(['product', 'service', 'startup', 'fintech', 'core-engineering']).default('product'),
  companyTag: z.string().trim().max(80).optional().default(''),
  interviewType: z
    .enum(['technical', 'hr', 'behavioral', 'mixed', 'company_specific', 'project_based'])
    .default('technical'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  questionCount: z.coerce.number().int().min(1).max(25).default(5),
  durationMinutes: z.coerce.number().int().min(3).max(90).optional().default(15),
  timePerQuestionSeconds: z.coerce.number().int().min(60).max(600).default(180)
});

export const saveInterviewDraftSchema = z.object({
  draftAnswers: z.record(z.string().max(8000)).optional(),
  currentQuestionIndex: z.coerce.number().int().min(0).max(50).optional(),
  elapsedSeconds: z.coerce.number().int().min(0).max(10000).optional()
});

export const codingNoteSchema = z.object({
  note: z.string().max(4000)
});

export const generateQuizSchema = z.object({
  category: z.enum(['quantitative', 'logical', 'verbal', 'data_interpretation', 'technical', 'mixed']).default('mixed'),
  topic: z.string().trim().max(100).optional().default(''),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']).default('mixed'),
  companyTag: z.string().trim().max(100).optional().default(''),
  questionCount: z.coerce.number().int().min(1).max(50).default(10),
  timeLimitSeconds: z.coerce.number().int().min(60).max(7200).optional(),
  negativeMarkingEnabled: z.boolean().optional().default(false),
  negativeMarkPerWrong: z.coerce.number().min(0).max(2).optional().default(0.25)
});

export const saveQuizProgressSchema = z.object({
  draftResponses: z.record(z.number().int().min(0).max(5).nullable()).optional(),
  markedForReviewIds: z.array(z.string()).optional(),
  durationSeconds: z.coerce.number().int().min(0).max(10000).optional()
});

export const submitQuizSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().regex(objectIdRegex),
        selectedOption: z.number().int().min(0).max(5).nullable(),
        timeSpentSeconds: z.coerce.number().int().min(0).max(3600).optional().default(0)
      })
    )
    .default([]),
  durationSeconds: z.coerce.number().int().min(0).max(10000).optional().default(0),
  autoSubmitted: z.boolean().optional().default(false)
});

export const submitInterviewAnswerSchema = z.object({
  questionId: z.string().min(1),
  answerText: z.string().max(8000).optional().default(''),
  skipped: z.boolean().optional().default(false),
  timeSpentSeconds: z.coerce.number().int().min(0).max(3600).optional().default(0)
});

export const pauseInterviewSchema = z.object({
  action: z.enum(['pause', 'resume'])
});

export const codingSubmitSchema = z.object({
  questionId: z.string().regex(objectIdRegex),
  language: z.enum(['cpp', 'java', 'python', 'javascript']),
  sourceCode: z.string().min(1, 'Code cannot be empty').max(50000),
  mode: z.enum(['run', 'submit']).optional().default('submit')
});

export const skillAssessmentSchema = z.object({
  targetRole: z.string().trim().min(2).max(140),
  currentSkills: z.array(z.string().trim().min(1).max(60)).max(60).optional()
});

export const createRoadmapSchema = z.object({
  assessmentId: z.string().regex(objectIdRegex).optional(),
  targetRole: z.string().trim().max(140).optional(),
  existingRoadmapId: z.string().regex(objectIdRegex).optional()
});

export const toggleTaskSchema = z.object({
  completed: z.boolean()
});

export const createApplicationSchema = z.object({
  jobId: z.string().regex(objectIdRegex).nullable().optional(),
  company: z.string().trim().min(1, 'Company name is required').max(160),
  role: z.string().trim().min(1, 'Role is required').max(160),
  applicationDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).nullable().optional(),
  deadlineDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).nullable().optional(),
  description: z.string().max(5000).optional().default(''),
  applyUrl: z.string().trim().max(500).optional().default(''),
  status: z.enum(APPLICATION_STATUSES).optional().default('Interested'),
  interviewDate: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).nullable().optional(),
  notes: z.string().max(3000).optional().default(''),
  salary: z.string().trim().max(120).optional().default('')
});

export const updateApplicationSchema = createApplicationSchema.partial().extend({
  statusNote: z.string().trim().max(300).optional()
});

export const createChatSchema = z.object({
  title: z.string().trim().min(1).max(160).optional().default('New Career Chat'),
  useProfileContext: z.boolean().optional().default(true)
});

export const sendChatMessageSchema = z.object({
  content: z.string().trim().min(1, 'Message cannot be empty').max(4000)
});

export const renameChatSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  useProfileContext: z.boolean().optional()
});

export const createReportSchema = z.object({
  entityType: z.enum(['job', 'coding_question', 'aptitude_question', 'learning_resource', 'other']),
  entityId: z.string().trim().min(1).max(100),
  reason: z.string().trim().min(3).max(500),
  details: z.string().trim().max(1500).optional().default('')
});
