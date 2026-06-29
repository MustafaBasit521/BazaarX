import { Router } from 'express';
import { generateText, listAiHistory } from '../controllers/ai.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { aiGenerateSchema } from '../validators/ai.validators.js';

const router = Router();

router.use(requireAuth, requireRoles('seller'));

router.post('/generate', validate(aiGenerateSchema), generateText);
router.get('/history', listAiHistory);

export default router;
