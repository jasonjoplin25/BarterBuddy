import api, { handleApiResponse } from './api';
import { ApiResponse } from '../types';

export interface VerificationRequest {
  id: number;
  user_id: number;
  id_document_url?: string;
  address_document_url?: string;
  phone_verification_code?: string;
  phone_verified_at?: string;
  documents_type?: 'passport' | 'drivers_license' | 'national_id' | 'utility_bill';
  notes?: string;
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'requires_additional_docs';
  reviewed_by?: number;
  reviewed_at?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  reviewer?: {
    id: number;
    username: string;
    first_name: string;
    last_name: string;
  };
}

export interface CreateVerificationRequestInput {
  documents_type?: 'passport' | 'drivers_license' | 'national_id' | 'utility_bill';
  notes?: string;
  id_document?: File;
  address_document?: File;
}

export interface PhoneVerificationResponse {
  message: string;
  code?: string; // Only in development
}

export class VerificationService {
  static async submitVerificationRequest(data: CreateVerificationRequestInput): Promise<ApiResponse<VerificationRequest>> {
    try {
      const formData = new FormData();
      
      if (data.documents_type) formData.append('documents_type', data.documents_type);
      if (data.notes) formData.append('notes', data.notes);
      if (data.id_document) formData.append('id_document', data.id_document);
      if (data.address_document) formData.append('address_document', data.address_document);

      const response = await api.post('/verification', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return handleApiResponse<VerificationRequest>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to submit verification request',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async getMyVerificationRequest(): Promise<ApiResponse<VerificationRequest | null>> {
    try {
      const response = await api.get('/verification/my-request');
      return handleApiResponse<VerificationRequest | null>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch verification request',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async generatePhoneVerificationCode(): Promise<ApiResponse<PhoneVerificationResponse>> {
    try {
      const response = await api.post('/verification/phone/generate-code');
      return handleApiResponse<PhoneVerificationResponse>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to generate verification code',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async verifyPhoneCode(code: string): Promise<ApiResponse<{ verified: boolean }>> {
    try {
      const response = await api.post('/verification/phone/verify', { code });
      return handleApiResponse<{ verified: boolean }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to verify phone code',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async deleteVerificationRequest(requestId: number): Promise<ApiResponse<void>> {
    try {
      const response = await api.delete(`/verification/requests/${requestId}`);
      return handleApiResponse<void>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete verification request',
        error: error.response?.data?.error || error.message
      };
    }
  }

  // Admin methods
  static async getAllVerificationRequests(filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{
    requests: VerificationRequest[];
    pagination: { page: number; limit: number; total: number };
  }>> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());

      const response = await api.get(`/verification/requests?${params.toString()}`);
      return handleApiResponse<{
        requests: VerificationRequest[];
        pagination: { page: number; limit: number; total: number };
      }>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch verification requests',
        error: error.response?.data?.error || error.message
      };
    }
  }

  static async updateVerificationRequest(
    requestId: number,
    data: {
      status?: 'pending' | 'under_review' | 'approved' | 'rejected' | 'requires_additional_docs';
      rejection_reason?: string;
    }
  ): Promise<ApiResponse<VerificationRequest>> {
    try {
      const response = await api.put(`/verification/requests/${requestId}`, data);
      return handleApiResponse<VerificationRequest>(response);
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update verification request',
        error: error.response?.data?.error || error.message
      };
    }
  }
}