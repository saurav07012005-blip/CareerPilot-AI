import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  college: z.string().trim().max(160).optional(),
  degree: z.string().trim().max(100).optional(),
  branch: z.string().trim().max(100).optional(),
  graduationYear: z.coerce.number().int().min(1990).max(2040).nullable().optional(),
  cgpa: z.coerce.number().min(0).max(10).nullable().optional(),
  preferredRole: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(60)).max(60).optional(),
  location: z.string().trim().max(120).optional(),
  portfolioUrl: z.string().trim().max(300).optional(),
  githubUrl: z.string().trim().max(300).optional(),
  linkedinUrl: z.string().trim().max(300).optional(),
  photo: z.string().trim().max(500).optional(),
  preferences: z
    .object({
      emailNotifications: z.boolean().optional(),
      aiConsentGiven: z.boolean().optional(),
      reducedMotion: z.boolean().optional()
    })
    .optional()
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
});

export const deleteAccountSchema = z.object({
  confirmEmail: z.string().trim().email('Please enter your account email to confirm deletion'),
  password: z.string().min(1, 'Password is required to delete your account')
});
