import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;
export const idParamSchema = z.object({
  id: z.string().regex(objectIdRegex, 'Invalid resource ID')
});

export const analyzeResumeBodySchema = z.object({
  targetRole: z.string().trim().max(120).optional(),
  isFresherMode: z.boolean().optional().default(true),
  includeAI: z.boolean().optional().default(true)
});

export const updateResumeSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  targetRole: z.string().trim().max(120).optional(),
  status: z.enum(['active', 'archived']).optional()
});

export const updateRecommendationSchema = z.object({
  status: z.enum(['pending', 'accepted', 'dismissed']).optional(),
  editedText: z.string().trim().max(1000).optional()
});

export const createResumeVersionSchema = z.object({
  title: z.string().trim().min(1, 'Resume title is required').max(160),
  versionLabel: z.string().trim().max(80).optional().default('v1'),
  template: z
    .enum([
      'modern-professional',
      'classic-ats',
      'software-developer',
      'fresher-resume',
      'minimal-professional'
    ])
    .optional()
    .default('fresher-resume'),
  resumeId: z.string().regex(objectIdRegex).nullable().optional(),
  structuredContent: z.record(z.any()).optional().default({})
});

export const updateResumeVersionSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  versionLabel: z.string().trim().max(80).optional(),
  template: z
    .enum([
      'modern-professional',
      'classic-ats',
      'software-developer',
      'fresher-resume',
      'minimal-professional'
    ])
    .optional(),
  structuredContent: z.record(z.any()).optional()
});

export const improveBulletSchema = z.object({
  text: z.string().trim().min(10, 'Provide at least 10 characters to improve').max(2000),
  role: z.string().trim().max(120).optional().default('Software Engineer')
});

export const createJobMatchSchema = z.object({
  resumeId: z.string().regex(objectIdRegex).optional(),
  resumeVersionId: z.string().regex(objectIdRegex).optional(),
  jobId: z.string().regex(objectIdRegex).optional(),
  jobTitle: z.string().trim().max(180).optional(),
  company: z.string().trim().max(160).optional(),
  jobDescription: z.string().trim().max(15000).optional()
});

export const optimizeSectionSchema = z.object({
  sectionName: z.string().trim().min(1).max(100),
  originalText: z.string().trim().min(10).max(3000)
});

export const reviewOptimizedSectionSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending_review']),
  editedText: z.string().trim().max(4000).optional()
});
