import { Router } from 'express';
import { z } from 'zod';
import * as resumeController from '../controllers/resumeController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema, updateRecommendationSchema } from '../validators/resumeValidators.js';

const recParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid resource ID'),
  recId: z.string().min(1)
});

const router = Router();

router.use(authenticate);

router.get('/', resumeController.listAnalyses);
router.get('/compare', resumeController.compareAnalyses);
router.get('/:id', validate({ params: idParamSchema }), resumeController.getAnalysis);
router.patch(
  '/:id/recommendations/:recId',
  validate({ params: recParamSchema, body: updateRecommendationSchema }),
  resumeController.updateRecommendation
);
router.delete('/:id', validate({ params: idParamSchema }), resumeController.deleteAnalysis);
router.get('/:id/report', validate({ params: idParamSchema }), resumeController.exportAnalysisReport);

export default router;
