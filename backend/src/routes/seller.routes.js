import { Router } from 'express';
import { getSellerWallet, listSellerPayouts, requestPayout } from '../controllers/payout.controller.js';
import { getSellerProfile, listSellerPlans, updateSellerProfile } from '../controllers/seller.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { payoutRequestSchema } from '../validators/payment.validators.js';

const router = Router();

router.use(requireAuth, requireRoles('seller'));

router.get('/profile', getSellerProfile);
router.patch('/profile', updateSellerProfile);
router.get('/plans', listSellerPlans);
router.get('/wallet', getSellerWallet);
router.get('/payouts', listSellerPayouts);
router.post('/payouts/request', validate(payoutRequestSchema), requestPayout);

export default router;
