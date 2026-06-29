import { Router } from 'express';
import { getSellerProfile, updateSellerProfile } from '../controllers/seller.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';

const router = Router();

router.use(requireAuth, requireRoles('seller'));

router.get('/profile', getSellerProfile);
router.patch('/profile', updateSellerProfile);

export default router;
