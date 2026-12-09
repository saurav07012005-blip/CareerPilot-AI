import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { skillAssessmentSchema } from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.post('/assessments', aiLimiter, validate({ body: skillAssessmentSchema }), ctrl.createSkillAssessment);
router.get('/assessments', ctrl.listSkillAssessments);

export default router;
