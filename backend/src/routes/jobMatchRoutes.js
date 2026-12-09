import { Router } from 'express';
import { z } from 'zod';
import * as resumeController from '../controllers/resumeController.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { resumeUploadMiddleware } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import {
  createJobMatchSchema,
  idParamSchema,
  optimizeSectionSchema,
  reviewOptimizedSectionSchema
} from '../validators/resumeValidators.js';

const sectionParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid resource ID'),
  sectionId: z.string().min(1)
});

const router = Router();

router.use(authenticate);

router.get('/', resumeController.listJobMatches);
router.post(
  '/',
  aiLimiter,
  resumeUploadMiddleware,
  validate({ body: createJobMatchSchema }),
  resumeController.createJobMatch
);
router.get('/:id', validate({ params: idParamSchema }), resumeController.getJobMatch);
router.post(
  '/:id/optimize',
  aiLimiter,
  validate({ params: idParamSchema, body: optimizeSectionSchema }),
  resumeController.optimizeJobMatchSection
);
router.patch(
  '/:id/optimize/:sectionId',
  validate({ params: sectionParamSchema, body: reviewOptimizedSectionSchema }),
  resumeController.reviewJobMatchSection
);

export default router;
