import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import { WatchlistController } from '../controllers/watchlistController';

const router = Router();

// All watchlist routes require authentication
router.use(authenticateToken);

// Add trade to watchlist
router.post('/', WatchlistController.addToWatchlist);

// Get user's watchlist with pagination and filtering
router.get('/', WatchlistController.getWatchlist);

// Get watchlist statistics
router.get('/stats', WatchlistController.getWatchlistStats);

// Get recent watchlist updates
router.get('/updates', WatchlistController.getWatchlistUpdates);

// Check if a specific trade is in watchlist
router.get('/status/:tradePostId', WatchlistController.checkWatchlistStatus);

// Remove trade from watchlist
router.delete('/:tradePostId', WatchlistController.removeFromWatchlist);

// Clear entire watchlist
router.delete('/', WatchlistController.clearWatchlist);

export default router;