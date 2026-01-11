import { Router } from 'express';
import * as chatController from '../controllers/chatController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate); // 所有聊天路由都需要认证

router.post('/', chatController.getOrCreateChat);
router.get('/', chatController.getChatList);
router.get('/:chatId', chatController.getChatById);
router.get('/:chatId/messages', chatController.getMessages);

export default router;
