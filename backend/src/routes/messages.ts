import express from 'express';
import { MessageController } from '../controllers/messageController';
import { authenticateToken } from '../middleware/auth';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Message routes
router.post('/', MessageController.sendMessage);
router.get('/conversations', MessageController.getConversations);
router.get('/:userId', MessageController.getMessages);
router.put('/:userId/read', MessageController.markAsRead);
router.delete('/:id', MessageController.deleteMessage);

export default router;