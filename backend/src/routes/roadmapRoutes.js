import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createRoadmapSchema, toggleTaskSchema } from '../validators/p2Validators.js';

const roadmapTaskParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID'),
  taskId: z.string().min(1)
});

const router = Router();
router.use(authenticate);

router.post('/', validate({ body: createRoadmapSchema }), ctrl.createRoadmap);
router.get('/', ctrl.listRoadmaps);
router.patch('/:id/tasks/:taskId', validate({ params: roadmapTaskParamSchema, body: toggleTaskSchema }), ctrl.toggleRoadmapTask);

export default router;
