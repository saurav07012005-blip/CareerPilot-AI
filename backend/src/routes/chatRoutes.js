import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import {
  createChatSchema,
  idParamSchema,
  renameChatSchema,
  sendChatMessageSchema
} from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/', ctrl.listChats);
router.post('/', validate({ body: createChatSchema }), ctrl.createChat);
router.get('/:id', validate({ params: idParamSchema }), ctrl.getChat);
router.patch('/:id', validate({ params: idParamSchema, body: renameChatSchema }), ctrl.renameChat);
router.delete('/:id', validate({ params: idParamSchema }), ctrl.deleteChat);
router.post('/:id/messages', aiLimiter, validate({ params: idParamSchema, body: sendChatMessageSchema }), ctrl.sendChatMessage);
router.post('/:id/regenerate', aiLimiter, validate({ params: idParamSchema }), ctrl.regenerateChat);

export default router;
