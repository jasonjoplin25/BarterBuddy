import api, { handleApiResponse } from './api';
import { ApiResponse } from '../types';

export interface WatchlistItem {
  id: number;
  user_id: number;
  trade_post_id: number;
  created_at: string;
  trade_post?: {
    id: number;
    title: string;
    description: string;
    category_id: number;
    trade_type: 'offer' | 'request';
    item_type: 'good' | 'service';
    value_estimate?: number;
    location?: string;
    images?: string[];
    video_url?: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    user: {
      id: number;
      username: string;
      first_name: string;
      last_name: string;
      rating: number;
      is_verified: boolean;
      profile_image_url?: string;
    };
    category: {
      id: number;
      name: string;
      icon: string;
    };
  };
}

export interface WatchlistStats {
  total: number;
  by_category: { category_name: string; count: number; category_icon: string }[];
  by_trade_type: { trade_type: string; count: number }[];
}

export interface WatchlistUpdate {
  trade_post_id: number;
  update_type: 'price_change' | 'status_change' | 'new_images' | 'description_update';
  old_value?: any;
  new_value?: any;
  updated_at: string;
  trade_post: any;
}

export interface WatchlistOptions {
  page?: number;
  limit?: number;
  sortBy?: 'created_at' | 'title' | 'value_estimate';
  sortOrder?: 'asc' | 'desc';
  category?: number;
  tradeType?: 'offer' | 'request';
}

export class WatchlistService {
  static async addToWatchlist(tradePostId: number): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.post('/watchlist', { trade_post_id: tradePostId });
      return handleApiResponse<WatchlistItem>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add trade to watchlist',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async removeFromWatchlist(tradePostId: number): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/watchlist/${tradePostId}`);
      return handleApiResponse<void>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to remove trade from watchlist',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getWatchlist(options?: WatchlistOptions): Promise<ApiResponse<{
    items: WatchlistItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
    };
  }>> {
    try {
      const params = new URLSearchParams();
      if (options?.page) params.append('page', options.page.toString());
      if (options?.limit) params.append('limit', options.limit.toString());
      if (options?.sortBy) params.append('sortBy', options.sortBy);
      if (options?.sortOrder) params.append('sortOrder', options.sortOrder);
      if (options?.category) params.append('category', options.category.toString());
      if (options?.tradeType) params.append('tradeType', options.tradeType);

      const response = await api.get(`/watchlist?${params.toString()}`);
      return handleApiResponse<{
        items: WatchlistItem[];
        pagination: { page: number; limit: number; total: number };
      }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch watchlist',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async checkWatchlistStatus(tradePostId: number): Promise<ApiResponse<{ is_in_watchlist: boolean }>> {
    try {
      const response = await api.get(`/watchlist/status/${tradePostId}`);
      return handleApiResponse<{ is_in_watchlist: boolean }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to check watchlist status',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getWatchlistStats(): Promise<ApiResponse<WatchlistStats>> {
    try {
      const response = await api.get('/watchlist/stats');
      return handleApiResponse<WatchlistStats>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch watchlist statistics',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getWatchlistUpdates(since?: Date): Promise<ApiResponse<WatchlistUpdate[]>> {
    try {
      const params = new URLSearchParams();
      if (since) params.append('since', since.toISOString());

      const response = await api.get(`/watchlist/updates?${params.toString()}`);
      return handleApiResponse<WatchlistUpdate[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch watchlist updates',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async clearWatchlist(): Promise<ApiResponse<{ removed_count: number }>> {
    try {
      const response = await api.delete('/watchlist');
      return handleApiResponse<{ removed_count: number }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to clear watchlist',
        error: error.response?.data?.error || error.message
      };
    }
  }
}