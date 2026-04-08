import { Response } from 'express';
import { WatchlistModel } from '../models/Watchlist';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

export class WatchlistController {
  static async addToWatchlist(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const { trade_post_id } = req.body;

      if (!trade_post_id || isNaN(parseInt(trade_post_id))) {
        res.status(400).json({
          success: false,
          message: 'Valid trade post ID is required',
          error: 'INVALID_TRADE_POST_ID'
        } as ApiResponse);
        return;
      }

      const watchlistItem = await WatchlistModel.addToWatchlist(userId, parseInt(trade_post_id));

      res.status(201).json({
        success: true,
        message: 'Trade added to watchlist successfully',
        data: watchlistItem
      } as ApiResponse);

    } catch (error: any) {
      console.error('Add to watchlist error:', error);
      
      if (error.message.includes('premium feature')) {
        res.status(403).json({
          success: false,
          message: error.message,
          error: 'PREMIUM_FEATURE_REQUIRED'
        } as ApiResponse);
        return;
      }

      if (error.message === 'Trade post not found or inactive') {
        res.status(404).json({
          success: false,
          message: error.message,
          error: 'TRADE_POST_NOT_FOUND'
        } as ApiResponse);
        return;
      }

      if (error.message === 'Trade post is already in your watchlist') {
        res.status(409).json({
          success: false,
          message: error.message,
          error: 'ALREADY_IN_WATCHLIST'
        } as ApiResponse);
        return;
      }

      res.status(500).json({
        success: false,
        message: 'Failed to add trade to watchlist',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async removeFromWatchlist(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const tradePostId = parseInt(req.params.tradePostId);

      if (isNaN(tradePostId)) {
        res.status(400).json({
          success: false,
          message: 'Valid trade post ID is required',
          error: 'INVALID_TRADE_POST_ID'
        } as ApiResponse);
        return;
      }

      const removed = await WatchlistModel.removeFromWatchlist(userId, tradePostId);

      if (!removed) {
        res.status(404).json({
          success: false,
          message: 'Trade post not found in your watchlist',
          error: 'NOT_IN_WATCHLIST'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Trade removed from watchlist successfully'
      } as ApiResponse);

    } catch (error: any) {
      console.error('Remove from watchlist error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to remove trade from watchlist',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getWatchlist(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const {
        page = '1',
        limit = '10',
        sortBy = 'created_at',
        sortOrder = 'desc',
        category,
        tradeType
      } = req.query;

      const options = {
        limit: Math.min(parseInt(limit as string), 50), // Max 50 items per page
        offset: (parseInt(page as string) - 1) * parseInt(limit as string),
        sortBy: sortBy as 'created_at' | 'title' | 'value_estimate',
        sortOrder: sortOrder as 'asc' | 'desc',
        category: category ? parseInt(category as string) : undefined,
        tradeType: tradeType as 'offer' | 'request' | undefined
      };

      const watchlistItems = await WatchlistModel.getUserWatchlist(userId, options);

      res.status(200).json({
        success: true,
        message: 'Watchlist retrieved successfully',
        data: {
          items: watchlistItems,
          pagination: {
            page: parseInt(page as string),
            limit: options.limit,
            total: watchlistItems.length
          }
        }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get watchlist error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve watchlist',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async checkWatchlistStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const tradePostId = parseInt(req.params.tradePostId);

      if (isNaN(tradePostId)) {
        res.status(400).json({
          success: false,
          message: 'Valid trade post ID is required',
          error: 'INVALID_TRADE_POST_ID'
        } as ApiResponse);
        return;
      }

      const isInWatchlist = await WatchlistModel.isInWatchlist(userId, tradePostId);

      res.status(200).json({
        success: true,
        message: 'Watchlist status retrieved successfully',
        data: { is_in_watchlist: isInWatchlist }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Check watchlist status error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to check watchlist status',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getWatchlistStats(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const stats = await WatchlistModel.getWatchlistStats(userId);

      res.status(200).json({
        success: true,
        message: 'Watchlist statistics retrieved successfully',
        data: stats
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get watchlist stats error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve watchlist statistics',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getWatchlistUpdates(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const { since } = req.query;

      const sinceDate = since ? new Date(since as string) : undefined;
      const updates = await WatchlistModel.getWatchlistUpdates(userId, sinceDate);

      res.status(200).json({
        success: true,
        message: 'Watchlist updates retrieved successfully',
        data: updates
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get watchlist updates error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve watchlist updates',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async clearWatchlist(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const removedCount = await WatchlistModel.clearWatchlist(userId);

      res.status(200).json({
        success: true,
        message: `Successfully cleared watchlist. Removed ${removedCount} items.`,
        data: { removed_count: removedCount }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Clear watchlist error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to clear watchlist',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }
}