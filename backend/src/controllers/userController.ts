import { Response } from 'express';
import { UserModel } from '../models/User';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

interface UpdateUserInput {
  first_name?: string;
  last_name?: string;
  username?: string;
  bio?: string;
  location?: string;
  phone?: string;
}

export class UserController {
  static async updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const updateData: UpdateUserInput = req.body;

      // Validate that at least one field is provided
      if (!Object.keys(updateData).length) {
        res.status(400).json({
          success: false,
          message: 'No update data provided',
          error: 'At least one field must be provided for update'
        } as ApiResponse);
        return;
      }

      const updatedUser = await UserModel.updateProfile(userId, updateData);

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          error: 'User not found'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        data: { user: updatedUser }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Update profile error:', error);
      
      if (error.message === 'Username already exists') {
        res.status(409).json({
          success: false,
          message: 'Username already taken',
          error: error.message
        } as ApiResponse);
      } else {
        res.status(500).json({
          success: false,
          message: 'Failed to update profile',
          error: 'Internal server error'
        } as ApiResponse);
      }
    }
  }

  static async getUserProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = parseInt(req.params.id);
      
      if (isNaN(userId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid user ID',
          error: 'User ID must be a number'
        } as ApiResponse);
        return;
      }

      const user = await UserModel.findById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          error: 'User not found'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'User profile retrieved successfully',
        data: { user }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get user profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user profile',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getUserSettings(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const settings = await UserModel.getUserSettings(userId);

      res.status(200).json({
        success: true,
        message: 'User settings retrieved successfully',
        data: settings
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get user settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve user settings',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async updateUserSettings(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const settingsData = req.body;

      const settings = await UserModel.updateUserSettings(userId, settingsData);

      res.status(200).json({
        success: true,
        message: 'User settings updated successfully',
        data: settings
      } as ApiResponse);

    } catch (error: any) {
      console.error('Update user settings error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user settings',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async uploadProfilePicture(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const file = req.file;

      if (!file) {
        res.status(400).json({
          success: false,
          message: 'No profile picture provided',
          error: 'Profile picture file is required'
        } as ApiResponse);
        return;
      }

      const profilePictureUrl = `/uploads/images/${file.filename}`;
      const updatedUser = await UserModel.updateProfilePicture(userId, profilePictureUrl);

      if (!updatedUser) {
        res.status(404).json({
          success: false,
          message: 'User not found',
          error: 'User not found'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Profile picture uploaded successfully',
        data: { user: updatedUser }
      } as ApiResponse);

    } catch (error: any) {
      console.error('Upload profile picture error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to upload profile picture',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }
}