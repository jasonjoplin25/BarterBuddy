import api, { handleApiResponse } from './api';
import { ApiResponse } from '../types';

export interface Message {
  id: number;
  trade_request_id?: number;
  sender_id: number;
  recipient_id: number;
  content: string;
  message_type: 'text' | 'image' | 'file' | 'trade_update';
  is_read: boolean;
  created_at: string;
  sender?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
}

export interface Conversation {
  id: number;
  other_user: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    rating: number;
    location?: string;
    profile_image_url?: string;
  };
  last_message: {
    content: string;
    created_at: string;
    sender_id: number;
  };
  unread_count: number;
  trade_title?: string;
}

export interface SendMessageInput {
  recipient_id: number;
  content: string;
  trade_request_id?: number;
  trade_post_id?: number;
  message_type?: 'text' | 'image' | 'file' | 'trade_update';
}

export class MessageService {
  static async sendMessage(data: SendMessageInput): Promise<ApiResponse<Message>> {
    try {
      const response = await api.post('/messages', data);
      return handleApiResponse<Message>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send message',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getConversations(): Promise<ApiResponse<Conversation[]>> {
    try {
      const response = await api.get('/messages/conversations');
      return handleApiResponse<Conversation[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch conversations',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getMessages(userId: number): Promise<ApiResponse<Message[]>> {
    try {
      const response = await api.get(`/messages/${userId}`);
      return handleApiResponse<Message[]>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch messages',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async markAsRead(userId: number): Promise<ApiResponse<void>> {
    try {
      const response = await api.put(`/messages/${userId}/read`);
      return handleApiResponse<void>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to mark messages as read',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async deleteMessage(messageId: number): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/messages/${messageId}`);
      return handleApiResponse<void>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete message',
        error: error.response?.data?.error || error.message
      };
    }
  }
}