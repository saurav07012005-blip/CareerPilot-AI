import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().email('Valid email address is required').max(160),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  college: z.string().trim().min(2, 'College/University is required').max(160),
  degree: z.string().trim().min(2, 'Degree is required').max(100),
  branch: z.string().trim().min(2, 'Branch/Stream is required').max(100),
  graduationYear: z.coerce.number().int().min(2000).max(2035),
  cgpa: z.coerce.number().min(0).max(10),
  preferredRole: z.string().trim().min(2, 'Preferred job role is required').max(120),
  skills: z.array(z.string().trim().min(1).max(60)).max(50).optional().default([]),
  location: z.string().trim().max(120).optional().default(''),
  portfolioUrl: z.string().trim().max(300).optional().default(''),
  githubUrl: z.string().trim().max(300).optional().default(''),
  linkedinUrl: z.string().trim().max(300).optional().default('')
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required')
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required')
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Reset token is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
});

export const verifyEmailSchema = z.object({
  token: z.string().trim().min(16, 'Verification token is required')
});
