import express from 'express';
import authRoutes from './auth';
import tradeRoutes from './trades';
import userRoutes from './users';
import messageRoutes from './messages';
import ratingRoutes from './ratings';
import verificationRoutes from './verification';
import watchlistRoutes from './watchlist';

const router = express.Router();

// Mount route modules
router.use('/auth', authRoutes);
router.use('/trades', tradeRoutes);
router.use('/users', userRoutes);
router.use('/messages', messageRoutes);
router.use('/ratings', ratingRoutes);
router.use('/verification', verificationRoutes);
router.use('/watchlist', watchlistRoutes);

// Health check route
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Barter Buddy API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// API info route
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Barter Buddy API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      trades: '/api/trades',
      users: '/api/users',
      messages: '/api/messages',
      ratings: '/api/ratings',
      verification: '/api/verification',
      watchlist: '/api/watchlist',
      health: '/api/health'
    }
  });
});

export default router;