import { Router } from 'express';
import {
  getDashboardStats,
  listAdminOrders,
  listAdminPlans,
  listAdminProducts,
  listUsers,
  updateUserStatus
} from '../controllers/admin.controller.js';
import { updatePayoutStatus } from '../controllers/payout.controller.js';
import {
  listAdminCommissions,
  listAdminPayments,
  listAdminPayouts,
  rejectManualPayment,
  verifyManualPayment
} from '../controllers/payment.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { updateUserStatusSchema } from '../validators/admin.validators.js';
import { paymentIdSchema, payoutStatusSchema } from '../validators/payment.validators.js';

const router = Router();

router.use(requireAuth, requireRoles('super_admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', listUsers);
router.get('/products', listAdminProducts);
router.get('/orders', listAdminOrders);
router.get('/plans', listAdminPlans);
router.get('/payments', listAdminPayments);
router.get('/commissions', listAdminCommissions);
router.get('/payouts', listAdminPayouts);
router.patch('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);
router.patch('/payouts/:id/status', validate(payoutStatusSchema), updatePayoutStatus);
router.patch('/payments/:id/verify-manual', validate(paymentIdSchema), verifyManualPayment);
router.patch('/payments/:id/reject-manual', validate(paymentIdSchema), rejectManualPayment);

export default router;
