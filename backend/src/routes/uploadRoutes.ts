import { Router } from 'express';
import * as uploadController from '../controllers/uploadController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate); // 所有上传路由都需要认证

router.post('/', uploadController.uploadSingle);
router.post('/multiple', uploadController.uploadMultiple);

export default router;

