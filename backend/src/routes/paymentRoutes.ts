import { Router } from 'express';
import * as paymentController from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, paymentController.createPayment);
router.post('/callback', paymentController.paymentCallback);

export default router;
