import { Router } from 'express';
import * as productController from '../controllers/productController';
import { authenticate } from '../middleware/auth';
import { upload } from '../utils/upload';

const router = Router();

// 公开路由
router.get('/', productController.getProducts);
router.get('/categories', productController.getCategories);
router.get('/:id', productController.getProductById);

// 需要认证的路由
router.post('/', authenticate, productController.createProduct);
router.put('/:id', authenticate, productController.updateProduct);

export default router;
