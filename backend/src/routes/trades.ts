import express from 'express';
import { TradeController } from '../controllers/tradeController';
import { authenticateToken } from '../middleware/auth';
import { uploadFiles, handleUploadErrors } from '../middleware/upload';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Trade CRUD operations
router.post('/', uploadFiles, handleUploadErrors, TradeController.createTrade);
router.get('/', TradeController.getTrades);
router.get('/my-trades', TradeController.getMyTrades);
router.get('/categories', TradeController.getCategories);
router.post('/upload', uploadFiles, handleUploadErrors, TradeController.uploadFiles);
router.get('/:id', TradeController.getTrade);
router.put('/:id', TradeController.updateTrade);
router.put('/:id/files', uploadFiles, handleUploadErrors, TradeController.updateTradeWithFiles);
router.delete('/:id', TradeController.deleteTrade);

export default router;