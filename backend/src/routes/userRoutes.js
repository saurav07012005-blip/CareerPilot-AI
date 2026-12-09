import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  changePasswordSchema,
  deleteAccountSchema,
  updateProfileSchema
} from '../validators/userValidators.js';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.patch('/me', validate({ body: updateProfileSchema }), userController.updateMe);
router.patch('/me/password', validate({ body: changePasswordSchema }), userController.changePassword);
router.get('/me/export', userController.exportMyData);
router.delete('/me', validate({ body: deleteAccountSchema }), userController.deleteMe);

export default router;
