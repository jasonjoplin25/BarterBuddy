import { Response } from 'express';
import { VerificationModel, CreateVerificationRequestInput, UpdateVerificationRequestInput } from '../models/Verification';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

export class VerificationController {
  static async createVerificationRequest(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const verificationData: CreateVerificationRequestInput = req.body;
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

      // Process uploaded files if any
      if (files) {
        if (files.id_document && files.id_document[0]) {
          verificationData.id_document_url = `/uploads/documents/${files.id_document[0].filename}`;
        }
        if (files.address_document && files.address_document[0]) {
          verificationData.address_document_url = `/uploads/documents/${files.address_document[0].filename}`;
        }
      }

      const verificationRequest = await VerificationModel.create(userId, verificationData);

      res.status(201).json({
        success: true,
        message: 'Verification request submitted successfully',
        data: verificationRequest
      } as ApiResponse);

    } catch (error: any) {
      console.error('Create verification request error:', error);
      if (error.message === 'You already have a pending verification request') {
        res.status(400).json({
          success: false,
          message: error.message,
          error: 'PENDING_REQUEST_EXISTS'
        } as ApiResponse);
        return;
      }
      
      res.status(500).json({
        success: false,
        message: 'Failed to submit verification request',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getMyVerificationRequest(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const verificationRequest = await VerificationModel.findByUserId(userId);

      res.status(200).json({
        success: true,
        message: 'Verification request retrieved successfully',
        data: verificationRequest
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get verification request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve verification request',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getVerificationRequests(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      // This endpoint would typically be for admin users only
      // For now, we'll allow any authenticated user to see all requests
      const {
        status,
        page = '1',
        limit = '20'
      } = req.query;

      const offset = (parseInt(page as string) - 1) * parseInt(limit as string);

      const filters = {
        status: status as string | undefined,
        limit: parseInt(limit as string),
        offset
      };

      const verificationRequests = await VerificationModel.findAll(filters);

      res.status(200).json({
        success: true,
        message: 'Verification requests retrieved successfully',
        data: {
          requests: verificationRequests,
          pagination: {
            page: parseInt(page as string),
            limit: parseInt(limit as string),
            total: verificationRequests.length
          }
        }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get verification requests error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve verification requests',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async updateVerificationRequest(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const reviewerId = req.user.id;
      const requestId = parseInt(req.params.requestId);
      const updateData: UpdateVerificationRequestInput = req.body;

      if (isNaN(requestId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid request ID',
          error: 'Request ID must be a number'
        } as ApiResponse);
        return;
      }

      // Validate status if provided
      const validStatuses = ['pending', 'under_review', 'approved', 'rejected', 'requires_additional_docs'];
      if (updateData.status && !validStatuses.includes(updateData.status)) {
        res.status(400).json({
          success: false,
          message: 'Invalid status',
          error: 'Status must be one of: ' + validStatuses.join(', ')
        } as ApiResponse);
        return;
      }

      const updatedRequest = await VerificationModel.update(requestId, reviewerId, updateData);

      if (!updatedRequest) {
        res.status(404).json({
          success: false,
          message: 'Verification request not found',
          error: 'Request not found'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Verification request updated successfully',
        data: updatedRequest
      } as ApiResponse);

    } catch (error: any) {
      console.error('Update verification request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update verification request',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async deleteVerificationRequest(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const requestId = parseInt(req.params.requestId);

      if (isNaN(requestId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid request ID',
          error: 'Request ID must be a number'
        } as ApiResponse);
        return;
      }

      const deleted = await VerificationModel.delete(requestId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Verification request not found or unauthorized',
          error: 'Request not found or you do not have permission to delete it'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Verification request deleted successfully'
      } as ApiResponse);

    } catch (error: any) {
      console.error('Delete verification request error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete verification request',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async generatePhoneVerificationCode(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const code = await VerificationModel.generatePhoneVerificationCode(userId);

      res.status(200).json({
        success: true,
        message: 'Verification code sent successfully',
        data: { 
          message: 'A 6-digit verification code has been sent to your phone',
          // In development, we'll return the code. In production, remove this!
          code: process.env.NODE_ENV === 'development' ? code : undefined
        }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Generate phone verification code error:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Failed to generate verification code',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async verifyPhoneCode(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const { code } = req.body;

      if (!code) {
        res.status(400).json({
          success: false,
          message: 'Verification code is required',
          error: 'Missing verification code'
        } as ApiResponse);
        return;
      }

      const verified = await VerificationModel.verifyPhoneCode(userId, code);

      if (!verified) {
        res.status(400).json({
          success: false,
          message: 'Invalid or expired verification code',
          error: 'INVALID_CODE'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Phone number verified successfully',
        data: { verified: true }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Verify phone code error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to verify phone code',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }
}