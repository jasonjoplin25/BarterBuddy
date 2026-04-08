import api, { handleApiResponse } from './api';
import { ApiResponse } from '../types';

export interface Rating {
  id: number;
  rater_id: number;
  rated_user_id: number;
  trade_request_id?: number;
  rating: number;
  comment?: string;
  created_at: string;
  rater?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_image_url?: string;
  };
  rated_user?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    profile_image_url?: string;
  };
  trade_request?: {
    id: number;
    trade_post_id: number;
    trade_title?: string;
  };
}

export interface CreateRatingInput {
  rated_user_id: number;
  trade_request_id?: number;
  rating: number;
  comment?: string;
}

export interface CanRateResponse {
  canRate: boolean;
  reason?: string;
}

export class RatingService {
  static async createRating(data: CreateRatingInput): Promise<ApiResponse<Rating>> {
    try {
      const response = await api.post('/ratings', data);
      return handleApiResponse<Rating>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to submit rating',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getUserRatings(userId: number): Promise<ApiResponse<Rating[]>> {
    try {
      const response = await api.get(`/ratings/user/${userId}`);
      return handleApiResponse<Rating[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch user ratings',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getMyRatingsGiven(): Promise<ApiResponse<Rating[]>> {
    try {
      const response = await api.get('/ratings/my-ratings');
      return handleApiResponse<Rating[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch your ratings',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async checkCanRate(ratedUserId: number, tradeRequestId?: number): Promise<ApiResponse<CanRateResponse>> {
    try {
      const params = new URLSearchParams({ ratedUserId: ratedUserId.toString() });
      if (tradeRequestId) {
        params.append('tradeRequestId', tradeRequestId.toString());
      }
      
      const response = await api.get(`/ratings/can-rate?${params.toString()}`);
      return handleApiResponse<CanRateResponse>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to check rating eligibility',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async deleteRating(ratingId: number): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/ratings/${ratingId}`);
      return handleApiResponse<void>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete rating',
        error: error.response?.data?.error || error.message
      };
    }
  }
}