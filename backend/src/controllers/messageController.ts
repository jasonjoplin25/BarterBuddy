import { Response } from 'express';
import { MessageModel, CreateMessageInput } from '../models/Message';
import { AuthenticatedRequest } from '../middleware/auth';
import { ApiResponse } from '../types';

export class MessageController {
  static async sendMessage(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const senderId = req.user.id;
      const messageData: CreateMessageInput = req.body;

      // Validate required fields
      if (!messageData.recipient_id || !messageData.content?.trim()) {
        res.status(400).json({
          success: false,
          message: 'Missing required fields',
          error: 'Recipient ID and message content are required'
        } as ApiResponse);
        return;
      }

      // Prevent sending messages to self
      if (senderId === messageData.recipient_id) {
        res.status(400).json({
          success: false,
          message: 'Cannot send message to yourself',
          error: 'Invalid recipient'
        } as ApiResponse);
        return;
      }

      const message = await MessageModel.create(senderId, messageData);

      res.status(201).json({
        success: true,
        message: 'Message sent successfully',
        data: message
      } as ApiResponse);

    } catch (error: any) {
      console.error('Send message error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to send message',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getConversations(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const conversations = await MessageModel.getConversations(userId);

      res.status(200).json({
        success: true,
        message: 'Conversations retrieved successfully',
        data: conversations
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get conversations error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve conversations',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async getMessages(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const otherUserId = parseInt(req.params.userId);

      if (isNaN(otherUserId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid user ID',
          error: 'User ID must be a number'
        } as ApiResponse);
        return;
      }

      const messages = await MessageModel.getConversationMessages(userId, otherUserId);
      
      // Mark messages as read
      await MessageModel.markAsRead(userId, otherUserId);

      res.status(200).json({
        success: true,
        message: 'Messages retrieved successfully',
        data: messages
      } as ApiResponse);

    } catch (error: any) {
      console.error('Get messages error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve messages',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async markAsRead(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const otherUserId = parseInt(req.params.userId);

      if (isNaN(otherUserId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid user ID',
          error: 'User ID must be a number'
        } as ApiResponse);
        return;
      }

      await MessageModel.markAsRead(userId, otherUserId);

      res.status(200).json({
        success: true,
        message: 'Messages marked as read'
      } as ApiResponse);

    } catch (error: any) {
      console.error('Mark as read error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to mark messages as read',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }

  static async deleteMessage(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const userId = req.user.id;
      const messageId = parseInt(req.params.id);

      if (isNaN(messageId)) {
        res.status(400).json({
          success: false,
          message: 'Invalid message ID',
          error: 'Message ID must be a number'
        } as ApiResponse);
        return;
      }

      const deleted = await MessageModel.delete(messageId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          message: 'Message not found or unauthorized',
          error: 'Message not found or you do not have permission to delete it'
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Message deleted successfully'
      } as ApiResponse);

    } catch (error: any) {
      console.error('Delete message error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete message',
        error: 'Internal server error'
      } as ApiResponse);
    }
  }
}