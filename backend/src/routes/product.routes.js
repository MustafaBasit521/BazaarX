import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getMyProduct,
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
router.get('/:id', validate(productIdSchema), getMyProduct);
router.post('/', validate(createProductSchema), createProduct);
router.put('/:id', validate(updateProductSchema), updateProduct);
router.delete('/:id', validate(productIdSchema), deleteProduct);

export default router;
