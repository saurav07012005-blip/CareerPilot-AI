import { Router } from 'express';
import * as resumeController from '../controllers/resumeController.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { resumeUploadMiddleware } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import {
  analyzeResumeBodySchema,
  idParamSchema,
  updateResumeSchema
} from '../validators/resumeValidators.js';

const router = Router();

router.use(authenticate);

router.post('/', resumeUploadMiddleware, resumeController.uploadResume);
router.get('/', resumeController.listResumes);
router.get('/:id', validate({ params: idParamSchema }), resumeController.getResume);
router.patch('/:id', validate({ params: idParamSchema, body: updateResumeSchema }), resumeController.updateResume);
router.delete('/:id', validate({ params: idParamSchema }), resumeController.deleteResume);
router.post(
  '/:id/analyze',
  aiLimiter,
  validate({ params: idParamSchema, body: analyzeResumeBodySchema }),
  resumeController.analyzeResume
);

export default router;
