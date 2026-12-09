import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  createInterviewSchema,
  idParamSchema,
  pauseInterviewSchema,
  saveInterviewDraftSchema,
  submitInterviewAnswerSchema
} from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/meta', ctrl.getInterviewMeta);
router.get('/questions', ctrl.listInterviewBank);
router.post('/', aiLimiter, validate({ body: createInterviewSchema }), ctrl.createInterview);
router.get('/', ctrl.listInterviews);
router.get('/:id', validate({ params: idParamSchema }), ctrl.getInterview);
router.patch('/:id/draft', validate({ params: idParamSchema, body: saveInterviewDraftSchema }), ctrl.saveInterviewDraft);
router.post('/:id/answer', aiLimiter, validate({ params: idParamSchema, body: submitInterviewAnswerSchema }), ctrl.submitInterviewAnswer);
router.patch('/:id/state', validate({ params: idParamSchema, body: pauseInterviewSchema }), ctrl.pauseInterview);
router.post('/:id/complete', validate({ params: idParamSchema }), ctrl.completeInterview);

export default router;
