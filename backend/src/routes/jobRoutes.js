import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.listJobs);
router.get('/:id', validate({ params: idParamSchema }), ctrl.getJob);

export default router;
