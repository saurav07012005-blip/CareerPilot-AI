import { Router } from 'express';
import * as resumeController from '../controllers/resumeController.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  createResumeVersionSchema,
  idParamSchema,
  improveBulletSchema,
  updateResumeVersionSchema
} from '../validators/resumeValidators.js';

const router = Router();

router.use(authenticate);

router.get('/', resumeController.listVersions);
router.post('/', validate({ body: createResumeVersionSchema }), resumeController.createVersion);
router.post('/improve-text', aiLimiter, validate({ body: improveBulletSchema }), resumeController.improveBuilderBullet);
router.get('/:id', validate({ params: idParamSchema }), resumeController.getVersion);
router.patch('/:id', validate({ params: idParamSchema, body: updateResumeVersionSchema }), resumeController.updateVersion);
router.post('/:id/duplicate', validate({ params: idParamSchema }), resumeController.duplicateVersion);
router.delete('/:id', validate({ params: idParamSchema }), resumeController.deleteVersion);
router.get('/:id/pdf', validate({ params: idParamSchema }), resumeController.exportVersionPdf);

export default router;
