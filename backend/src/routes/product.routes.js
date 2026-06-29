import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  listMyProducts,
  updateProduct
} from '../controllers/product.controller.js';
import { requireAuth, requireRoles } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  createProductSchema,
  productIdSchema,
  updateProductSchema
} from '../validators/product.validators.js';

const router = Router();

router.use(requireAuth, requireRoles('seller'));

router.get('/', listMyProducts);
router.post('/', validate(createProductSchema), createProduct);
router.put('/:id', validate(updateProductSchema), updateProduct);
router.delete('/:id', validate(productIdSchema), deleteProduct);

export default router;
