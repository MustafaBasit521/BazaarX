import { Router } from 'express';
import {
  createPayment,
  listMyPayments,
  simulatePaymentFailure,
  simulatePaymentSuccess,
  submitManualProof
} from '../controllers/payment.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createPaymentSchema, manualProofSchema, paymentIdSchema } from '../validators/payment.validators.js';

const router = Router();

router.use(requireAuth, requireRoles('customer'));

router.post('/create', validate(createPaymentSchema), createPayment);
router.get('/my-payments', listMyPayments);
router.post('/:id/manual-proof', validate(manualProofSchema), submitManualProof);
router.post('/:id/simulate-success', validate(paymentIdSchema), simulatePaymentSuccess);
router.post('/:id/simulate-failure', validate(paymentIdSchema), simulatePaymentFailure);

export default router;
