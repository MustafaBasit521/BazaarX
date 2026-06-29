import { Router } from 'express';
import {
  getMarketplaceProduct,
  listMarketplaceProducts
} from '../controllers/marketplace.controller.js';
import { optionalAuth } from '../middlewares/auth.js';

const router = Router();

router.get('/products', listMarketplaceProducts);
router.get('/products/:id', optionalAuth, getMarketplaceProduct);

export default router;
