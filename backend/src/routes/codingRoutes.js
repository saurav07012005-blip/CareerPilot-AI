import { Router } from 'express';
import * as ctrl from '../controllers/p2Controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { codingNoteSchema, codingSubmitSchema, idParamSchema } from '../validators/p2Validators.js';

const router = Router();
router.use(authenticate);

router.get('/meta', ctrl.getCodingMeta);
router.get('/random', ctrl.getRandomCoding);
router.get('/questions', ctrl.listCodingQuestions);
router.get('/questions/:idOrSlug', ctrl.getCodingQuestion);
router.post('/questions/:id/bookmark', validate({ params: idParamSchema }), ctrl.toggleBookmark);
router.post('/questions/:id/revision', validate({ params: idParamSchema }), ctrl.toggleCodingRevision);
router.patch('/questions/:id/notes', validate({ params: idParamSchema, body: codingNoteSchema }), ctrl.saveCodingNote);
router.post('/submissions', validate({ body: codingSubmitSchema }), ctrl.submitCoding);
router.get('/submissions', ctrl.listCodingSubmissions);

export default router;
