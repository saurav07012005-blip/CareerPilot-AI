import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  generateQuizSchema,
  idParamSchema,
  saveQuizProgressSchema,
  submitQuizSchema
} from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/meta', ctrl.getAptitudeMeta);
router.get('/available-count', ctrl.getAptitudeAvailableCount);
router.get('/questions', ctrl.listAptitudeQuestions);
router.post('/questions/:id/bookmark', validate({ params: idParamSchema }), ctrl.toggleAptitudeBookmark);
router.post('/quizzes', validate({ body: generateQuizSchema }), ctrl.generateQuiz);
router.patch('/quizzes/:id/progress', validate({ params: idParamSchema, body: saveQuizProgressSchema }), ctrl.saveQuizProgress);
router.post('/quizzes/:id/submit', validate({ params: idParamSchema, body: submitQuizSchema }), ctrl.submitQuiz);
router.post('/quizzes/:id/retry-incorrect', validate({ params: idParamSchema }), ctrl.retryIncorrectQuiz);
router.get('/results', ctrl.listAptitudeResults);

export default router;
