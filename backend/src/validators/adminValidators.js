import { z } from 'zod';
import { INTERVIEW_CATEGORIES } from '../models/InterviewQuestion.js';
import { APTITUDE_CATEGORIES } from '../models/AptitudeQuestion.js';

export const adminInterviewQuestionSchema = z.object({
  questionCode: z.string().trim().min(2).max(50),
  questionText: z.string().trim().min(10).max(2000),
  category: z.enum(INTERVIEW_CATEGORIES),
  subcategory: z.string().trim().min(2).max(100),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  expectedAnswerPoints: z.array(z.string().trim()).optional().default([]),
  evaluationCriteria: z.array(z.string().trim()).optional().default([]),
  companyTag: z.string().trim().max(80).optional().default(''),
  questionType: z.enum(['hr', 'technical', 'behavioral', 'project', 'company_pattern']).optional().default('technical'),
  sourceLabel: z.enum(['general_practice', 'company_pattern']).optional().default('general_practice'),
  isActive: z.boolean().optional().default(true)
});

export const adminUpdateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: z.enum(['student', 'admin']).optional()
});

export const adminJobSchema = z.object({
  title: z.string().trim().min(2).max(180),
  company: z.string().trim().min(1).max(160),
  location: z.string().trim().max(160).optional().default('India'),
  remoteStatus: z.enum(['onsite', 'hybrid', 'remote']).optional().default('onsite'),
  description: z.string().trim().min(10).max(10000),
  requiredSkills: z.array(z.string().trim()).optional().default([]),
  preferredSkills: z.array(z.string().trim()).optional().default([]),
  experienceLevel: z.string().trim().max(80).optional().default('Fresher / 0-1 years'),
  employmentType: z.enum(['full-time', 'internship', 'part-time', 'contract']).optional().default('full-time'),
  salaryRange: z.string().trim().max(120).optional().default('Not disclosed'),
  applyUrl: z.string().trim().max(500).optional().default(''),
  source: z.string().trim().max(100).optional().default('admin-curated'),
  isDemo: z.boolean().optional().default(false),
  status: z.enum(['active', 'archived']).optional().default('active')
});

export const adminCodingQuestionSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(180).toLowerCase(),
  statement: z.string().trim().min(10).max(12000),
  constraints: z.array(z.string().trim()).optional().default([]),
  examples: z
    .array(
      z.object({
        input: z.string(),
        output: z.string(),
        explanation: z.string().optional().default('')
      })
    )
    .optional()
    .default([]),
  testCases: z
    .array(
      z.object({
        input: z.string().optional().default(''),
        expectedOutput: z.string(),
        isHidden: z.boolean().optional().default(false)
      })
    )
    .optional()
    .default([]),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'),
  topic: z.string().trim().min(2).max(80),
  supportedLanguages: z.array(z.enum(['cpp', 'java', 'python', 'javascript'])).optional().default(['cpp', 'java', 'python', 'javascript']),
  starterCode: z.record(z.string()).optional().default({}),
  isDailyChallenge: z.boolean().optional().default(false),
  status: z.enum(['active', 'archived']).optional().default('active')
});

export const adminAptitudeQuestionSchema = z.object({
  question: z.string().trim().min(5).max(2000),
  options: z.array(z.string().trim().min(1)).min(2).max(6),
  correctOption: z.coerce.number().int().min(0).max(5),
  explanation: z.string().trim().min(3).max(2000),
  category: z.enum(APTITUDE_CATEGORIES),
  topic: z.string().trim().min(2).max(100),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  companyTag: z.string().trim().max(100).optional().default('General Placement'),
  sourceLabel: z.string().trim().max(100).optional().default('Original Practice Content'),
  status: z.enum(['active', 'archived']).optional().default('active')
});

export const adminResourceSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().max(1500).optional().default(''),
  url: z.string().trim().url('Valid URL is required').max(500),
  category: z.string().trim().min(2).max(100),
  topic: z.string().trim().max(100).optional().default(''),
  resourceType: z.enum(['article', 'video', 'course', 'documentation', 'practice']).optional().default('article'),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional().default('beginner'),
  status: z.enum(['active', 'archived']).optional().default('active')
});

export const adminReviewReportSchema = z.object({
  status: z.enum(['open', 'reviewing', 'resolved', 'dismissed']),
  resolutionNote: z.string().max(1000).optional().default('')
});

export const adminIntegrationSettingSchema = z.object({
  key: z.enum(['enableAiFeatures', 'enableJudge0Execution', 'enableExternalJobApi', 'enableSmtpEmails']),
  value: z.boolean()
});
