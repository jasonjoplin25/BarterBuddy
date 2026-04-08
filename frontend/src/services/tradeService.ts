import api, { handleApiResponse } from './api';
import { TradePost, CreateTradePostInput, Category, ApiResponse } from '../types';

export class TradeService {
  static async createTrade(data: CreateTradePostInput): Promise<ApiResponse<TradePost>> {
    try {
      const response = await api.post('/trades', data);
      return handleApiResponse<TradePost>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create trade',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getTrades(filters?: {
    trade_type?: 'offer' | 'request';
    item_type?: 'good' | 'service';
    category_id?: number;
    search?: string;
    location?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ trades: TradePost[]; pagination: any }>> {
    try {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined) {
            params.append(key, value.toString());
          }
        });
      }

      const response = await api.get(`/trades?${params.toString()}`);
      return handleApiResponse<{ trades: TradePost[]; pagination: any }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch trades',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getTrade(id: number): Promise<ApiResponse<TradePost>> {
    try {
      const response = await api.get(`/trades/${id}`);
      return handleApiResponse<TradePost>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch trade',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getMyTrades(): Promise<ApiResponse<TradePost[]>> {
    try {
      const response = await api.get('/trades/my-trades');
      return handleApiResponse<TradePost[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch your trades',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async updateTrade(id: number, data: Partial<CreateTradePostInput>): Promise<ApiResponse<TradePost>> {
    try {
      const response = await api.put(`/trades/${id}`, data);
      return handleApiResponse<TradePost>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update trade',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async deleteTrade(id: number): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/trades/${id}`);
      return handleApiResponse<void>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete trade',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getTradeById(id: number): Promise<ApiResponse<TradePost>> {
    try {
      const response = await api.get(`/trades/${id}`);
      return handleApiResponse<TradePost>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch trade details',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getCategories(): Promise<ApiResponse<Category[]>> {
    try {
      const response = await api.get('/trades/categories');
      return handleApiResponse<Category[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch categories',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async updateTradeWithFiles(
    id: number, 
    data: CreateTradePostInput, 
    images: File[], 
    video: File | null,
    existingImages: string[],
    removeVideo: boolean
  ): Promise<ApiResponse<TradePost>> {
    try {
      const formData = new FormData();
      
      // Add form fields
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category_id', data.category_id.toString());
      formData.append('trade_type', data.trade_type);
      formData.append('item_type', data.item_type);
      
      if (data.value_estimate !== undefined) {
        formData.append('value_estimate', data.value_estimate.toString());
      }
      if (data.location) {
        formData.append('location', data.location);
      }
      if (data.tags && data.tags.length > 0) {
        formData.append('tags', JSON.stringify(data.tags));
      }
      
      // Add existing images (ones not marked for deletion)
      formData.append('existingImages', JSON.stringify(existingImages));
      
      // Add remove video flag
      formData.append('removeVideo', removeVideo.toString());
      
      // Add new image files
      images.forEach((image) => {
        formData.append('files', image);
      });
      
      // Add new video file
      if (video) {
        formData.append('files', video);
      }

      const response = await api.put(`/trades/${id}/files`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return handleApiResponse<TradePost>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update trade',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async createTradeWithFiles(data: CreateTradePostInput, images: File[], video: File | null): Promise<ApiResponse<TradePost>> {
    try {
      const formData = new FormData();
      
      // Add form fields
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category_id', data.category_id.toString());
      formData.append('trade_type', data.trade_type);
      formData.append('item_type', data.item_type);
      
      if (data.value_estimate !== undefined) {
        formData.append('value_estimate', data.value_estimate.toString());
      }
      if (data.location) {
        formData.append('location', data.location);
      }
      if (data.tags && data.tags.length > 0) {
        formData.append('tags', JSON.stringify(data.tags));
      }
      
      // Add image files
      images.forEach((image) => {
        formData.append('files', image);
      });
      
      // Add video file
      if (video) {
        formData.append('files', video);
      }

      const response = await api.post('/trades', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return handleApiResponse<TradePost>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create trade',
        error: error.response?.data?.error || error.message
      };
    }
  }
}