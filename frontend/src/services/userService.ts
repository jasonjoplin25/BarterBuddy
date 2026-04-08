import api, { handleApiResponse } from './api';
import { User, ApiResponse } from '../types';

export interface UpdateProfileInput {
  first_name?: string;
  last_name?: string;
  username?: string;
  bio?: string;
  location?: string;
  phone?: string;
}

export interface UserSettings {
  notifications: {
    email_messages: boolean;
    email_trades: boolean;
    push_notifications: boolean;
    weekly_recommendations: boolean;
  };
  privacy: {
    public_profile: boolean;
    show_location: boolean;
    allow_messages: boolean;
    show_online_status: boolean;
  };
}

export class UserService {
  static async updateProfile(data: UpdateProfileInput): Promise<ApiResponse<{ user: User }>> {
    try {
      const response = await api.put('/users/profile', data);
      return handleApiResponse<{ user: User }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getUserProfile(userId: number): Promise<ApiResponse<{ user: User }>> {
    try {
      const response = await api.get(`/users/${userId}`);
      return handleApiResponse<{ user: User }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch user profile',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getUserSettings(): Promise<ApiResponse<UserSettings>> {
    try {
      const response = await api.get('/users/settings');
      return handleApiResponse<UserSettings>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch user settings',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async updateUserSettings(data: Partial<UserSettings>): Promise<ApiResponse<UserSettings>> {
    try {
      const response = await api.put('/users/settings', data);
      return handleApiResponse<UserSettings>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update user settings',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async uploadProfilePicture(file: File): Promise<ApiResponse<{ user: User }>> {
    try {
      const formData = new FormData();
      formData.append('profilePicture', file);

      const response = await api.post('/users/profile-picture', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return handleApiResponse<{ user: User }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to upload profile picture',
        error: error.response?.data?.error || error.message
      };
    }
  }
}