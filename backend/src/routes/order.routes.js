import { Router } from 'express';
import { createOrder, listMyOrders, updateOrderStatus } from '../controllers/order.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/order.validators.js';

const router = Router();

router.get('/', requireAuth, requireRoles('seller', 'customer'), listMyOrders);
router.post('/', requireAuth, requireRoles('customer'), validate(createOrderSchema), createOrder);
router.patch(
  '/:id/status',
  requireAuth,
  requireRoles('seller'),
  validate(updateOrderStatusSchema),
  updateOrderStatus
);

export default router;
