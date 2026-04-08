import { Response } from 'express';
import { RatingModel, CreateRatingInput } from '../models/Rating';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

export class RatingController {
  static async createRating(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const raterId = req.user.id;
      const ratingData: CreateRatingInput = req.body;

      // Validate required fields
      if (!ratingData.rated_user_id || !ratingData.rating) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields',
          error: 'Rated user ID and rating are required'
        } as ApiResponse);
        return;
      }

      // Validate rating value
      if (ratingData.rating < 1 || ratingData.rating > 5 || !Number.isInteger(ratingData.rating)) {
        res.status(400).json({
          success: false,
          message: 'Invalid rating value',
          error: 'Rating must be an integer between 1 and 5'
        } as ApiResponse);
        return;
      }

      // Check if user can rate
      const canRateResult = await RatingModel.canRate(
        raterId, 
        ratingData.rated_user_id, 
        ratingData.trade_request_id
      );

      if (!canRateResult.canRate) {
        res.status(400).json({
          success: false,
          message: canRateResult.reason || 'Cannot rate this user',
          error: 'CANNOT_RATE'
        } as ApiResponse);
        return;
      }

      const rating = await RatingModel.create(raterId, ratingData);

      res.status(201).json({
        success: true,
        message: 'Rating submitted successfully',
        data: rating
      } as ApiResponse);

    } catch (error: any) {
      console.error('Create rating error:', error);
      if (error.message === 'You have already rated this user for this trade') {
        res.status(400).json({
          success: false,
          message: error.message,
          error: 'ALREADY_RATED'
        } as ApiResponse);
        return;
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to submit rating',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getUserRatings(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.userId);

      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid user ID',
          error: 'User ID must be a number'
        } as ApiResponse);
        return;
      }

      const ratings = await RatingModel.findByUserId(userId);

      res.status(200).json({
        success: true,
        message: 'Ratings retrieved successfully',
        data: ratings
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get user ratings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve ratings',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getMyRatingsGiven(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const raterId = req.user.id;
      const ratings = await RatingModel.findByRaterId(raterId);

      res.status(200).json({
        success: true,
        message: 'Your ratings retrieved successfully',
        data: ratings
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get my ratings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve your ratings',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async deleteRating(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const raterId = req.user.id;
      const ratingId = parseInt(req.params.ratingId);

      if (isNaN(ratingId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid rating ID',
          error: 'Rating ID must be a number'
        } as ApiResponse);
        return;
      }

      const deleted = await RatingModel.delete(ratingId, raterId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Rating not found or unauthorized',
          error: 'Rating not found or you do not have permission to delete it'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Rating deleted successfully'
      } as ApiResponse);

    } catch (error: any) {
      console.error('Delete rating error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete rating',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async checkCanRate(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const raterId = req.user.id;
      const { ratedUserId, tradeRequestId } = req.query;

      if (!ratedUserId) {
        res.status(400).json({
          success: false,
          message: 'Missing rated user ID',
          error: 'ratedUserId query parameter is required'
        } as ApiResponse);
        return;
      }

      const ratedUserIdNum = parseInt(ratedUserId as string);
      const tradeRequestIdNum = tradeRequestId ? parseInt(tradeRequestId as string) : undefined;

      if (isNaN(ratedUserIdNum)) {
        res.status(400).json({
          success: false,
          message: 'Invalid rated user ID',
          error: 'ratedUserId must be a number'
        } as ApiResponse);
        return;
      }

      const canRateResult = await RatingModel.canRate(raterId, ratedUserIdNum, tradeRequestIdNum);

      res.status(200).json({
        success: true,
        message: 'Rating check completed',
        data: canRateResult
      } as ApiResponse);

    } catch (error: any) {
      console.error('Check can rate error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to check rating eligibility',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }
}