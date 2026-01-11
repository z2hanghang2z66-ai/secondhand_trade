import { Router } from 'express';
import * as logisticController from '../controllers/logisticController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate); // 所有物流路由都需要认证

router.post('/', logisticController.updateLogistic);
router.get('/:orderId', logisticController.getLogistic);

export default router;
