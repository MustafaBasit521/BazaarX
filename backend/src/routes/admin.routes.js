import { Router } from 'express';
import {
  getDashboardStats,
  listAdminOrders,
  listAdminPlans,
  listAdminProducts,
  listUsers,
  updateUserStatus
} from '../controllers/admin.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { updateUserStatusSchema } from '../validators/admin.validators.js';

const router = Router();

router.use(requireAuth, requireRoles('super_admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', listUsers);
router.get('/products', listAdminProducts);
router.get('/orders', listAdminOrders);
router.get('/plans', listAdminPlans);
router.patch('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);

export default router;
