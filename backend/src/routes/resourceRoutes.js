import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createReportSchema } from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.listResources);
router.post('/report', validate({ body: createReportSchema }), ctrl.submitReport);

export default router;
