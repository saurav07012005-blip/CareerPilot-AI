import { Router } from 'express';
import * as adminCtrl from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';
import { requireRole } from '../middleware/role.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/p2Validators.js';
import {
  adminAptitudeQuestionSchema,
  adminCodingQuestionSchema,
  adminIntegrationSettingSchema,
  adminInterviewQuestionSchema,
  adminJobSchema,
  adminResourceSchema,
  adminReviewReportSchema,
  adminUpdateUserSchema
} from '../validators/adminValidators.js';

const router = Router();

router.use(authenticate, requireRole('admin'));

router.get('/analytics', adminCtrl.getAnalytics);
router.get('/users', adminCtrl.listUsers);
router.patch('/users/:id', validate({ params: idParamSchema, body: adminUpdateUserSchema }), adminCtrl.updateUser);

// Jobs
router.post('/jobs', validate({ body: adminJobSchema }), adminCtrl.createJob);
router.patch('/jobs/:id', validate({ params: idParamSchema, body: adminJobSchema.partial() }), adminCtrl.updateJob);
router.delete('/jobs/:id', validate({ params: idParamSchema }), adminCtrl.deleteJob);

// Interview Questions
router.post('/interview-questions', validate({ body: adminInterviewQuestionSchema }), adminCtrl.createInterviewQuestion);
router.patch('/interview-questions/:id', validate({ params: idParamSchema, body: adminInterviewQuestionSchema.partial() }), adminCtrl.updateInterviewQuestion);
router.delete('/interview-questions/:id', validate({ params: idParamSchema }), adminCtrl.archiveInterviewQuestion);

// Coding Questions
router.post('/coding-questions', validate({ body: adminCodingQuestionSchema }), adminCtrl.createCodingQuestion);
router.patch('/coding-questions/:id', validate({ params: idParamSchema, body: adminCodingQuestionSchema.partial() }), adminCtrl.updateCodingQuestion);
router.delete('/coding-questions/:id', validate({ params: idParamSchema }), adminCtrl.archiveCodingQuestion);

// Aptitude Questions
router.post('/aptitude-questions', validate({ body: adminAptitudeQuestionSchema }), adminCtrl.createAptitudeQuestion);
router.patch('/aptitude-questions/:id', validate({ params: idParamSchema, body: adminAptitudeQuestionSchema.partial() }), adminCtrl.updateAptitudeQuestion);
router.delete('/aptitude-questions/:id', validate({ params: idParamSchema }), adminCtrl.archiveAptitudeQuestion);

// Learning Resources
router.post('/resources', validate({ body: adminResourceSchema }), adminCtrl.createResource);
router.patch('/resources/:id', validate({ params: idParamSchema, body: adminResourceSchema.partial() }), adminCtrl.updateResource);
router.delete('/resources/:id', validate({ params: idParamSchema }), adminCtrl.archiveResource);

// Moderation
router.get('/reports', adminCtrl.listReports);
router.patch('/reports/:id', validate({ params: idParamSchema, body: adminReviewReportSchema }), adminCtrl.reviewReport);

// Integrations
router.get('/integrations', adminCtrl.getIntegrations);
router.patch('/integrations', validate({ body: adminIntegrationSettingSchema }), adminCtrl.updateIntegration);

// Audit Logs
router.get('/audit-logs', adminCtrl.listAuditLogs);

export default router;
