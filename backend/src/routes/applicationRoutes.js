import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createApplicationSchema,
  idParamSchema,
  updateApplicationSchema
} from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.listApplications);
router.post('/', validate({ body: createApplicationSchema }), ctrl.createApplication);
router.patch('/:id', validate({ params: idParamSchema, body: updateApplicationSchema }), ctrl.updateApplication);
router.delete('/:id', validate({ params: idParamSchema }), ctrl.deleteApplication);

export default router;
