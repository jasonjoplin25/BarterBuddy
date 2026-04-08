import api, { handleApiResponse } from './api';
import { SignupData, LoginData, AuthResponse, ApiResponse, User } from '../types';

export class AuthService {
  static async signup(data: SignupData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await api.post('/auth/signup', data);
      const result = handleApiResponse<AuthResponse>(response);
      
      if (result.success && result.data) {
        // Store token and user data
        localStorage.setItem('barterbuddy_token', result.data.token);
        localStorage.setItem('barterbuddy_user', JSON.stringify(result.data.user));
      }
      
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Signup failed',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async login(data: LoginData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await api.post('/auth/login', data);
      const result = handleApiResponse<AuthResponse>(response);
      
      if (result.success && result.data) {
        // Store token and user data
        localStorage.setItem('barterbuddy_token', result.data.token);
        localStorage.setItem('barterbuddy_user', JSON.stringify(result.data.user));
      }
      
      return result;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call result
      localStorage.removeItem('barterbuddy_token');
      localStorage.removeItem('barterbuddy_user');
    }
  }

  static async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    try {
      const response = await api.get('/auth/me');
      return handleApiResponse<{ user: User }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to get user data',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static getStoredToken(): string | null {
    return localStorage.getItem('barterbuddy_token');
  }

  static getStoredUser(): User | null {
    const userData = localStorage.getItem('barterbuddy_user');
    return userData ? JSON.parse(userData) : null;
  }

  static isAuthenticated(): boolean {
    return !!this.getStoredToken();
  }
}