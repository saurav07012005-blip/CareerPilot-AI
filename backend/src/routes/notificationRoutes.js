import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParamSchema } from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.listNotifications);
router.patch('/:id/read', validate({ params: idParamSchema }), ctrl.markNotificationRead);
router.post('/read-all', ctrl.markAllRead);
router.post('/sync-reminders', ctrl.syncReminders);

export default router;
